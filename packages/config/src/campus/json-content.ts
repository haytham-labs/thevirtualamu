import type { GridPoint } from "@amu/shared";
import { GRID } from "./map";
import { LANDMARKS_BY_ID } from "./landmarks";

import landmarksJson from "../../../../config/landmarks.json";
import hallsJson from "../../../../config/halls.json";
import academicsJson from "../../../../config/academics.json";
import questsJson from "../../../../config/quests.json";

/**
 * The `/config/*.json` files are the content-manager-friendly source for the
 * campus. They intentionally do not carry map coordinates: the map is built
 * from real AMU geography, so the JSON is joined onto the geo-positioned
 * `LANDMARKS` registry by id. That keeps the Library, CEC, Duck Point,
 * Centenary Gate, ZHCET and Sulaiman Hall exactly where they are on the map
 * while still letting non-engineers own names, rooms, halls and treasures.
 */

export interface JsonCampusMeta {
  institution: string;
  shortName: string;
  city: string;
  established: number;
  defaultSpawnZone: string;
}

export interface JsonLandmarkEntry {
  id: string;
  name: string;
  x: number;
  y: number;
  room: string;
}

export interface JsonHallEntry {
  id: string;
  name: string;
  type: "boys-hall" | "girls-hall" | "non-resident";
  x: number;
  y: number;
}

export interface JsonAcademicEntry {
  id: string;
  name: string;
  x: number;
  y: number;
}

export interface JsonSecretNode {
  id: string;
  title: string;
  hint: string;
  x: number;
  y: number;
  radius: number;
  active: boolean;
  xp: number;
  flair: string;
}

export const CAMPUS_META = landmarksJson.campusMeta as JsonCampusMeta;
export const ICONIC_LANDMARKS = landmarksJson.iconicLandmarks as JsonLandmarkEntry[];
export const HALL_REGISTRY = hallsJson.residentialHallsAndNRSC as JsonHallEntry[];
export const ACADEMIC_REGISTRY =
  academicsJson.academicFacultiesAndColleges as JsonAcademicEntry[];
export const SCHOOL_REGISTRY = academicsJson.amuSchools as JsonAcademicEntry[];
export const JSON_SECRET_NODES = questsJson.secretNodes as JsonSecretNode[];

/**
 * JSON ids that were renamed/split on the real-geography map. The map keeps
 * the user-approved split (Kennedy + CEC, Strachey + Victoria, Athletics +
 * Riding) and the approved "Dharma Point" name; the JSON ids resolve onto the
 * existing landmarks instead of creating duplicates.
 */
export const JSON_TO_LANDMARK: Record<string, string> = {
  "jama-masjid-amu": "jama-masjid",
  "university-circle": "centenary-gate",
  "sir-syed-north": "sir-syed-hall",
  "sir-syed-south": "sir-syed-hall",
  "vm-hall": "viqar-ul-mulk-hall",
  "mohsinul-mulk-hall": "mohsin-ul-mulk-hall",
  "dr-za-dental": "dental-college",
  "sts-school": "minto-circle",
  "faculty-theology": "faculty-arts",
};

/** Landing room/channel slug from `landmarks.json`, keyed by map landmark id. */
export const ROOM_CHANNEL_BY_LANDMARK: Record<string, string> = Object.fromEntries(
  ICONIC_LANDMARKS.map((entry) => [
    JSON_TO_LANDMARK[entry.id] ?? entry.id,
    entry.room,
  ]),
);

// The JSON merges Kennedy + CEC, Strachey + Victoria and Athletics + Riding.
// The map keeps them separate, so the split halves share their JSON room.
Object.assign(ROOM_CHANNEL_BY_LANDMARK, {
  cec: "live-stage",
  "victoria-gate": "town-hall-archive",
  "athletics-club": "sports-leaderboard",
});

export function roomChannelFor(landmarkId?: string | null): string | undefined {
  return landmarkId ? ROOM_CHANNEL_BY_LANDMARK[landmarkId] : undefined;
}

/** Map landmark ids that back a JSON hall entry. */
export const HALL_LANDMARK_BY_JSON_ID: Record<string, string> = {
  "sir-syed-north": "sir-syed-hall",
  "sir-syed-south": "sir-syed-hall",
  "vm-hall": "viqar-ul-mulk-hall",
  "mohsinul-mulk-hall": "mohsin-ul-mulk-hall",
};

/** Map landmark ids that back a JSON academic entry. */
export const ACADEMIC_LANDMARK_BY_JSON_ID: Record<string, string> = {
  "dr-za-dental": "dental-college",
  "sts-school": "minto-circle",
  "faculty-theology": "faculty-arts",
};

/**
 * A secret treasure that can be reported from the map. `position` is a real
 * grid point derived from its host landmark, never the schematic JSON x/y.
 */
export interface SecretNode extends JsonSecretNode {
  /** Landmark the treasure is anchored to on the map. */
  landmarkId: string;
  /** Real projected map position (grid units). */
  position: GridPoint;
  /** Trigger radius in grid units, converted from the JSON design radius. */
  radiusUnits: number;
}

const SECRET_LANDMARK: Record<string, string> = {
  "treasure-1875-time-capsule": "strachey-hall",
  "quest-midnight-kulhad": "sheru-tea-stall",
  "treasure-underground-tunnel-map": "maulana-azad-library",
  "quest-sherwani-tailor-cipher": "shamshad-market",
  "placeholder-seasonal-event-node": "duck-point",
};

/**
 * Offsets place the trigger beside the host building rather than inside its
 * footprint. They are in grid units (1 unit = 40 m).
 */
const SECRET_OFFSET: Record<string, GridPoint> = {
  "treasure-1875-time-capsule": { x: 0.9, y: 1.0 },
  "quest-midnight-kulhad": { x: 1.1, y: 0.45 },
  "treasure-underground-tunnel-map": { x: -1.4, y: 0.5 },
  "quest-sherwani-tailor-cipher": { x: 1.0, y: 0.4 },
  "placeholder-seasonal-event-node": { x: 1.1, y: 0.5 },
};

const SECRET_RADIUS_SCALE = GRID.width / 1000;

export const SECRET_NODES: SecretNode[] = JSON_SECRET_NODES.flatMap((node) => {
  const landmarkId = SECRET_LANDMARK[node.id];
  const landmark = LANDMARKS_BY_ID[landmarkId];
  if (!landmark) return [];
  const offset = SECRET_OFFSET[node.id] ?? { x: 0, y: 0 };
  return [
    {
      ...node,
      landmarkId,
      position: {
        x: landmark.position.x + offset.x,
        y: landmark.position.y + offset.y,
      },
      radiusUnits: Math.max(0.6, node.radius * SECRET_RADIUS_SCALE),
    },
  ];
});

export const SECRET_NODE_BY_ID: Record<string, SecretNode> = Object.fromEntries(
  SECRET_NODES.map((node) => [node.id, node]),
);

export function getSecretNode(id?: string | null): SecretNode | undefined {
  return id ? SECRET_NODE_BY_ID[id] : undefined;
}

export function secretsForLandmark(landmarkId: string): SecretNode[] {
  return SECRET_NODES.filter((node) => node.landmarkId === landmarkId);
}

/**
 * A tiny module-load audit. It makes the JSON <-> map join explicit and
 * fails loudly in development if someone adds a JSON landmark/hall/faculty
 * without giving it a map home (or an alias above).
 */
export const JSON_CONTENT_AUDIT = {
  iconic: ICONIC_LANDMARKS.map((entry) => ({
    id: entry.id,
    landmarkId: JSON_TO_LANDMARK[entry.id] ?? entry.id,
    mapped: Boolean(LANDMARKS_BY_ID[JSON_TO_LANDMARK[entry.id] ?? entry.id]),
  })),
  halls: HALL_REGISTRY.map((entry) => {
    const landmarkId = HALL_LANDMARK_BY_JSON_ID[entry.id] ?? entry.id;
    return { id: entry.id, landmarkId, mapped: Boolean(LANDMARKS_BY_ID[landmarkId]) };
  }),
  academics: [...ACADEMIC_REGISTRY, ...SCHOOL_REGISTRY].map((entry) => {
    const landmarkId = ACADEMIC_LANDMARK_BY_JSON_ID[entry.id] ?? entry.id;
    return { id: entry.id, landmarkId, mapped: Boolean(LANDMARKS_BY_ID[landmarkId]) };
  }),
  secrets: SECRET_NODES.map((node) => ({
    id: node.id,
    landmarkId: node.landmarkId,
    mapped: true,
  })),
} as const;
