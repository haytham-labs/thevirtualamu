import type {
  ChatMessage,
  PresenceUser,
  PublicProfile,
  Role,
} from "./types";

/**
 * Single source of truth for the Socket.io contract.
 * Both `apps/realtime` and `apps/web` import these interfaces, so adding a new
 * realtime feature is a type error until both sides implement it.
 */

export interface JoinPayload {
  zoneId: string;
  profile: PublicProfile;
}

export interface MovePayload {
  x: number;
  y: number;
}

export interface SendChatPayload {
  zoneId: string;
  body: string;
}

export interface ZoneStatePayload {
  zoneId: string;
  users: PresenceUser[];
  count: number;
}

export interface ProximityPayload {
  nearby: PresenceUser[];
  /** Distance in grid tiles to the closest neighbour, or null when alone. */
  closest: number | null;
}

export interface ServerToClientEvents {
  "zone:state": (payload: ZoneStatePayload) => void;
  "zone:counts": (counts: Record<string, number>) => void;
  "presence:joined": (user: PresenceUser) => void;
  "presence:left": (payload: { id: string }) => void;
  "avatar:moved": (payload: { id: string; x: number; y: number; zoneId: string }) => void;
  "chat:new": (message: ChatMessage) => void;
  "proximity:update": (payload: ProximityPayload) => void;
  "system:notice": (payload: { message: string; at: number }) => void;
}

export interface ClientToServerEvents {
  "zone:join": (payload: JoinPayload) => void;
  "zone:leave": () => void;
  "avatar:move": (payload: MovePayload) => void;
  "chat:send": (payload: SendChatPayload) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  sessionId: string;
  profile: PublicProfile | null;
  zoneId: string | null;
  x: number;
  y: number;
  lastNearby: string[];
}

export type RealtimeStatus = "connecting" | "online" | "offline" | "demo";

export const roleLabel: Record<Role, string> = {
  student: "Student",
  alumni: "Alumni",
  faculty: "Faculty",
  staff: "Staff",
  affiliate: "Affiliate",
};
