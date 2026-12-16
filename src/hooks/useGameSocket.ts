import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { RoomStatePayload } from '../types/game';

const INITIAL_STATE: RoomStatePayload = {
  status: 'lobby',
  durationSeconds: 300,
  remainingSeconds: 300,
  totalGoals: 0,
  totalShots: 0,
  players: [],
  events: [],
};

const backendUrl = import.meta.env.DEV ? 'http://127.0.0.1:3001' : window.location.origin;

export function useGameSocket() {
  const [wifiJoinUrl, setWifiJoinUrl] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<RoomStatePayload>(INITIAL_STATE);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = io(backendUrl, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 12000,
    });

    socketRef.current = socket;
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
      socketRef.current = null;
    };
  }, []);

  return {
    socket: socketRef.current,
    backendUrl,
    wifiJoinUrl,
    connected,
    connectionError,
    roomState,
  };
}
