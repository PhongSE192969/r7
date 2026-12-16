import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { resolveBackendUrl } from '../config';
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

export function useGameSocket(customServerUrl?: string) {
  const [backendUrl, setBackendUrl] = useState<string>(
    () => customServerUrl || resolveBackendUrl()
  );
  const [connected, setConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [roomState, setRoomState] = useState<RoomStatePayload>(INITIAL_STATE);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (customServerUrl && customServerUrl !== backendUrl) {
      setBackendUrl(customServerUrl);
    }
  }, [customServerUrl, backendUrl]);

  useEffect(() => {
    if (!backendUrl) return;

    const socket = io(backendUrl, {
      transports: ['polling', 'websocket'],
      extraHeaders: {
        'bypass-tunnel-reminder': 'true',
      },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 12000,
    });

    socketRef.current = socket;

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
  }, [backendUrl]);

  return {
    socket: socketRef.current,
    backendUrl,
    setBackendUrl,
    connected,
    connectionError,
    roomState,
  };
}
