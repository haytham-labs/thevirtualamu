/** Level curve, distance math and small helpers used by both server + client. */

export const LEVEL_STEP = 500;

export interface LevelInfo {
  level: number;
  title: string;
  current: number;
  nextAt: number;
  remaining: number;
  ratio: number;
}

const TITLES = [
  "Fresher",
  "Alig",
  "Senior Alig",
  "Hall Legend",
  "Campus Icon",
  "Aligarh Luminary",
];

/**
 * Simple, predictable curve: every 500 XP is a level, with the title ladder
 * chosen so "Senior Alig" lands around the first mentorship bounty.
 */
export function levelForXp(xp: number): LevelInfo {
  const safe = Math.max(0, Math.floor(xp));
  const level = Math.floor(safe / LEVEL_STEP) + 1;
  const nextAt = level * LEVEL_STEP;
  const current = safe % LEVEL_STEP;
  return {
    level,
    title: TITLES[Math.min(level - 1, TITLES.length - 1)] ?? TITLES[0],
    current,
    nextAt,
    remaining: nextAt - safe,
    ratio: current / LEVEL_STEP,
  };
}

/** Euclidean distance in grid tiles. */
export function gridDistance(
  a: { x: number; y: number },
  b: { x: number; y: number },
): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Deterministic 0..1 hash — keeps SSR and client markup identical. */
export function hashUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
