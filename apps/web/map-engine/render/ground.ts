import * as Phaser from "phaser";
import {
  DISTRICTS,
  FOUNTAINS,
  GRID,
  LANDMARKS,
  LAWNS,
  OSM_ATTRIBUTION,
  OSM_BUILDINGS,
  OSM_GREENS,
  OSM_ROADS,
  OSM_TREES,
  PATHS,
  PLAZA,
  ROAD_LABELS,
} from "@amu/config";
import type { OsmBuilding, OsmGreen, OsmRoad, OsmTree } from "@amu/config";
import { COLORS } from "../theme";
import { diamondPoints, footprintExtents, isoToScreen } from "../iso";
import type { Point } from "../iso";

const LAWN_TONE: Record<string, number> = {
  lawn: COLORS.lawn,
  dark: COLORS.lawnDark,
  dry: COLORS.lawnDry,
};

const TREE_TONE: Record<string, number> = {
  green: 0x4f7439,
  deep: 0x35502c,
  autumn: 0x8a6a2e,
};

/**
 * Context buildings are deliberately quiet. They exist to give the campus a
 * town around it, not to compete with the named landmarks in `building.ts`,
 * which are drawn brighter and with real facade detail.
 */
const BUILDING_TONES = [
  { wall: 0x6b4a3c, dark: 0x4b3229, roof: 0x6d5942 },
  { wall: 0x6d5e48, dark: 0x4c4132, roof: 0x796a51 },
  { wall: 0x4b483f, dark: 0x34322b, roof: 0x555146 },
  { wall: 0x56372d, dark: 0x3b251e, roof: 0x404a36 },
] as const;

function flatPoints(flat: number[]): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    out.push(isoToScreen(flat[i], flat[i + 1]));
  }
  return out;
}

function polygonBounds(points: Point[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, minY, maxX, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}

/**
 * Draw a polyline with round joins and caps.
 *
 * Phaser's `strokePoints` uses the canvas default miter join, which throws a
 * long triangular spike at every sharp OSM vertex — the main reason the road
 * network used to look torn. Segment-by-segment plus a disc at each sharp
 * vertex removes the spikes without flooding the layer with fills.
 */
function strokePolyline(
  g: Phaser.GameObjects.Graphics,
  points: Point[],
  width: number,
  color: number,
  alpha: number,
): void {
  if (points.length < 2 || width <= 0) return;
  g.lineStyle(width, color, alpha);
  for (let i = 1; i < points.length; i += 1) {
    g.lineBetween(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
  }

  // Round caps at the ends, and a disc only where the path turns sharply.
  // Smoothing every vertex of every OSM way would add thousands of needless
  // fills to a static layer.
  g.fillStyle(color, alpha);
  const radius = width / 2;
  g.fillCircle(points[0].x, points[0].y, radius);
  g.fillCircle(points[points.length - 1].x, points[points.length - 1].y, radius);
  for (let i = 1; i < points.length - 1; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const c = points[i + 1];
    const v1x = b.x - a.x;
    const v1y = b.y - a.y;
    const v2x = c.x - b.x;
    const v2y = c.y - b.y;
    const denom = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
    if (denom === 0) continue;
    const cos = (v1x * v2x + v1y * v2y) / denom;
    if (cos < 0.86) {
      g.fillCircle(b.x, b.y, radius);
    }
  }
}

/** A blocky isometric prism for an OSM footprint. */
function prism(g: Phaser.GameObjects.Graphics, building: OsmBuilding): void {
  const points = flatPoints(building.p);
  if (points.length < 3) return;
  const tone = BUILDING_TONES[building.t] ?? BUILDING_TONES[0];
  const H = building.h;
  const b = polygonBounds(points);

  // Ground shadow, offset to suggest late-afternoon sun.
  g.fillStyle(0x070c06, 0.22);
  g.fillPoints(
    points.map((p) => ({ x: p.x + 5, y: p.y + 5 })),
    true,
  );

  // Walls: every edge becomes a vertical quad. Front faces catch the light.
  for (let i = 0; i < points.length; i += 1) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    if (p1.x === p2.x && p1.y === p2.y) continue;
    const nx = p2.y - p1.y;
    const ny = -(p2.x - p1.x);
    const front = ny > 0 || (ny === 0 && nx > 0);
    g.fillStyle(front ? tone.wall : tone.dark, 1);
    g.fillPoints(
      [
        p1,
        p2,
        { x: p2.x, y: p2.y - H },
        { x: p1.x, y: p1.y - H },
      ],
      true,
    );
  }

  // Roof slab, lifted by the extrusion height.
  const roof = points.map((p) => ({ x: p.x, y: p.y - H }));
  g.fillStyle(tone.roof, 1);
  g.fillPoints(roof, true);
  g.lineStyle(1, 0x1d1913, 0.4);
  g.strokePoints(roof, true);

  // A slim parapet makes the roof read at low zoom.
  g.lineStyle(1.2, 0xdcc9ab, 0.1);
  g.strokePoints(roof, true);

  // Small roof detail: water tanks / stairwells on larger buildings.
  if (b.maxX - b.minX > 90 && building.h >= 70) {
    g.fillStyle(tone.dark, 0.9);
    g.fillRect(b.cx - 7, b.cy - H - 14, 14, 14);
    g.fillStyle(tone.roof, 1);
    g.fillRect(b.cx - 7, b.cy - H - 14, 14, 3);
  }
}

function drawGreen(g: Phaser.GameObjects.Graphics, green: OsmGreen): void {
  const points = flatPoints(green.p);
  if (points.length < 3) return;

  if (green.t === 2) {
    g.fillStyle(COLORS.water, 0.92);
    g.fillPoints(points, true);
    g.lineStyle(2, 0xa9c5c2, 0.28);
    g.strokePoints(points, true);
    return;
  }

  g.fillStyle(green.t === 1 ? 0x35502c : 0x2b4322, 0.9);
  g.fillPoints(points, true);
  g.lineStyle(1.2, 0x8fae78, 0.16);
  g.strokePoints(points, true);

  if (green.t === 1) {
    // A faint centre line reads as a playing field.
    const b = polygonBounds(points);
    g.lineStyle(2, 0xd8e4c8, 0.1);
    g.lineBetween(b.minX + 8, b.cy, b.maxX - 8, b.cy);
    g.strokeCircle(b.cx, b.cy, Math.min(46, (b.maxX - b.minX) * 0.18));
  }
}

function drawRoad(g: Phaser.GameObjects.Graphics, road: OsmRoad): void {
  const points = flatPoints(road.p);
  if (points.length < 2) return;

  // Hierarchy, not decoration: only the campus arterials get the wide, warm
  // stone surface. Sideroads and footpaths recede so the eye lands on the
  // buildings instead of on the network that connects them.
  if (road.k === 0) {
    strokePolyline(g, points, road.w + 6, COLORS.pathEdge, 0.4);
    strokePolyline(g, points, road.w, COLORS.pathStone, 0.72);
    strokePolyline(g, points, Math.max(2, road.w * 0.06), COLORS.pathShine, 0.16);
    return;
  }

  if (road.k === 1) {
    strokePolyline(g, points, road.w + 2, COLORS.pathEdge, 0.2);
    strokePolyline(g, points, Math.max(3, road.w * 0.86), COLORS.path, 0.42);
    return;
  }

  strokePolyline(g, points, Math.max(2, road.w * 0.55), 0xb09a72, 0.16);
}

function drawLabel(
  scene: Phaser.Scene,
  text: string,
  x: number,
  y: number,
  options: {
    size: number;
    color: string;
    alpha: number;
    angle?: number;
    letterSpacing?: number;
    depth: number;
  },
): Phaser.GameObjects.Text {
  const p = isoToScreen(x, y);
  return scene.add
    .text(p.x, p.y, text, {
      fontFamily:
        'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      fontSize: `${options.size}px`,
      fontStyle: "700",
      color: options.color,
      letterSpacing: options.letterSpacing ?? 2,
      padding: { x: 4, y: 2 },
    })
    .setOrigin(0.5)
    .setAlpha(options.alpha)
    .setAngle(options.angle ?? 0)
    .setDepth(options.depth)
    .setResolution(2);
}

/** Deterministic 0..1 generator so the ground texture is identical every load. */
function makeRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Static ground layer: real OSM greens, roads, footpaths and district labels. */
export function drawGround(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(-1000);
  const mapHalfW = ((GRID.width + GRID.height) * 96) / 4;
  const mapHalfH = ((GRID.width + GRID.height) * 48) / 4;

  // The campus sits inside a larger city ground plane.
  g.fillStyle(COLORS.outerGround, 1);
  g.fillPoints(diamondPoints(0, 0, mapHalfW * 1.12, mapHalfH * 1.12), true);
  g.fillStyle(COLORS.lawn, 1);
  g.fillPoints(diamondPoints(0, 0, mapHalfW, mapHalfH), true);

  // A very faint survey grid, useful when zoomed in.
  g.lineStyle(1, 0x9cb886, 0.035);
  for (let x = 2; x < GRID.width; x += 2) {
    const a = isoToScreen(x, 0);
    const b = isoToScreen(x, GRID.height);
    g.lineBetween(a.x, a.y, b.x, b.y);
  }
  for (let y = 2; y < GRID.height; y += 2) {
    const a = isoToScreen(0, y);
    const b = isoToScreen(GRID.width, y);
    g.lineBetween(a.x, a.y, b.x, b.y);
  }

  // Broad mottling under everything. Flat fills read as a painted backdrop;
  // a hundred soft patches of slightly different green read as ground.
  const random = makeRandom(0x5eed);
  const PATCHES = 150;
  for (let i = 0; i < PATCHES; i += 1) {
    const point = isoToScreen(
      random() * GRID.width,
      random() * GRID.height,
    );
    const dry = random() > 0.72;
    const rx = 26 + random() * 58;
    g.fillStyle(dry ? COLORS.lawnDry : COLORS.lawnDark, dry ? 0.07 : 0.1);
    g.fillEllipse(point.x, point.y, rx, rx * (0.32 + random() * 0.16));
  }

  // Real parks, playing fields and water bodies.
  for (const green of OSM_GREENS) drawGreen(g, green);

  // Hand-placed heritage lawns.
  for (const lawn of LAWNS) {
    const center = isoToScreen(lawn.x, lawn.y);
    const { halfW, halfH } = footprintExtents(lawn.w, lawn.h);
    g.fillStyle(LAWN_TONE[lawn.tone ?? "lawn"] ?? COLORS.lawn, 0.9);
    g.fillPoints(diamondPoints(center.x, center.y, halfW, halfH), true);
  }

  // The real road network.
  for (const road of OSM_ROADS) drawRoad(g, road);

  // Pedestrian links through the old core.
  for (const path of PATHS) {
    const a = isoToScreen(path.from.x, path.from.y);
    const b = isoToScreen(path.to.x, path.to.y);
    const width = path.width ?? 24;
    const segment = [a, b];
    strokePolyline(g, segment, width + 7, COLORS.pathEdge, 0.5);
    strokePolyline(
      g,
      segment,
      width,
      path.tone === "stone" ? COLORS.pathStone : COLORS.path,
      0.95,
    );
  }

  // Strachey forecourt. Paving rings stop a large light diamond from reading
  // as a hole cut in the lawn.
  const plaza = isoToScreen(PLAZA.x, PLAZA.y);
  const plazaExtents = footprintExtents(PLAZA.w, PLAZA.h);
  const plazaOutline = diamondPoints(
    plaza.x,
    plaza.y,
    plazaExtents.halfW,
    plazaExtents.halfH,
  );
  g.fillStyle(COLORS.plaza, 0.92);
  g.fillPoints(plazaOutline, true);
  g.lineStyle(2, COLORS.plazaEdge, 0.6);
  g.strokePoints(plazaOutline, true);
  for (const inset of [0.82, 0.62, 0.4]) {
    g.lineStyle(1.2, COLORS.plazaEdge, 0.22);
    g.strokePoints(
      diamondPoints(
        plaza.x,
        plaza.y,
        plazaExtents.halfW * inset,
        plazaExtents.halfH * inset,
      ),
      true,
    );
  }
  g.lineStyle(1, COLORS.plazaEdge, 0.16);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    g.lineBetween(
      plaza.x + Math.cos(angle) * plazaExtents.halfW * 0.42,
      plaza.y + Math.sin(angle) * plazaExtents.halfH * 0.42,
      plaza.x + Math.cos(angle) * plazaExtents.halfW * 0.8,
      plaza.y + Math.sin(angle) * plazaExtents.halfH * 0.8,
    );
  }

  // Library forecourt fountain.
  for (const fountain of FOUNTAINS) {
    const p = isoToScreen(fountain.x, fountain.y);
    g.fillStyle(0x9a8b73, 1);
    g.fillEllipse(p.x, p.y, 68, 28);
    g.fillStyle(COLORS.water, 0.95);
    g.fillEllipse(p.x, p.y - 2, 50, 19);
    g.fillStyle(0xd7e6e3, 0.35);
    g.fillEllipse(p.x - 5, p.y - 4, 16, 6);
  }

  return g;
}

/** Real OSM footprints drawn as muted isometric prisms behind named landmarks. */
export function drawCampusBuildings(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(-900);

  const sorted = [...OSM_BUILDINGS]
    .filter((building) => {
      const flat = building.p;
      let cx = 0;
      let cy = 0;
      const count = flat.length / 2;
      for (let i = 0; i < flat.length; i += 2) {
        cx += flat[i];
        cy += flat[i + 1];
      }
      cx /= count;
      cy /= count;
      // Named landmarks replace their OSM footprint with a detailed building.
      return !LANDMARKS.some((landmark) => {
        const radius =
          Math.max(landmark.footprint.w, landmark.footprint.h) / 2 + 0.35;
        return Math.hypot(cx - landmark.position.x, cy - landmark.position.y) < radius;
      });
    })
    .sort((a, b) => {
      const ba = polygonBounds(flatPoints(a.p));
      const bb = polygonBounds(flatPoints(b.p));
      return ba.cy - bb.cy;
    });

  for (const building of sorted) prism(g, building);
  return g;
}

/** Neighbourhood and road labels painted on top of the ground. */
export function drawMapLabels(scene: Phaser.Scene): void {
  for (const district of DISTRICTS) {
    drawLabel(scene, district.label.toUpperCase(), district.x, district.y, {
      size: 17,
      color:
        district.tone === "gold"
          ? "#f0dca8"
          : district.tone === "green"
            ? "#cfe0b4"
            : "#eadbc2",
      alpha: 0.2,
      letterSpacing: 6,
      depth: -950,
    });
  }

  for (const road of ROAD_LABELS) {
    drawLabel(scene, road.label.toUpperCase(), road.x, road.y, {
      size: 11,
      color: "#f5e7d8",
      alpha: 0.26,
      angle: road.angle,
      letterSpacing: 2.5,
      depth: -940,
    });
  }

  // Required attribution for the OSM-derived base layer.
  const p = isoToScreen(GRID.width - 2, GRID.height - 2);
  scene.add
    .text(p.x, p.y, OSM_ATTRIBUTION, {
      fontFamily: "ui-sans-serif, system-ui, sans-serif",
      fontSize: "12px",
      color: "#d8c9b2",
      backgroundColor: "rgba(24,19,16,0.45)",
      padding: { x: 6, y: 3 },
    })
    .setOrigin(1, 1)
    .setAlpha(0.65)
    .setDepth(-930)
    .setResolution(2);
}

/** Trees sit on their own depth layer so avatars can walk behind them. */
export function drawTree(scene: Phaser.Scene, tree: OsmTree | { x: number; y: number; scale?: number; tone?: string }): Phaser.GameObjects.Container {
  const p = isoToScreen(tree.x, tree.y);
  const scale = tree.scale ?? 1;
  const tone =
    "t" in tree
      ? (["green", "deep", "autumn"] as const)[tree.t] ?? "green"
      : (tree.tone ?? "green");
  const container = scene.add.container(p.x, p.y).setDepth(p.y);

  const g = scene.add.graphics();
  g.fillStyle(0x0a0f08, 0.3);
  g.fillEllipse(0, 0, 36 * scale, 13 * scale);

  g.fillStyle(0x4a3323, 1);
  g.fillRect(-3 * scale, -24 * scale, 6 * scale, 24 * scale);
  g.fillStyle(0x3a281c, 1);
  g.fillRect(0, -24 * scale, 3 * scale, 24 * scale);

  const canopy = TREE_TONE[tone] ?? TREE_TONE.green;
  g.fillStyle(canopy, 1);
  g.fillCircle(0, -38 * scale, 18 * scale);
  g.fillCircle(-12 * scale, -30 * scale, 12 * scale);
  g.fillCircle(11 * scale, -29 * scale, 13 * scale);
  // Sun sits high and to the right across the whole map, so canopy highlights
  // and shade follow the buildings.
  g.fillStyle(0xffffff, 0.08);
  g.fillCircle(5 * scale, -44 * scale, 8 * scale);
  g.fillStyle(0x000000, 0.08);
  g.fillCircle(-7 * scale, -26 * scale, 10 * scale);

  container.add(g);
  return container;
}

export function drawAllTrees(scene: Phaser.Scene): void {
  for (const tree of OSM_TREES) drawTree(scene, tree);
}
