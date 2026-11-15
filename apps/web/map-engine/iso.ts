/** Isometric projection maths. Pure functions — no Phaser dependency. */

export const TILE = { width: 96, height: 48 } as const;

export interface Point {
  x: number;
  y: number;
}

/** Grid coordinates → world pixels (diamond orientation). */
export function isoToScreen(gx: number, gy: number): Point {
  return {
    x: (gx - gy) * (TILE.width / 2),
    y: (gx + gy) * (TILE.height / 2),
  };
}

export function screenToIso(x: number, y: number): Point {
  const halfW = TILE.width / 2;
  const halfH = TILE.height / 2;
  return {
    x: (y / halfH + x / halfW) / 2,
    y: (y / halfH - x / halfW) / 2,
  };
}

/**
 * A footprint of `w × h` tiles becomes a diamond whose horizontal radius is
 * `(w + h) · tileWidth / 4` and vertical radius `(w + h) · tileHeight / 4`.
 */
export function footprintExtents(w: number, h: number): { halfW: number; halfH: number } {
  return {
    halfW: ((w + h) * TILE.width) / 4,
    halfH: ((w + h) * TILE.height) / 4,
  };
}

export function diamondPoints(cx: number, cy: number, halfW: number, halfH: number): Point[] {
  return [
    { x: cx, y: cy - halfH },
    { x: cx + halfW, y: cy },
    { x: cx, y: cy + halfH },
    { x: cx - halfW, y: cy },
  ];
}

export function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
