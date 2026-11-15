import { COUNTRY_RINGS } from "@amu/config/world/geo";
import { projectX, projectY } from "./projection";

/**
 * Country outlines: Natural Earth 110m (public domain), precomputed into
 * `@amu/config/world/geo` by `scripts/generate-world-map.mjs`.
 *
 * This module is imported only by the server component `WorldMap`, so the
 * ~105 KiB of coordinates never reach the browser bundle — the client receives
 * finished path strings inside the HTML.
 */

/** Shifts a ring's longitudes so it does not jump across the antimeridian. */
function unwrapRing(flat: number[]): number[] {
  const out = flat.slice();
  for (let i = 2; i < out.length; i += 2) {
    const prev = out[i - 2];
    while (out[i] - prev > 180) out[i] -= 360;
    while (prev - out[i] > 180) out[i] += 360;
  }
  return out;
}

function ringPath(flat: number[]): string {
  const parts: string[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    const x = projectX(flat[i]).toFixed(1);
    const y = projectY(flat[i + 1]).toFixed(1);
    parts.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }
  return `${parts.join(" ")} Z`;
}

export interface LandShape {
  d: string;
  /** The country crosses the antimeridian, so it must also be drawn shifted ±360. */
  wraps: boolean;
}

let cache: LandShape[] | null = null;

export function landShapes(): LandShape[] {
  if (cache) return cache;

  cache = COUNTRY_RINGS.map((country) => {
    const pieces: string[] = [];
    let wraps = false;

    for (const ring of country) {
      const unwrapped = unwrapRing(ring);
      let min = Infinity;
      let max = -Infinity;
      for (let i = 0; i < unwrapped.length; i += 2) {
        if (unwrapped[i] < min) min = unwrapped[i];
        if (unwrapped[i] > max) max = unwrapped[i];
      }
      if (max - min > 180) wraps = true;
      pieces.push(ringPath(unwrapped));
    }

    // Rings inside a country include holes (lakes, enclaves), so they are drawn
    // as one path with fill-rule="evenodd".
    return { d: pieces.join(" "), wraps };
  });

  return cache;
}
