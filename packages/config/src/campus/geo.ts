import type { GridPoint } from "@amu/shared";

/**
 * The campus is modelled from real geography. Landmarks store their actual
 * latitude/longitude and are projected into the isometric grid at module load.
 * That keeps the layout faithful to Google Maps / OSM while the renderer stays
 * a simple, config-driven isometric engine.
 */
export const CAMPUS_GEO = {
  west: 78.0665,
  east: 78.0915,
  south: 27.8955,
  north: 27.926,
} as const;

/** One isometric grid unit = 40 metres. */
export const TILE_METERS = 40;

const METERS_PER_DEGREE_LAT = 110_540;
const METERS_PER_DEGREE_LON =
  111_320 * Math.cos((((CAMPUS_GEO.north + CAMPUS_GEO.south) / 2) * Math.PI) / 180);

export const CAMPUS_METRES = {
  width: (CAMPUS_GEO.east - CAMPUS_GEO.west) * METERS_PER_DEGREE_LON,
  height: (CAMPUS_GEO.north - CAMPUS_GEO.south) * METERS_PER_DEGREE_LAT,
} as const;

export interface GeoPoint {
  lat: number;
  lon: number;
}

/** Latitude/longitude → isometric grid coordinates. */
export function geoToGrid(lat: number, lon: number): GridPoint {
  return {
    x: ((lon - CAMPUS_GEO.west) * METERS_PER_DEGREE_LON) / TILE_METERS,
    y: ((CAMPUS_GEO.north - lat) * METERS_PER_DEGREE_LAT) / TILE_METERS,
  };
}

/** Convenience factory for landmark configs: `at(27.90722, 78.07722)`. */
export function at(lat: number, lon: number): GridPoint {
  return geoToGrid(lat, lon);
}

/** How far apart (in metres) two grid points are. Used for label spacing. */
export function gridDistance(a: GridPoint, b: GridPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y) * TILE_METERS;
}
