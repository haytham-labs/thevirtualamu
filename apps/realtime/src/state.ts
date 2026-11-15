import { gridDistance } from "@amu/shared";
import type { PresenceUser, PublicProfile } from "@amu/shared";

export interface SessionState {
  socketId: string;
  profile: PublicProfile;
  zoneId: string;
  x: number;
  y: number;
  lastNearby: string[];
}

/**
 * In-process presence store. With the Redis adapter this stays local to each
 * node (sockets are sticky at the room level), which keeps the hot path cheap.
 * Durable chat/memory data belongs in Postgres, not here.
 */
export class PresenceStore {
  private sessions = new Map<string, SessionState>();

  upsert(
    socketId: string,
    profile: PublicProfile,
    zoneId: string,
    x: number,
    y: number,
  ): SessionState {
    const existing = this.sessions.get(socketId);
    const session: SessionState = {
      socketId,
      profile,
      zoneId,
      x,
      y,
      lastNearby: existing?.lastNearby ?? [],
    };
    this.sessions.set(socketId, session);
    return session;
  }

  get(socketId: string): SessionState | undefined {
    return this.sessions.get(socketId);
  }

  remove(socketId: string): SessionState | undefined {
    const session = this.sessions.get(socketId);
    this.sessions.delete(socketId);
    return session;
  }

  move(socketId: string, x: number, y: number): SessionState | undefined {
    const session = this.sessions.get(socketId);
    if (!session) return undefined;
    session.x = x;
    session.y = y;
    return session;
  }

  setZone(socketId: string, zoneId: string): SessionState | undefined {
    const session = this.sessions.get(socketId);
    if (!session) return undefined;
    session.zoneId = zoneId;
    session.lastNearby = [];
    return session;
  }

  inZone(zoneId: string): PresenceUser[] {
    const users: PresenceUser[] = [];
    for (const session of this.sessions.values()) {
      if (session.zoneId === zoneId) users.push(toPresence(session));
    }
    return users;
  }

  counts(): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const session of this.sessions.values()) {
      counts[session.zoneId] = (counts[session.zoneId] ?? 0) + 1;
    }
    return counts;
  }

  /** O(n²) within a zone is fine: rooms are small by design. */
  nearby(socketId: string, radius: number): { nearby: PresenceUser[]; closest: number | null } {
    const me = this.sessions.get(socketId);
    if (!me) return { nearby: [], closest: null };

    let closest: number | null = null;
    const nearby: PresenceUser[] = [];
    for (const other of this.sessions.values()) {
      if (other.socketId === socketId) continue;
      if (other.zoneId !== me.zoneId) continue;
      const distance = gridDistance(me, other);
      if (distance <= radius) {
        nearby.push(toPresence(other));
        closest = closest === null ? distance : Math.min(closest, distance);
      }
    }
    nearby.sort((a, b) => a.name.localeCompare(b.name));
    return { nearby, closest };
  }

  all(): SessionState[] {
    return [...this.sessions.values()];
  }

  get size(): number {
    return this.sessions.size;
  }
}

export function toPresence(session: SessionState): PresenceUser {
  return {
    ...session.profile,
    x: session.x,
    y: session.y,
    zoneId: session.zoneId,
  };
}

export const presence = new PresenceStore();
