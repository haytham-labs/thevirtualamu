#!/usr/bin/env node
/**
 * Regenerates `packages/config/src/world/geo.ts` — the coastline data behind the
 * Milestone Globe.
 *
 *   pnpm generate:world-map
 *
 * Source: Natural Earth 110m "admin 0 countries", public domain, published as
 * TopoJSON by `world-atlas`. 110m is the right resolution here: at 360 × 180
 * projected units, finer data would be invisible and inflate the bundle.
 *
 * Output shape:
 *   COUNTRY_RINGS = country → ring → flat [lon, lat, lon, lat, …]
 *
 * Flat arrays are used because they are roughly 40% smaller than arrays of
 * [lon, lat] pairs once gzipped and parsed. Rings of one country include holes,
 * so they must be rendered in a single <path> with fill-rule="evenodd".
 *
 * The data is consumed by a server component (`WorldMap`), so it never enters
 * the browser bundle.
 */

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { feature } from "topojson-client";

const SOURCE = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/** One decimal place ≈ 11 km at the equator — the limit of 110m data anyway. */
const DECIMALS = 1;

/** Drops rings smaller than this (square degrees) — islands under ~2 px. */
const MIN_RING_AREA = 0.6;

const OUTPUT = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "packages",
  "config",
  "src",
  "world",
  "geo.ts",
);

const round = (value) => Math.round(value * 10 ** DECIMALS) / 10 ** DECIMALS;

function ringArea(points) {
  let sum = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    sum += (points[j][0] + points[i][0]) * (points[j][1] - points[i][1]);
  }
  return Math.abs(sum / 2);
}

/** Rounds, drops repeated vertices, and discards rings too small to see. */
function cleanRing(ring) {
  const out = [];
  for (const [lon, lat] of ring) {
    const point = [round(lon), round(lat)];
    const prev = out[out.length - 1];
    if (prev && prev[0] === point[0] && prev[1] === point[1]) continue;
    out.push(point);
  }
  if (out.length < 4) return null;
  if (ringArea(out) < MIN_RING_AREA) return null;
  return out.flat();
}

const response = await fetch(SOURCE);
if (!response.ok) {
  throw new Error(`Could not download ${SOURCE}: ${response.status}`);
}
const topology = await response.json();
const collection = feature(topology, topology.objects.countries);

const countries = [];
let points = 0;
let dropped = 0;

for (const item of collection.features) {
  const geometry = item.geometry;
  if (!geometry) continue;

  const polygons =
    geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [];

  const rings = [];
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const cleaned = cleanRing(ring);
      if (!cleaned) {
        dropped += 1;
        continue;
      }
      rings.push(cleaned);
      points += cleaned.length / 2;
    }
  }

  if (rings.length) countries.push(rings);
}

const body = `// Generated from Natural Earth 110m (public domain) via world-atlas.
// Regenerate with \`pnpm generate:world-map\` — do not edit by hand.
//
// Each country is a list of rings; each ring is a flat [lon, lat, lon, lat, …]
// array. Rings within one country include holes, so render them in a single
// <path> with fill-rule="evenodd".

export const COUNTRY_RINGS: number[][][] = ${JSON.stringify(countries)};
`;

await writeFile(OUTPUT, body, "utf8");
console.log(
  `Wrote ${OUTPUT}\n  ${countries.length} countries · ${points} points · ${dropped} tiny rings dropped · ${(body.length / 1024).toFixed(1)} KiB`,
);
