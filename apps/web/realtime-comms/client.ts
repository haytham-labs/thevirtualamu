"use client";

import { io, type Socket } from "socket.io-client";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "@amu/shared";

export type RealtimeSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

/**
 * Thin transport wrapper. Keeping socket construction here means the UI hook
 * can be swapped for LiveKit data channels later without touching components.
 */
export function connectRealtime(url: string): RealtimeSocket {
  return io(url, {
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 6,
    reconnectionDelay: 800,
    timeout: 8000,
  });
}

export function realtimeUrl(): string | undefined {
  const url = process.env.NEXT_PUBLIC_REALTIME_URL;
  return url && url.length > 0 ? url : undefined;
}
