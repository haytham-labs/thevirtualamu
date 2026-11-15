import type { GridPoint } from "@amu/shared";
import { CAMPUS_METRES, TILE_METERS, at } from "./geo";

/**
 * Campus scale and visual dressing.
 *
 * The grid spans the real AMU campus: Bab-e-Syed and the Sir Syed Hall core in
 * the south, the academic quarter in the middle, the halls and JNMCH in the
 * north-east, and the women's campus to the south-east. One unit = 40 m, so
 * relative distances on the map match the real campus.
 */
export const GRID = {
  width: Math.ceil(CAMPUS_METRES.width / TILE_METERS),
  height: Math.ceil(CAMPUS_METRES.height / TILE_METERS),
} as const;

export const CAMPUS_BOUNDS = {
  x: 0,
  y: 0,
  width: GRID.width,
  height: GRID.height,
} as const;

export interface PathSegment {
  from: GridPoint;
  to: GridPoint;
  /** Width in pixels at zoom 1. */
  width?: number;
  tone?: "sand" | "stone";
}

export interface Lawn {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: "lawn" | "dark" | "dry";
}

export interface Tree {
  x: number;
  y: number;
  scale?: number;
  tone?: "green" | "deep" | "autumn";
}

/** Forecourt in front of Strachey Hall — still the emotional centre of campus. */
export const PLAZA = (() => {
  const p = at(27.90745, 78.07425);
  return { x: p.x, y: p.y, w: 4.6, h: 2.4 };
})();

/** Small lawns that frame the heritage core. OSM parks are drawn separately. */
export const LAWNS: Lawn[] = [
  (() => {
    const p = at(27.9094, 78.0750);
    return { x: p.x, y: p.y, w: 3.6, h: 2.2, tone: "lawn" as const };
  })(),
  (() => {
    const p = at(27.9113, 78.0735);
    return { x: p.x, y: p.y, w: 2.4, h: 1.6, tone: "dark" as const };
  })(),
  (() => {
    const p = at(27.9068, 78.0728);
    return { x: p.x, y: p.y, w: 2.8, h: 1.5, tone: "lawn" as const };
  })(),
];

/**
 * Hand-drawn connector paths inside the old core. The real road network comes
 * from OSM and is rendered underneath these pedestrian links.
 */
export const PATHS: PathSegment[] = (() => {
  const gate = at(27.90722, 78.07722);
  const strachey = at(27.90763, 78.07318);
  const library = at(27.91199, 78.07514);
  const arts = at(27.91295, 78.07679);
  // The internal road between the library and CEC runs west to Kennedy
  // Auditorium, then on to the Sulaiman Hall gate.
  const libraryRoad = at(27.91210, 78.07508);
  const cecBend = at(27.91272, 78.07520);
  const kennedy = at(27.91272, 78.07406);
  const sulaimanGate = at(27.91266, 78.07324);
  return [
    { from: gate, to: strachey, width: 30, tone: "stone" },
    { from: strachey, to: library, width: 26 },
    { from: library, to: arts, width: 22 },
    { from: library, to: libraryRoad, width: 22 },
    { from: libraryRoad, to: cecBend, width: 24, tone: "stone" },
    { from: cecBend, to: kennedy, width: 24, tone: "stone" },
    { from: kennedy, to: sulaimanGate, width: 24, tone: "stone" },
  ];
})();

/** Library forecourt fountain. */
export const FOUNTAINS: GridPoint[] = [at(27.91209, 78.07574)];

export interface DistrictLabel {
  id: string;
  label: string;
  x: number;
  y: number;
  tone?: "gold" | "sand" | "green";
}

/** Neighbourhood names painted onto the ground, like a real campus map. */
export const DISTRICTS: DistrictLabel[] = [
  { id: "sir-syed-quarter", label: "Sir Syed Hall South", ...at(27.9058, 78.0718), tone: "gold" },
  { id: "academic-core", label: "Academic Core", ...at(27.9128, 78.0726), tone: "sand" },
  { id: "medical-quarter", label: "Medical Colony", ...at(27.9202, 78.0872), tone: "green" },
  { id: "womens-campus", label: "Women's Campus", ...at(27.8988, 78.0808), tone: "gold" },
  { id: "minto-circle", label: "Minto Circle", ...at(27.9212, 78.0756), tone: "sand" },
  { id: "city-quarter", label: "Shamshad & City", ...at(27.909, 78.0688), tone: "green" },
];

export interface RoadLabel {
  id: string;
  label: string;
  x: number;
  y: number;
  angle?: number;
}

export const ROAD_LABELS: RoadLabel[] = [
  { id: "university-road", label: "University Road", ...at(27.9028, 78.0786), angle: -28 },
  { id: "medical-road", label: "Medical Road", ...at(27.9166, 78.0857), angle: 62 },
  { id: "dodhpur-road", label: "Dodhpur Road", ...at(27.9112, 78.0858), angle: 8 },
  { id: "anoopshahr-road", label: "Anoopshahr Road", ...at(27.9138, 78.0682), angle: 70 },
  { id: "sir-syed-nagar", label: "Sir Syed Nagar", ...at(27.9158, 78.0842), angle: 18 },
  { id: "lal-diggi-road", label: "Lal Diggi Road", ...at(27.9008, 78.0842), angle: -12 },
];

export const CAMPUS_NAME = "Aligarh Muslim University";
export const CAMPUS_TAGLINE = "The Virtual AMU — every hall, one campus.";
