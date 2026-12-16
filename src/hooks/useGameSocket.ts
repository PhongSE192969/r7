import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import questionLabels from '../data/questionLabels.json';
import { getStoredHostPin, isSupabaseEnabled, supabase } from '../lib/supabase';
import { LiveEvent, PlayerInfo, RoomStatePayload } from '../types/game';

export interface GameTransport {
  connected: boolean;
  emit: (event: string, payload?: any, callback?: (res: any) => void) => void;
  on: (event: string, handler: (...args: any[]) => void) => void;
  off: (event: string, handler: (...args: any[]) => void) => void;
}

const INITIAL_STATE: RoomStatePayload = {
  status: 'lobby',
  durationSeconds: 300,
  remainingSeconds: 300,
  totalGoals: 0,
  totalShots: 0,
  players: [],
  events: [],
};

const TOTAL_QUESTIONS = questionLabels.length;
const backendUrl = import.meta.env.DEV ? 'http://127.0.0.1:3001' : window.location.origin;

function mapPlayerRow(row: any, onlineIds: Set<string>): PlayerInfo {
  const isOnline = onlineIds.size > 0 ? onlineIds.has(row.id) : Boolean(row.connected);
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    jerseyColor: row.jersey_color,
    score: row.score,
    goals: row.goals,
    shots: row.shots,
    questionIndex: row.question_index,
    pendingAward: row.pending_award,
    streak: row.streak,
    maxStreak: row.max_streak,
    hasShield: Boolean(row.has_shield),
    doubleShotsLeft: row.double_shots_left,
    connected: isOnline,
    lastDelta: row.last_delta,
    lastEvent: row.last_event ?? undefined,
  };
}

function computeRemaining(room: any): number {
  if (!room) return 300;
  if (room.status === 'playing' && room.ends_at) {
    return Math.max(0, Math.ceil((Date.parse(room.ends_at) - Date.now()) / 1000));
  }
  return room.remaining_seconds ?? room.duration_seconds ?? 300;
}

export function useGameSocket() {
  const [wifiJoinUrl, setWifiJoinUrl] = useState<string | null>(
    isSupabaseEnabled ? `${window.location.origin}/play` : null
  );
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<RoomStatePayload>(INITIAL_STATE);
  const transportRef = useRef<GameTransport | null>(null);

  useEffect(() => {
    if (isSupabaseEnabled && supabase) {
      const client = supabase;
      let activePlayerId = '';
      let latestRoom: any = null;
      let finishTriggered = false;
      const onlineIds = new Set<string>();

      const refreshState = async () => {
        const [roomRes, playersRes, eventsRes] = await Promise.all([
          client.from('game_rooms').select('*').eq('id', 'main').single(),
          client
            .from('players')
            .select('*')
            .eq('room_id', 'main')
            .order('score', { ascending: false })
            .order('goals', { ascending: false })
            .order('max_streak', { ascending: false }),
          client
            .from('game_events')
            .select('*')
            .eq('room_id', 'main')
            .order('created_at', { ascending: false })
            .limit(25),
        ]);

        if (roomRes.error) {
          setConnectionError(roomRes.error.message || 'Lỗi kết nối Supabase');
          return;
        }

        const room = roomRes.data;
        latestRoom = room;
        if (room.status !== 'playing') finishTriggered = false;

        const players: PlayerInfo[] = (playersRes.data || []).map((row) =>
          mapPlayerRow(row, onlineIds)
        );
        const events: LiveEvent[] = (eventsRes.data || []).map((ev) => ({
          id: ev.id,
          timestamp: Date.parse(ev.created_at),
          playerName: ev.player_name,
          avatar: ev.avatar,
          message: ev.message,
          type: ev.type,
        }));

        setConnectionError(null);
        setRoomState({
          status: room.status,
          durationSeconds: room.duration_seconds,
          remainingSeconds: computeRemaining(room),
          totalGoals: room.total_goals,
          totalShots: room.total_shots,
          players,
          events,
        });
      };

      const channel = client
        .channel('room:main', { config: { presence: { key: 'client' } } })
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'game_rooms', filter: 'id=eq.main' },
          () => void refreshState()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'players', filter: 'room_id=eq.main' },
          () => void refreshState()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'game_events', filter: 'room_id=eq.main' },
          () => void refreshState()
        )
        .on('presence', { event: 'sync' }, () => {
          onlineIds.clear();
          const state = channel.presenceState();
          for (const entries of Object.values(state)) {
            for (const entry of entries as Array<{ playerId?: string }>) {
              if (entry.playerId) onlineIds.add(entry.playerId);
            }
          }
          setRoomState((prev) => ({
            ...prev,
            players: prev.players.map((p) => ({
              ...p,
              connected: onlineIds.size > 0 ? onlineIds.has(p.id) : p.connected,
            })),
          }));
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setConnected(true);
            setConnectionError(null);
            if (transportRef.current) transportRef.current.connected = true;
            void refreshState();
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            setConnected(false);
            if (transportRef.current) transportRef.current.connected = false;
            setConnectionError('Mất kết nối Realtime tới Supabase');
          }
        });

      const timer = window.setInterval(() => {
        if (!latestRoom || latestRoom.status !== 'playing' || !latestRoom.ends_at) return;
        const rem = computeRemaining(latestRoom);
        setRoomState((prev) =>
          prev.remainingSeconds === rem ? prev : { ...prev, remainingSeconds: rem }
        );
        if (rem <= 0 && !finishTriggered) {
          const pin = getStoredHostPin();
          if (pin) {
            finishTriggered = true;
            void client.rpc('host_finish', { p_pin: pin }).then(() => refreshState());
          }
        }
      }, 1000);

      const transport: GameTransport = {
        connected: true,
        on: () => {},
        off: () => {},
        emit: (event: string, payload: any = {}, callback?: (res: any) => void) => {
          const run = async () => {
            let rpcName = '';
            let params: Record<string, any> = {};

            switch (event) {
              case 'player:join':
                activePlayerId = payload.playerId || activePlayerId;
                rpcName = 'player_join';
                params = {
                  p_id: payload.playerId || '',
                  p_name: payload.name || '',
                  p_avatar: payload.avatar || '⚽',
                  p_jersey_color: payload.jerseyColor || '#10b981',
                  p_question_limit: TOTAL_QUESTIONS,
                };
                break;
              case 'player:answer':
                rpcName = 'player_answer';
                params = {
                  p_player_id: activePlayerId,
                  p_question_index: payload.questionIndex,
                  p_correct: Boolean(payload.correct),
                  p_question_limit: TOTAL_QUESTIONS,
                };
                break;
              case 'player:pickBlindBox':
                rpcName = 'player_pick_blind_box';
                params = {
                  p_player_id: payload.playerId || activePlayerId,
                  p_box_index: payload.boxIndex,
                  p_question_limit: TOTAL_QUESTIONS,
                };
                break;
              case 'host:start':
                rpcName = 'host_start';
                params = {
                  p_pin: getStoredHostPin(),
                  p_duration_seconds: payload.durationSeconds ?? 300,
                  p_question_limit: TOTAL_QUESTIONS,
                };
                break;
              case 'host:pause':
                rpcName = 'host_pause';
                params = { p_pin: getStoredHostPin() };
                break;
              case 'host:finish':
                rpcName = 'host_finish';
                params = { p_pin: getStoredHostPin() };
                break;
              case 'host:resetLobby':
                rpcName = 'host_reset_lobby';
                params = {
                  p_pin: getStoredHostPin(),
                  p_keep_players: payload.keepPlayers ?? true,
                  p_question_limit: TOTAL_QUESTIONS,
                };
                break;
              case 'host:kickPlayer':
                rpcName = 'host_kick_player';
                params = {
                  p_pin: getStoredHostPin(),
                  p_player_id: payload.playerId,
                };
                break;
              default:
                return;
            }

            const { data, error } = await client.rpc(rpcName, params);
            if (error) {
              callback?.({ ok: false, error: error.message });
              return;
            }
            if (event === 'player:join' && data?.ok && data.playerId) {
              activePlayerId = data.playerId;
              void channel.track({ playerId: activePlayerId });
            }
            await refreshState();
            callback?.(data);
          };

          void run();
        },
      };

      transportRef.current = transport;
      void refreshState();

      return () => {
        window.clearInterval(timer);
        void client.removeChannel(channel);
        transportRef.current = null;
      };
    }

    // Fallback: Local Wi-Fi Socket.IO mode
    const socket: Socket = io(backendUrl, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 12000,
    });

    const ioTransport: GameTransport = {
      get connected() {
        return socket.connected;
      },
      emit: (event, payload, callback) => {
        if (callback) socket.emit(event, payload, callback);
        else if (payload !== undefined) socket.emit(event, payload);
        else socket.emit(event);
      },
      on: (event, handler) => socket.on(event, handler),
      off: (event, handler) => socket.off(event, handler),
    };
    transportRef.current = ioTransport;

    socket.on('host:info', ({ joinUrl }: { joinUrl: string | null }) => {
      setWifiJoinUrl(joinUrl);
    });

    let disconnectTimer: ReturnType<typeof setTimeout> | null = null;

    socket.on('connect', () => {
      if (disconnectTimer) {
        clearTimeout(disconnectTimer);
        disconnectTimer = null;
      }
      setConnected(true);
      setConnectionError(null);
    });

    socket.on('disconnect', () => {
      // Wait 3.5s before showing disconnected banner to hide brief tunnel blips
      disconnectTimer = setTimeout(() => {
        setConnected(false);
      }, 3500);
    });

    socket.on('connect_error', (err) => {
      setConnectionError(err.message || 'Không thể kết nối máy chủ game');
    });

    socket.on('room:state', (payload: RoomStatePayload) => {
      setRoomState(payload);
    });

    return () => {
      if (disconnectTimer) clearTimeout(disconnectTimer);
      socket.disconnect();
      transportRef.current = null;
    };
  }, []);

  return {
    socket: transportRef.current,
    backendUrl,
    wifiJoinUrl,
    connected,
    connectionError,
    roomState,
  };
}
