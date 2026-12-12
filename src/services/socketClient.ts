// Centralized Socket.IO client manager for VELORIA Mobile
import { io, type Socket } from 'socket.io-client';
import { mobileEnv } from '../config/env';
import { RT_EVENTS } from '../config/realtimeEvents';
import { getAuthToken } from './apiClient';

export type RealtimeStatus = 'offline' | 'connecting' | 'online';

const SERVER_EVENTS: string[] = [
  RT_EVENTS.QUEUE,
  RT_EVENTS.BOOKING_UPDATE,
  RT_EVENTS.PAYMENT_UPDATE,
  RT_EVENTS.NOTIFICATION_NEW,
  RT_EVENTS.PRESENCE_UPDATE,
  RT_EVENTS.SHOP_ORDER_UPDATE,
  RT_EVENTS.WALLET_UPDATE,
  RT_EVENTS.CONSULTATION_UPDATE,
];

let socket: Socket | null = null;
let currentToken: string | null = null;
let status: RealtimeStatus = 'offline';

const roomRefs = new Map<string, number>();
const eventHandlers = new Map<string, Set<(data: unknown) => void>>();
const statusSubscribers = new Set<() => void>();

function setStatus(next: RealtimeStatus): void {
  if (status === next) return;
  status = next;
  for (const fn of statusSubscribers) {
    try {
      fn();
    } catch {
      /* isolate listener errors */
    }
  }
}

export function getRealtimeStatus(): RealtimeStatus {
  return status;
}

export function subscribeRealtimeStatus(fn: () => void): () => void {
  statusSubscribers.add(fn);
  return () => {
    statusSubscribers.delete(fn);
  };
}

function ensureSocket(): Socket {
  if (socket) return socket;
  currentToken = getAuthToken();
  setStatus('connecting');

  socket = io(mobileEnv.socketUrl, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
    timeout: 8000,
    auth: currentToken ? { token: currentToken } : {},
  });

  socket.on('connect', () => {
    setStatus('online');
    const token = getAuthToken();
    if (token !== currentToken) {
      currentToken = token;
      socket!.auth = token ? { token } : {};
    }
    if (roomRefs.size > 0) socket!.emit('subscribe', { rooms: [...roomRefs.keys()] });
  });

  socket.on('disconnect', (reason) => {
    setStatus('offline');
    if (reason === 'io server disconnect' || reason === 'io client disconnect') {
      setTimeout(() => socket?.connect(), 2000);
    }
  });

  socket.on('connect_error', () => setStatus('offline'));

  for (const event of SERVER_EVENTS) {
    socket.on(event, (data: unknown) => {
      const set = eventHandlers.get(event);
      if (!set) return;
      for (const fn of set) {
        try {
          fn(data);
        } catch (err) {
          console.error(`[realtime] handler error for ${event}`, err);
        }
      }
    });
  }

  return socket;
}

export function realtimeSubscribe(rooms: string[]): void {
  const fresh: string[] = [];
  for (const r of rooms) {
    if (!r) continue;
    const prev = roomRefs.get(r) ?? 0;
    roomRefs.set(r, prev + 1);
    if (prev === 0) fresh.push(r);
  }
  if (fresh.length === 0) return;
  const s = ensureSocket();
  if (s.connected) s.emit('subscribe', { rooms: fresh });
}

export function realtimeUnsubscribe(rooms: string[]): void {
  const gone: string[] = [];
  for (const r of rooms) {
    const prev = roomRefs.get(r) ?? 0;
    if (prev <= 1) {
      roomRefs.delete(r);
      if (prev === 1) gone.push(r);
    } else {
      roomRefs.set(r, prev - 1);
    }
  }
  if (gone.length === 0 || !socket) return;
  if (socket.connected) socket.emit('unsubscribe', { rooms: gone });
}

export function onRealtimeEvent(event: string, handler: (data: unknown) => void): () => void {
  ensureSocket();
  let set = eventHandlers.get(event);
  if (!set) {
    set = new Set();
    eventHandlers.set(event, set);
  }
  set.add(handler);
  return () => {
    set?.delete(handler);
  };
}

export function realtimeRefreshIdentity(): void {
  const token = getAuthToken();
  if (!socket || token === currentToken) return;
  currentToken = token;
  socket.auth = token ? { token } : {};
  if (socket.connected) {
    socket.disconnect();
    socket.connect();
  }
}

export function realtimeDisconnect(): void {
  if (!socket) return;
  socket.disconnect();
  socket = null;
  roomRefs.clear();
  setStatus('offline');
}
