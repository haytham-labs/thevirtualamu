/**
 * Domain primitives shared by the web app, the realtime service and the DB layer.
 * Keep this package dependency-free so it can be imported from a browser,
 * a Node process or a Phaser scene without pulling in a framework.
 */

/** Every human in the portal is one of these. Badges + permissions hang off it. */
export type Role = "student" | "alumni" | "faculty" | "staff" | "affiliate";

/** Where a member lives (or lived). "nrsc" = Non-Resident Students' Centre. */
export type HallKind = "men" | "women" | "nrsc";

/** The five top-level quadrants of the campus map. */
export type ZoneKind =
  | "gate"
  | "social"
  | "library"
  | "halls"
  | "academic"
  | "event"
  | "sports"
  | "market"
  | "nrsc";

/** A point on the isometric grid (not pixels). */
export interface GridPoint {
  x: number;
  y: number;
}

/** What a landmark "room" actually does once you walk inside it. */
export type RoomType =
  | "directory"
  | "events"
  | "jobs"
  | "archive"
  | "stage"
  | "chat"
  | "game";

export interface LandmarkAction {
  label: string;
  href: string;
  /** Short glyph rendered in the UI chip. Keeps us icon-library-free. */
  glyph?: string;
}

/** Minimal public shape of a member, safe to broadcast over sockets. */
export interface PublicProfile {
  id: string;
  name: string;
  role: Role;
  hallId?: string | null;
  departmentId?: string | null;
  batchYear?: number | null;
  headline?: string | null;
  avatarSeed: string;
}

/** Position of one avatar inside a zone, as stored by the realtime service. */
export interface PresenceUser extends PublicProfile {
  x: number;
  y: number;
  zoneId: string;
}

export interface ChatMessage {
  id: string;
  zoneId: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  body: string;
  createdAt: number;
}

/** Which phase a feature/landmark unlocks in. Used to gate UI without rewrites. */
export type Phase = 1 | 2 | 3;

/** Real-world value actions that mint XP. */
export type QuestCategory = "mentorship" | "referral" | "memory" | "event" | "study";
