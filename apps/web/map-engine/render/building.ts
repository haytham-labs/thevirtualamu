import * as Phaser from "phaser";
import { HALLS_BY_ID } from "@amu/config";
import type { Landmark } from "@amu/config";
import { diamondPoints, footprintExtents, isoToScreen, lerpPoint } from "../iso";
import type { Point } from "../iso";

/** Small stable hash so each building gets its own deterministic roof shade. */
function hashString(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Nudge a colour by a per-channel delta, e.g. warm or cool a roof slab. */
function shade(color: number, delta: number): number {
  const r = Phaser.Math.Clamp(((color >> 16) & 0xff) + delta, 0, 255);
  const g = Phaser.Math.Clamp(((color >> 8) & 0xff) + delta, 0, 255);
  const b = Phaser.Math.Clamp((color & 0xff) + delta, 0, 255);
  return (r << 16) | (g << 8) | b;
}

/** Blend two colours. Used to pull bright roof slabs toward their own walls. */
function mix(a: number, b: number, t: number): number {
  const r = Math.round(((a >> 16) & 0xff) + (((b >> 16) & 0xff) - ((a >> 16) & 0xff)) * t);
  const g = Math.round(((a >> 8) & 0xff) + (((b >> 8) & 0xff) - ((a >> 8) & 0xff)) * t);
  const bl = Math.round((a & 0xff) + ((b & 0xff) - (a & 0xff)) * t);
  return (r << 16) | (g << 8) | bl;
}

export interface BuildingHandles {
  container: Phaser.GameObjects.Container;
  highlight: Phaser.GameObjects.Graphics;
  hit: Phaser.GameObjects.Zone;
  label: Phaser.GameObjects.Text;
  /** World-space point on the roof slab where the name is pinned. */
  labelAnchor: Point;
  screen: Point;
  halfW: number;
  halfH: number;
  landmark: Landmark;
  setHighlight(on: boolean): void;
}

/** A small pond and reed bed for Duck Point (Dharma Point). */
function drawDuckPond(
  g: Phaser.GameObjects.Graphics,
  halfW: number,
  halfH: number,
  accent: number,
) {
  // Grass bank
  g.fillStyle(0x35502c, 1);
  g.fillPoints(diamondPoints(0, 0, halfW * 1.16, halfH * 1.2), true);

  // Water
  const water = diamondPoints(0, 0, halfW * 0.84, halfH * 0.82);
  g.fillStyle(0x2f5a5e, 1);
  g.fillPoints(water, true);
  g.fillStyle(0x3d7274, 0.75);
  g.fillPoints(diamondPoints(-halfW * 0.08, -halfH * 0.04, halfW * 0.55, halfH * 0.5), true);
  g.lineStyle(2, accent, 0.28);
  g.strokePoints(water, true);

  // Ripples
  g.lineStyle(1.4, 0xbcd9d2, 0.35);
  g.beginPath();
  g.arc(-halfW * 0.2, halfH * 0.12, halfW * 0.24, 0.15 * Math.PI, 0.85 * Math.PI);
  g.strokePath();
  g.beginPath();
  g.arc(halfW * 0.22, -halfH * 0.18, halfW * 0.18, 1.15 * Math.PI, 1.85 * Math.PI);
  g.strokePath();

  // Two ducks
  for (const [dx, dy] of [
    [halfW * 0.16, -halfH * 0.1],
    [-halfW * 0.26, halfH * 0.2],
  ]) {
    g.fillStyle(0xf0e2c4, 1);
    g.fillEllipse(dx, dy, 11, 6);
    g.fillCircle(dx + 5, dy - 4, 3);
    g.fillStyle(0xd9b96b, 1);
    g.fillRect(dx + 7, dy - 4, 4, 2);
  }

  // Reeds on the bank
  g.lineStyle(1.6, 0x6f8a4e, 0.9);
  for (let i = 0; i < 7; i += 1) {
    const t = i / 6;
    const x = -halfW * 0.92 + t * halfW * 0.3;
    const y = -halfH * 0.5 + t * halfH * 0.24;
    g.lineBetween(x, y, x - 3, y - 11);
    g.lineBetween(x + 3, y + 2, x + 6, y - 9);
  }
}

/**
 * A flat cinder track and grass infield for the University Athletics Club.
 * Drawn on the ground plane so it reads as a sports ground, not a hall.
 */
function drawAthleticsTrack(
  g: Phaser.GameObjects.Graphics,
  halfW: number,
  halfH: number,
  accent: number,
) {
  // Grass surround
  g.fillStyle(0x35502c, 1);
  g.fillPoints(diamondPoints(0, 0, halfW * 1.08, halfH * 1.12), true);
  g.lineStyle(1.4, 0x8fae72, 0.28);
  g.strokePoints(diamondPoints(0, 0, halfW * 1.08, halfH * 1.12), true);

  // Cinder track ring
  const rx = halfW * 0.9;
  const ry = halfH * 0.9;
  g.lineStyle(13, 0xa85f47, 1);
  g.strokeEllipse(0, 0, rx * 2, ry * 2);
  g.lineStyle(1.2, 0xe9cfb4, 0.55);
  g.strokeEllipse(0, 0, rx * 2 + 7, ry * 2 + 3.5);
  g.strokeEllipse(0, 0, rx * 2 - 7, ry * 2 - 3.5);

  // Grass infield
  g.fillStyle(0x476b37, 1);
  g.fillEllipse(0, 0, rx * 1.52, ry * 1.52);
  g.lineStyle(1.2, 0xe9cfb4, 0.5);
  g.strokeEllipse(0, 0, rx * 1.52, ry * 1.52);

  // Lane markings
  g.lineStyle(0.9, 0xe9cfb4, 0.35);
  for (const t of [0.24, 0.48, 0.72, 0.96]) {
    g.strokeEllipse(0, 0, rx * 2 * t + 3, ry * 2 * t + 1.5);
  }

  // Pavilion and flag on the northern edge
  const px = -halfW * 0.52;
  const py = -halfH * 0.52;
  g.fillStyle(0x5c3029, 1);
  g.fillRect(px - 11, py - 8, 22, 9);
  g.fillStyle(0x7d4a35, 1);
  g.fillRect(px - 11, py - 12, 22, 5);
  g.lineStyle(1.5, 0x3a2a1e, 1);
  g.lineBetween(px + 12, py - 10, px + 12, py - 29);
  g.fillStyle(accent, 1);
  g.fillPoints(
    [
      { x: px + 12, y: py - 29 },
      { x: px + 25, y: py - 25 },
      { x: px + 12, y: py - 21 },
    ],
    true,
  );
}

/**
 * Maulana Azad Library as it actually looks: long pale two-storey wings under a
 * terracotta cornice, a tall entrance block pierced by a Moorish horseshoe arch
 * on red columns, and the multi-storey stack tower with its pierced-screen
 * facade rising behind. Deliberately hand-modelled because the real silhouette
 * is the most recognisable thing on campus.
 */
function drawAzadLibrary(
  g: Phaser.GameObjects.Graphics,
  halfW: number,
  halfH: number,
  H: number,
  wall: number,
  wallDark: number,
  roof: number,
  accent: number,
) {
  const mainH = Math.round(H * 0.42);
  const entryH = H;
  const trim = 0xb06a4a;
  const glass = 0x2f2a24;
  const pane = 0x9fb0ad;

  const L: Point = { x: -halfW, y: 0 };
  const R: Point = { x: halfW, y: 0 };
  const B: Point = { x: 0, y: halfH };

  const faceRect = (
    a: Point,
    b: Point,
    t0: number,
    t1: number,
    heightPx: number,
    bottomOffset = 0,
  ): Point[] => {
    const p0 = lerpPoint(a, b, t0);
    const p1 = lerpPoint(a, b, t1);
    return [
      { x: p0.x, y: p0.y - bottomOffset },
      { x: p1.x, y: p1.y - bottomOffset },
      { x: p1.x, y: p1.y - bottomOffset - heightPx },
      { x: p0.x, y: p0.y - bottomOffset - heightPx },
    ];
  };

  const portal = (
    cx: number,
    baseY: number,
    halfWidth: number,
    spring: number,
    radius: number,
  ): Point[] => {
    const pts: Point[] = [
      { x: cx - halfWidth, y: baseY },
      { x: cx - halfWidth, y: baseY - spring },
    ];
    for (let i = 0; i <= 14; i += 1) {
      const a = Math.PI - (i / 14) * Math.PI;
      pts.push({ x: cx + Math.cos(a) * radius, y: baseY - spring - Math.sin(a) * radius });
    }
    pts.push({ x: cx + halfWidth, y: baseY - spring });
    pts.push({ x: cx + halfWidth, y: baseY });
    return pts;
  };

  // ── Lawn and shadow ──────────────────────────────────────────
  g.fillStyle(0x35502c, 0.95);
  g.fillPoints(diamondPoints(0, halfH * 0.16, halfW * 1.24, halfH * 1.34), true);
  g.lineStyle(1, 0x9cb886, 0.14);
  g.strokePoints(diamondPoints(0, halfH * 0.16, halfW * 1.24, halfH * 1.34), true);

  for (const [grow, alpha] of [
    [0.12, 0.09],
    [0.05, 0.12],
    [0, 0.15],
  ] as const) {
    g.fillStyle(0x070c06, alpha);
    g.fillPoints(
      diamondPoints(
        -halfW * 0.14,
        halfH * 0.38,
        halfW * (1 + grow),
        halfH * (1 + grow),
      ),
      true,
    );
  }

  // ── Stack tower, behind the wings ────────────────────────────
  const sHW = halfW * 0.2;
  const sHH = halfH * 0.3;
  const scx = halfW * 0.04;
  const scy = -mainH - halfH * 0.34;
  const sL: Point = { x: scx - sHW, y: scy };
  const sR: Point = { x: scx + sHW, y: scy };
  const sB: Point = { x: scx, y: scy + sHH };
  const stackH = Math.round(H * 0.6);

  g.fillStyle(shade(wallDark, -14), 1);
  g.fillPoints(
    [sL, sB, { x: sB.x, y: sB.y - stackH }, { x: sL.x, y: sL.y - stackH }],
    true,
  );
  g.fillStyle(shade(wall, -6), 1);
  g.fillPoints(
    [sB, sR, { x: sR.x, y: sR.y - stackH }, { x: sB.x, y: sB.y - stackH }],
    true,
  );

  const stackRoof = [
    { x: scx, y: scy - sHH - stackH },
    { x: sR.x, y: sR.y - stackH },
    { x: scx, y: scy + sHH - stackH },
    { x: sL.x, y: sL.y - stackH },
  ];
  g.fillStyle(shade(roof, -10), 1);
  g.fillPoints(stackRoof, true);
  g.lineStyle(1.2, trim, 0.5);
  g.strokePoints(stackRoof, true);

  // Pierced-screen lattice on the stack tower.
  const latticeRows = 5;
  const latticeGap = (stackH - 26) / (latticeRows - 1);
  g.lineStyle(1, 0xa2977f, 0.45);
  for (let row = 1; row < latticeRows; row += 1) {
    const yOff = 10 + row * latticeGap;
    g.lineBetween(sB.x, sB.y - yOff, sR.x, sR.y - yOff);
  }
  for (let row = 0; row < latticeRows; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const p = lerpPoint(sB, sR, 0.18 + col * 0.3);
      const cy = p.y - 13 - row * latticeGap;
      const tile = [
        { x: p.x, y: cy - 5 },
        { x: p.x + 7, y: cy },
        { x: p.x, y: cy + 5 },
        { x: p.x - 7, y: cy },
      ];
      g.lineStyle(1.6, 0x8f8574, 0.55);
      g.strokePoints(tile, true);
      g.lineStyle(1, 0xffffff, 0.5);
      g.strokePoints(
        [
          { x: p.x, y: cy - 3 },
          { x: p.x + 4.5, y: cy },
          { x: p.x, y: cy + 3 },
          { x: p.x - 4.5, y: cy },
        ],
        true,
      );
    }
  }

  // Antenna and beacon on the stack roof.
  const antennaX = scx;
  const antennaY = scy - sHH - stackH;
  g.lineStyle(2, 0x6a6357, 1);
  g.lineBetween(antennaX, antennaY, antennaX, antennaY - 34);
  g.fillStyle(0xc0503c, 1);
  g.fillCircle(antennaX, antennaY - 35, 3);

  // ── Long library wings ───────────────────────────────────────
  g.fillStyle(wallDark, 1);
  g.fillPoints([L, B, { x: B.x, y: B.y - mainH }, { x: L.x, y: L.y - mainH }], true);
  g.fillStyle(wall, 1);
  g.fillPoints([B, R, { x: R.x, y: R.y - mainH }, { x: B.x, y: B.y - mainH }], true);
  g.lineStyle(1.4, 0x2f1712, 0.2);
  g.strokePoints([L, B, { x: B.x, y: B.y - mainH }, { x: L.x, y: L.y - mainH }], true);
  g.strokePoints([B, R, { x: R.x, y: R.y - mainH }, { x: B.x, y: B.y - mainH }], true);

  // Terracotta cornice along both wings.
  g.fillStyle(trim, 0.95);
  g.fillPoints(faceRect(L, B, 0, 1, 5, mainH - 5), true);
  g.fillPoints(faceRect(B, R, 0, 1, 5, mainH - 5), true);

  const roofShape = [
    { x: 0, y: -halfH - mainH },
    { x: halfW, y: -mainH },
    { x: 0, y: halfH - mainH },
    { x: -halfW, y: -mainH },
  ];
  g.fillStyle(roof, 1);
  g.fillPoints(roofShape, true);
  g.lineStyle(1.4, 0xffffff, 0.24);
  g.strokePoints(roofShape, true);

  g.fillStyle(trim, 0.18);
  g.fillPoints(diamondPoints(0, -mainH, halfW * 0.97, halfH * 0.97), true);
  g.lineStyle(1.2, trim, 0.75);
  g.strokePoints(diamondPoints(0, -mainH, halfW * 0.97, halfH * 0.97), true);

  // Two storeys of rectangular windows.
  for (const [sill, heightPx] of [
    [Math.round(mainH * 0.14), 20],
    [Math.round(mainH * 0.58), 20],
  ] as const) {
    for (let i = 0; i < 6; i += 1) {
      const t = 0.03 + i * (0.94 / 6);
      g.fillStyle(0xa4977f, 0.9);
      g.fillPoints(faceRect(B, R, t, t + 0.075, heightPx, sill), true);
      g.fillStyle(glass, 0.52);
      g.fillPoints(faceRect(B, R, t + 0.007, t + 0.069, heightPx - 4, sill + 2), true);
      g.fillStyle(pane, 0.3);
      g.fillPoints(faceRect(B, R, t + 0.011, t + 0.036, heightPx - 7, sill + 3), true);
    }
    for (let i = 0; i < 5; i += 1) {
      const t = 0.05 + i * (0.9 / 5);
      g.fillStyle(0xa4977f, 0.85);
      g.fillPoints(faceRect(B, L, t, t + 0.09, heightPx, sill), true);
      g.fillStyle(glass, 0.48);
      g.fillPoints(faceRect(B, L, t + 0.008, t + 0.083, heightPx - 4, sill + 2), true);
    }
  }

  // ── Entrance block with the grand horseshoe arch ─────────────
  const eP = lerpPoint(B, R, 0.46);
  const eHW = halfW * 0.44;
  const eHH = halfH * 0.44;
  const ecx = eP.x + 9;
  const ecy = eP.y + 8;
  const eL: Point = { x: ecx - eHW, y: ecy };
  const eR: Point = { x: ecx + eHW, y: ecy };
  const eB: Point = { x: ecx, y: ecy + eHH };

  // Steps up to the door.
  for (let step = 0; step < 3; step += 1) {
    g.fillStyle(step % 2 === 0 ? 0xd6cbb8 : 0xc4b8a3, 1);
    g.fillPoints(
      diamondPoints(eB.x, eB.y + 7 + step * 5, eHW * (0.72 - step * 0.16), eHH * (0.34 - step * 0.07)),
      true,
    );
  }

  g.fillStyle(wallDark, 1);
  g.fillPoints([eL, eB, { x: eB.x, y: eB.y - entryH }, { x: eL.x, y: eL.y - entryH }], true);
  g.fillStyle(wall, 1);
  g.fillPoints([eB, eR, { x: eR.x, y: eR.y - entryH }, { x: eB.x, y: eB.y - entryH }], true);
  g.lineStyle(1.4, 0x2f1712, 0.22);
  g.strokePoints([eL, eB, { x: eB.x, y: eB.y - entryH }, { x: eL.x, y: eL.y - entryH }], true);
  g.strokePoints([eB, eR, { x: eR.x, y: eR.y - entryH }, { x: eB.x, y: eB.y - entryH }], true);

  // Cream pilasters framing the front face.
  g.fillStyle(shade(wall, 14), 1);
  g.fillPoints(faceRect(eB, eR, 0, 0.06, entryH), true);
  g.fillPoints(faceRect(eB, eR, 0.94, 1, entryH), true);

  const ap = lerpPoint(eB, eR, 0.5);
  const archHalf = 20;
  const spring = entryH * 0.46;
  const baseY = ap.y - 3;

  // Recessed portal.
  g.fillStyle(0x241a14, 1);
  g.fillPoints(portal(ap.x, baseY, archHalf, spring, archHalf * 1.1), true);

  // Cusped cream surround, then the terracotta outer order.
  g.lineStyle(4, 0xefe3cd, 1);
  g.strokePoints(portal(ap.x, baseY, archHalf + 3, spring + 3, archHalf * 1.1 + 3), true);
  g.lineStyle(1.6, accent, 0.95);
  g.strokePoints(portal(ap.x, baseY, archHalf + 6, spring + 5, archHalf * 1.1 + 6), true);

  // Red marble columns on either side of the opening.
  g.fillStyle(accent, 1);
  g.fillRect(ap.x - archHalf + 1, baseY - spring * 0.92, 4, spring * 0.92);
  g.fillRect(ap.x + archHalf - 5, baseY - spring * 0.92, 4, spring * 0.92);
  g.fillStyle(0xe6d6bb, 1);
  g.fillRect(ap.x - archHalf + 1, baseY - spring * 0.96, 4, 3);
  g.fillRect(ap.x + archHalf - 5, baseY - spring * 0.96, 4, 3);

  // Balcony and inner door.
  g.lineStyle(1.6, 0xe6d6bb, 0.85);
  g.lineBetween(ap.x - archHalf + 4, baseY - spring * 0.46, ap.x + archHalf - 4, baseY - spring * 0.46);
  g.lineBetween(ap.x - archHalf + 4, baseY - spring * 0.46, ap.x - archHalf + 4, baseY - spring * 0.24);
  g.lineBetween(ap.x + archHalf - 4, baseY - spring * 0.46, ap.x + archHalf - 4, baseY - spring * 0.24);
  g.fillStyle(0x171310, 0.9);
  g.fillRect(ap.x - 6, baseY - spring * 0.3, 12, spring * 0.3);

  // Entrance roof: flat slab with a scalloped crest.
  const eRoof = [
    { x: ecx, y: ecy - eHH - entryH },
    { x: eR.x, y: eR.y - entryH },
    { x: ecx, y: ecy + eHH - entryH },
    { x: eL.x, y: eL.y - entryH },
  ];
  g.fillStyle(shade(roof, 6), 1);
  g.fillPoints(eRoof, true);
  g.fillStyle(trim, 1);
  g.fillPoints(
    [
      { x: ecx, y: ecy - eHH - entryH },
      { x: eR.x, y: eR.y - entryH },
      { x: eR.x, y: eR.y - entryH + 5 },
      { x: ecx, y: ecy + eHH - entryH + 5 },
    ],
    true,
  );
  g.fillPoints(
    [
      { x: ecx, y: ecy + eHH - entryH },
      { x: eL.x, y: eL.y - entryH },
      { x: eL.x, y: eL.y - entryH + 5 },
      { x: ecx, y: ecy + eHH - entryH + 5 },
    ],
    true,
  );
  g.lineStyle(1.6, trim, 0.9);
  g.strokePoints(eRoof, true);

  // Cusped merlons along the two front parapets.
  g.fillStyle(0xe6d6bb, 0.9);
  for (let i = 1; i <= 5; i += 1) {
    const p = lerpPoint(
      { x: ecx, y: ecy + eHH - entryH },
      { x: eR.x, y: eR.y - entryH },
      i / 6,
    );
    g.fillCircle(p.x, p.y - 2, 2.6);
  }
  for (let i = 1; i <= 5; i += 1) {
    const p = lerpPoint(
      { x: ecx, y: ecy + eHH - entryH },
      { x: eL.x, y: eL.y - entryH },
      i / 6,
    );
    g.fillCircle(p.x, p.y - 2, 2.6);
  }

  // Flag pole, as on the real roof.
  g.lineStyle(1.6, 0x8c8478, 1);
  g.lineBetween(ecx, ecy - eHH - entryH, ecx, ecy - eHH - entryH - 26);
  g.fillStyle(accent, 1);
  g.fillPoints(
    [
      { x: ecx, y: ecy - eHH - entryH - 26 },
      { x: ecx + 12, y: ecy - eHH - entryH - 22 },
      { x: ecx, y: ecy - eHH - entryH - 18 },
    ],
    true,
  );
}

/**
 * Kennedy Auditorium: the red-brick auditorium beside CEC. Its façade is a run
 * of four tall rounded bays with pale stone margins, a flat concrete entrance
 * canopy carried on slender columns, and a dark flat roof.
 */
function drawKennedyAuditorium(
  g: Phaser.GameObjects.Graphics,
  halfW: number,
  halfH: number,
  H: number,
  wall: number,
  wallDark: number,
  roof: number,
  accent: number,
) {
  const L: Point = { x: -halfW, y: 0 };
  const R: Point = { x: halfW, y: 0 };
  const B: Point = { x: 0, y: halfH };
  const baseH = Math.round(H * 0.9);
  const lobeRise = Math.round(H * 0.16);

  const faceRect = (
    a: Point,
    b: Point,
    t0: number,
    t1: number,
    heightPx: number,
    bottomOffset = 0,
  ): Point[] => {
    const p0 = lerpPoint(a, b, t0);
    const p1 = lerpPoint(a, b, t1);
    return [
      { x: p0.x, y: p0.y - bottomOffset },
      { x: p1.x, y: p1.y - bottomOffset },
      { x: p1.x, y: p1.y - bottomOffset - heightPx },
      { x: p0.x, y: p0.y - bottomOffset - heightPx },
    ];
  };

  // Ground shadow and main brick mass.
  for (const [grow, alpha] of [
    [0.12, 0.09],
    [0.05, 0.12],
    [0, 0.15],
  ] as const) {
    g.fillStyle(0x070c06, alpha);
    g.fillPoints(
      diamondPoints(
        -halfW * 0.14,
        halfH * 0.38,
        halfW * (1 + grow),
        halfH * (1 + grow),
      ),
      true,
    );
  }

  g.fillStyle(wallDark, 1);
  g.fillPoints([L, B, { x: B.x, y: B.y - baseH }, { x: L.x, y: L.y - baseH }], true);
  g.fillStyle(wall, 1);
  g.fillPoints([B, R, { x: R.x, y: R.y - baseH }, { x: B.x, y: B.y - baseH }], true);
  g.lineStyle(1.4, 0x2f1712, 0.25);
  g.strokePoints([L, B, { x: B.x, y: B.y - baseH }, { x: L.x, y: L.y - baseH }], true);
  g.strokePoints([B, R, { x: R.x, y: R.y - baseH }, { x: B.x, y: B.y - baseH }], true);

  const roofShape = [
    { x: 0, y: -halfH - baseH },
    { x: halfW, y: -baseH },
    { x: 0, y: halfH - baseH },
    { x: -halfW, y: -baseH },
  ];
  g.fillStyle(roof, 1);
  g.fillPoints(roofShape, true);
  g.lineStyle(1.2, 0xffffff, 0.12);
  g.strokePoints(roofShape, true);

  // Side elevation: plain brick with ventilation slits.
  for (let i = 0; i < 3; i += 1) {
    const t = 0.16 + i * 0.26;
    g.fillStyle(0x2a1d18, 0.45);
    g.fillPoints(faceRect(B, L, t, t + 0.1, 14, baseH * 0.28), true);
    g.fillStyle(0x2a1d18, 0.35);
    g.fillPoints(faceRect(B, L, t, t + 0.1, 10, baseH * 0.62), true);
  }

  // Four tall rounded bays, each with an arched window and a round vent.
  const bayCount = 4;
  for (let i = 0; i < bayCount; i += 1) {
    const t0 = 0.035 + i * 0.24;
    const t1 = t0 + 0.195;
    const p0 = lerpPoint(B, R, t0);
    const p1 = lerpPoint(B, R, t1);
    const cx = (p0.x + p1.x) / 2;
    const baseY = (p0.y + p1.y) / 2;
    const radius = Math.max(5, (p1.x - p0.x) / 2 - 1);
    const topY = baseY - baseH - lobeRise;

    g.fillStyle(shade(wall, -4), 1);
    g.fillRect(cx - radius, topY + radius, radius * 2, baseY - (topY + radius));
    g.fillCircle(cx, topY + radius, radius);

    g.lineStyle(3, accent, 0.72);
    g.beginPath();
    g.arc(cx, topY + radius, radius, Math.PI, Math.PI * 2);
    g.strokePath();
    g.lineBetween(cx - radius, topY + radius, cx - radius, baseY);
    g.lineBetween(cx + radius, topY + radius, cx + radius, baseY);
    g.lineStyle(1, 0x2f1712, 0.35);
    g.beginPath();
    g.arc(cx, topY + radius, radius - 3, Math.PI, Math.PI * 2);
    g.strokePath();

    const winY = baseY - baseH * 0.3;
    g.lineStyle(2, accent, 0.55);
    g.beginPath();
    g.arc(cx, winY - 18, 7, Math.PI, Math.PI * 2);
    g.strokePath();
    g.lineBetween(cx - 7, winY - 18, cx - 7, winY);
    g.lineBetween(cx + 7, winY - 18, cx + 7, winY);
    g.fillStyle(0x241a24, 0.95);
    g.fillRect(cx - 6, winY - 18, 12, 18);
    g.fillCircle(cx, winY - 18, 6);
    g.fillStyle(0x9b74b4, 0.5);
    g.fillRect(cx - 4, winY - 16, 8, 15);

    g.fillStyle(0x241a16, 0.55);
    g.fillCircle(cx, baseY - baseH * 0.84, 3);
    g.lineStyle(1.4, accent, 0.45);
    g.strokeCircle(cx, baseY - baseH * 0.84, 3.6);
  }

  // Entrance doors under the canopy.
  const d0 = lerpPoint(B, R, 0.4);
  const d1 = lerpPoint(B, R, 0.6);
  g.fillStyle(0x120e0b, 0.9);
  g.fillPoints([
    { x: d0.x, y: d0.y },
    { x: d1.x, y: d1.y },
    { x: d1.x, y: d1.y - 26 },
    { x: d0.x, y: d0.y - 26 },
  ], true);
  g.fillStyle(0x9fb0ad, 0.28);
  g.fillRect((d0.x + d1.x) / 2 - 8, (d0.y + d1.y) / 2 - 22, 16, 20);

  // Flat concrete canopy projecting over the forecourt.
  const c0 = lerpPoint(B, R, 0.02);
  const c1 = lerpPoint(B, R, 0.98);
  const drop = Math.round(H * 0.26);
  const canopy = [
    { x: c0.x, y: c0.y - drop },
    { x: c1.x, y: c1.y - drop },
    { x: c1.x + 13, y: c1.y - drop + 7 },
    { x: c0.x + 13, y: c0.y - drop + 7 },
  ];
  g.fillStyle(shade(roof, 22), 1);
  g.fillPoints(canopy, true);
  g.lineStyle(1, accent, 0.4);
  g.strokePoints(canopy, true);
  g.fillStyle(0x171310, 0.5);
  g.fillPoints(
    [
      { x: c0.x + 13, y: c0.y - drop + 7 },
      { x: c1.x + 13, y: c1.y - drop + 7 },
      { x: c1.x + 13, y: c1.y - drop + 12 },
      { x: c0.x + 13, y: c0.y - drop + 12 },
    ],
    true,
  );

  for (const t of [0.1, 0.36, 0.64, 0.9]) {
    const p = lerpPoint(B, R, t);
    g.fillStyle(0x51443a, 1);
    g.fillRect(p.x + 10, p.y - drop + 8, 3, drop - 10);
  }

  // Steps.
  for (let step = 0; step < 2; step += 1) {
    g.fillStyle(step === 0 ? 0xcabfa9 : 0xb7ab95, 1);
    g.fillPoints(
      diamondPoints(
        B.x + 6,
        B.y + 8 + step * 5,
        halfW * (0.62 - step * 0.14),
        halfH * (0.24 - step * 0.06),
      ),
      true,
    );
  }
}

/**
 * Procedurally draws one landmark as an extruded isometric block.

 *
 * Everything is derived from `landmark.style`, so a new building in
 * `@amu/config` appears here with zero engine changes. No textures, no sprite
 * sheets — which keeps the first load instant and the repo asset-free.
 */
export function drawBuilding(
  scene: Phaser.Scene,
  landmark: Landmark,
  index: number,
): BuildingHandles {
  const { halfW, halfH } = footprintExtents(landmark.footprint.w, landmark.footprint.h);
  const H = landmark.style.height;
  const { wall, wallDark, roof, accent } = landmark.style;
  const screen = isoToScreen(landmark.position.x, landmark.position.y);

  const container = scene.add.container(screen.x, screen.y);
  const g = scene.add.graphics();

  const L: Point = { x: -halfW, y: 0 };
  const R: Point = { x: halfW, y: 0 };
  const B: Point = { x: 0, y: halfH };
  // Warm, slightly varied roof tones keep the real campus from reading as a
  // field of identical cream slabs.
  const seed = hashString(landmark.id);
  const roofShift = (seed % 17) - 9;
  // Roofs read as pale lids when they stay at full brightness against brick.
  // Pulling them a third of the way toward the wall keeps the mass unified.
  const roofColor = mix(shade(roof, roofShift), wall, 0.32);
  const roofEdge = shade(roofColor, -30);

  const faceRect = (
    a: Point,
    b: Point,
    t0: number,
    t1: number,
    heightPx: number,
    bottomOffset = 0,
  ): Point[] => {
    const p0 = lerpPoint(a, b, t0);
    const p1 = lerpPoint(a, b, t1);
    return [
      { x: p0.x, y: p0.y - bottomOffset },
      { x: p1.x, y: p1.y - bottomOffset },
      { x: p1.x, y: p1.y - bottomOffset - heightPx },
      { x: p0.x, y: p0.y - bottomOffset - heightPx },
    ];
  };

  const arch = (
    a: Point,
    b: Point,
    t0: number,
    t1: number,
    heightPx: number,
    color: number,
    alpha: number,
  ) => {
    const p0 = lerpPoint(a, b, t0);
    const p1 = lerpPoint(a, b, t1);
    g.fillStyle(color, alpha);
    g.fillPoints(faceRect(a, b, t0, t1, heightPx), true);
    g.fillCircle((p0.x + p1.x) / 2, (p0.y + p1.y) / 2 - heightPx, Math.abs(p1.x - p0.x) / 2);
  };

  if (landmark.style.track) {
    drawAthleticsTrack(g, halfW, halfH, accent);
  } else if (landmark.style.pond) {
    drawDuckPond(g, halfW, halfH, accent);
  } else if (landmark.style.signature === "azad-library") {
    drawAzadLibrary(g, halfW, halfH, H, wall, wallDark, roofColor, accent);
  } else if (landmark.style.signature === "kennedy-auditorium") {
    drawKennedyAuditorium(g, halfW, halfH, H, wall, wallDark, roofColor, accent);
  } else {
  // ── Lawn pad ────────────────────────────────────────────────
  if (landmark.style.lawn) {
    g.fillStyle(0x35502c, 0.95);
    g.fillPoints(diamondPoints(0, halfH * 0.16, halfW * 1.2, halfH * 1.26), true);
    g.lineStyle(1, 0x9cb886, 0.14);
    g.strokePoints(diamondPoints(0, halfH * 0.16, halfW * 1.2, halfH * 1.26), true);
  }

  // ── Ground shadow ───────────────────────────────────────────
  // One light direction for the whole map: sun high and to the right, so the
  // right face is lit and every shadow falls down-left. A three-pass shadow
  // gives a penumbra instead of a hard cardboard cut-out.
  const shadowOffX = -halfW * 0.16;
  const shadowOffY = halfH * 0.2;
  for (const [grow, alpha] of [
    [0.14, 0.1],
    [0.07, 0.13],
    [0, 0.16],
  ] as const) {
    g.fillStyle(0x070c06, alpha);
    g.fillPoints(
      diamondPoints(
        halfW * 0.02 + shadowOffX,
        halfH * 0.04 + shadowOffY,
        halfW * (1 + grow),
        halfH * (1 + grow),
      ),
      true,
    );
  }

  // ── Extruded walls ──────────────────────────────────────────
  const leftFace = [L, B, { x: B.x, y: B.y - H }, { x: L.x, y: L.y - H }];
  const rightFace = [B, R, { x: R.x, y: R.y - H }, { x: B.x, y: B.y - H }];

  g.fillStyle(wallDark, 1);
  g.fillPoints(leftFace, true);
  g.fillStyle(wall, 1);
  g.fillPoints(rightFace, true);

  g.lineStyle(1.5, 0x2f1712, 0.35);
  g.strokePoints(leftFace, true);
  g.strokePoints(rightFace, true);

  // Vertical corner where the two lit faces meet — without it the box reads as
  // a flat sticker.
  g.lineStyle(2, 0xf5e7d8, 0.14);
  g.lineBetween(B.x, B.y, B.x, B.y - H);

  // Plinth: a dark band at the base grounds the building on the lawn.
  g.fillStyle(0x14100c, 0.28);
  g.fillPoints(faceRect(L, B, 0, 1, 7), true);
  g.fillPoints(faceRect(B, R, 0, 1, 7), true);

  // Cornice: a pale coping strip under the roof edge, then its cast shadow.
  g.fillStyle(shade(wall, 16), 0.7);
  g.fillPoints(faceRect(L, B, 0, 1, 4, H - 4), true);
  g.fillPoints(faceRect(B, R, 0, 1, 4, H - 4), true);
  g.fillStyle(0x14100c, 0.18);
  g.fillPoints(faceRect(L, B, 0, 1, 3, H - 8), true);
  g.fillPoints(faceRect(B, R, 0, 1, 3, H - 8), true);

  // Roof slab
  const roofShape = [
    { x: 0, y: -halfH - H },
    { x: halfW, y: -H },
    { x: 0, y: halfH - H },
    { x: -halfW, y: -H },
  ];
  g.fillStyle(roofColor, 1);
  g.fillPoints(roofShape, true);
  g.lineStyle(1.5, 0xf5e7d8, 0.22);
  g.strokePoints(roofShape, true);

  // Inner face of the parapet along the two front edges. This is what makes a
  // flat roof diamond read as a roof rather than as a lid.
  g.fillStyle(0x14100c, 0.14);
  g.fillPoints(
    [
      { x: -halfW, y: -H },
      { x: 0, y: halfH - H },
      { x: 0, y: halfH - H - 6 },
      { x: -halfW, y: -H - 6 },
    ],
    true,
  );
  g.fillPoints(
    [
      { x: 0, y: halfH - H },
      { x: halfW, y: -H },
      { x: halfW, y: -H - 6 },
      { x: 0, y: halfH - H - 6 },
    ],
    true,
  );

  // Parapet band — a thin accent line just under the cornice.
  g.fillStyle(accent, 0.55);
  g.fillPoints(faceRect(L, B, 0, 1, 3, H - 13), true);
  g.fillPoints(faceRect(B, R, 0, 1, 3, H - 13), true);

  // ── Roof detail ─────────────────────────────────────────────
  // Coping inset, tile seams, a stairwell and the odd water tank stop the big
  // roof diamonds from reading as blank geometry at overview zoom.
  const roofCentre = -H;
  g.lineStyle(1.2, roofEdge, 0.42);
  g.strokePoints(diamondPoints(0, roofCentre, halfW * 0.86, halfH * 0.86), true);

  g.lineStyle(1, roofEdge, 0.16);
  for (let i = 1; i <= 2; i += 1) {
    const t = i / 3;
    const a = lerpPoint({ x: -halfW, y: roofCentre }, { x: 0, y: roofCentre + halfH }, t);
    const b = lerpPoint({ x: 0, y: roofCentre - halfH }, { x: halfW, y: roofCentre }, t);
    g.lineBetween(a.x, a.y, b.x, b.y);
    const c = lerpPoint({ x: -halfW, y: roofCentre }, { x: 0, y: roofCentre - halfH }, t);
    const d = lerpPoint({ x: 0, y: roofCentre + halfH }, { x: halfW, y: roofCentre }, t);
    g.lineBetween(c.x, c.y, d.x, d.y);
  }

  if (landmark.footprint.w + landmark.footprint.h >= 4) {
    const bw = halfW * 0.24;
    const bh = halfH * 0.24;
    const bH = Math.max(10, Math.min(20, H * 0.12));
    const ox = (seed % 2 === 0 ? -1 : 1) * halfW * 0.18;
    const oy = ((seed >> 2) % 2 === 0 ? -1 : 1) * halfH * 0.12;
    g.fillStyle(shade(wallDark, -10), 1);
    g.fillPoints(
      [
        { x: ox - bw, y: roofCentre + oy },
        { x: ox, y: roofCentre + oy + bh },
        { x: ox, y: roofCentre + oy + bh - bH },
        { x: ox - bw, y: roofCentre + oy - bH },
      ],
      true,
    );
    g.fillStyle(wall, 1);
    g.fillPoints(
      [
        { x: ox, y: roofCentre + oy + bh },
        { x: ox + bw, y: roofCentre + oy },
        { x: ox + bw, y: roofCentre + oy - bH },
        { x: ox, y: roofCentre + oy + bh - bH },
      ],
      true,
    );
    const cap = diamondPoints(ox, roofCentre + oy - bH, bw, bh);
    g.fillStyle(roofColor, 1);
    g.fillPoints(cap, true);
    g.lineStyle(1, roofEdge, 0.5);
    g.strokePoints(cap, true);
  }

  if (seed % 3 === 0) {
    const tx = halfW * 0.44;
    const ty = roofCentre - halfH * 0.1;
    g.fillStyle(0x1b1813, 0.5);
    g.fillEllipse(tx, ty + 1, 16, 7);
    g.fillStyle(0x8d8677, 1);
    g.fillRect(tx - 5, ty - 11, 10, 12);
    g.fillStyle(0x6f685b, 1);
    g.fillRect(tx, ty - 11, 5, 12);
    g.fillStyle(0xb9b1a0, 1);
    g.fillEllipse(tx, ty - 11, 10, 5);
  }

  // ── Facade details ──────────────────────────────────────────
  arch(B, R, 0.45, 0.55, 38, 0x2c1a13, 0.92);
  arch(B, R, 0.47, 0.53, 30, accent, 0.25);

  // Storeys. A single row of windows at the base leaves the wall blank and
  // makes the box read as a solid slab; two rows give it a scale.
  const storeys = H >= 96 ? [0.16, 0.52] : [0.2];
  const windowCount = landmark.footprint.w >= 5 ? 4 : 2;
  const leftWindows = landmark.footprint.h >= 3 ? 3 : 2;
  for (const storey of storeys) {
    const sill = Math.round(H * storey);
    for (let i = 0; i < windowCount; i += 1) {
      const t = 0.14 + i * (0.7 / windowCount);
      g.fillStyle(0x241511, 0.72);
      g.fillPoints(faceRect(B, R, t, t + 0.075, 22, sill), true);
      g.fillStyle(0xf0dcae, 0.4);
      g.fillPoints(faceRect(B, R, t + 0.012, t + 0.063, 17, sill + 2), true);
    }

    for (let i = 0; i < leftWindows; i += 1) {
      const t = 0.16 + i * (0.64 / leftWindows);
      g.fillStyle(0x1d120e, 0.6);
      g.fillPoints(faceRect(B, L, t, t + 0.085, 20, sill), true);
      g.fillStyle(0xf0dcae, 0.26);
      g.fillPoints(faceRect(B, L, t + 0.014, t + 0.071, 15, sill + 2), true);
    }
  }

  if (landmark.style.arches) {
    arch(B, L, 0.42, 0.52, 26, 0x2c1a13, 0.5);
    arch(B, L, 0.06, 0.14, 24, 0x2c1a13, 0.35);
  }

  // ── Dome ────────────────────────────────────────────────────
  // Drum, hemisphere, finial. Drawn as a stack so it reads as architecture
  // rather than an egg resting on the roof.
  if (landmark.style.dome) {
    const r = Math.min(halfW, halfH) * 0.42;
    const roofY = -H;
    const drumH = Math.max(9, r * 0.52);
    const drumTop = roofY - drumH;
    const domeCy = drumTop - r * 0.62;

    // Hemisphere, then the drum drawn over its lower half.
    g.fillStyle(0xf3e6d2, 1);
    g.fillEllipse(0, domeCy, r * 2, r * 1.62);
    g.fillStyle(0x000000, 0.07);
    g.fillEllipse(r * 0.34, domeCy + r * 0.06, r * 0.95, r * 0.8);
    g.fillStyle(0xffffff, 0.16);
    g.fillEllipse(-r * 0.3, domeCy - r * 0.24, r * 0.62, r * 0.4);

    // Drum with its own light and shade.
    g.fillStyle(wall, 1);
    g.fillRect(-r * 0.78, drumTop, r * 1.56, drumH + 2);
    g.fillStyle(wallDark, 1);
    g.fillRect(0, drumTop, r * 0.78, drumH + 2);
    g.fillStyle(accent, 0.4);
    g.fillRect(-r * 0.84, drumTop - 1, r * 1.68, 3);

    // Finial.
    const tip = domeCy - r * 1.05;
    g.lineStyle(2.5, accent, 1);
    g.lineBetween(0, tip, 0, tip - r * 0.55);
    g.fillStyle(accent, 1);
    g.fillCircle(0, tip - r * 0.62, 3.6);
  }

  // ── Minaret ─────────────────────────────────────────────────
  if (landmark.style.minaret) {
    const mx = -halfW * 0.86;
    const baseY = -H + halfH * 0.18;
    const topY = baseY - H * 0.78;
    const mw = 14;

    // Plinth, shaft, balcony, cap, finial.
    g.fillStyle(wallDark, 1);
    g.fillRect(mx - mw * 0.78, baseY - 9, mw * 1.56, 9);
    g.fillStyle(wall, 1);
    g.fillRect(mx - mw / 2, topY, mw, baseY - topY);
    g.fillStyle(wallDark, 1);
    g.fillRect(mx, topY, mw / 2, baseY - topY);
    g.fillStyle(0xf3e6d2, 0.5);
    g.fillRect(mx - mw / 2, topY, 2, baseY - topY);

    g.fillStyle(accent, 0.85);
    g.fillRect(mx - mw * 0.86, topY + 5, mw * 1.72, 3);
    g.fillStyle(0x14100c, 0.25);
    g.fillRect(mx - mw * 0.86, topY + 8, mw * 1.72, 2);

    g.fillStyle(0xf3e6d2, 1);
    g.fillEllipse(mx, topY - 1, mw * 1.5, mw * 1.05);
    g.fillStyle(accent, 1);
    g.lineBetween(mx, topY - mw * 0.6, mx, topY - mw * 1.15);
    g.fillCircle(mx, topY - mw * 1.22, 3);
  }

  // ── Gate tower ──────────────────────────────────────────────
  if (landmark.style.tower) {
    const towerW = halfW * 0.44;
    const towerH = H * 0.55;
    const towerTop = -H - halfH - towerH * 0.55;
    g.fillStyle(wall, 1);
    g.fillRect(-towerW / 2, towerTop, towerW, towerH + halfH * 0.5);
    g.fillStyle(wallDark, 1);
    g.fillRect(0, towerTop, towerW / 2, towerH + halfH * 0.5);
    g.fillStyle(accent, 0.7);
    g.fillRect(-towerW / 2, towerTop, towerW, 5);
    arch(
      { x: -towerW / 2, y: towerTop + towerH + halfH * 0.5 },
      { x: towerW / 2, y: towerTop + towerH + halfH * 0.5 },
      0.34,
      0.66,
      30,
      0x2c1a13,
      0.85,
    );
    g.fillStyle(0xf3e6d2, 1);
    g.fillEllipse(0, towerTop, towerW * 0.95, towerW * 0.5);
    g.lineStyle(2.5, accent, 1);
    g.lineBetween(0, towerTop - towerW * 0.25, 0, towerTop - towerW * 0.85);
  }

  // ── Hall pennant ────────────────────────────────────────────
  const hall = landmark.focusHallId ? HALLS_BY_ID[landmark.focusHallId] : undefined;
  if (hall) {
    const px = halfW * 0.55;
    const py = -H - halfH * 0.62;
    g.lineStyle(2, 0x3a2a1e, 1);
    g.lineBetween(px, py, px, py - 34);
    g.fillStyle(Phaser.Display.Color.HexStringToColor(hall.color).color, 1);
    g.fillPoints(
      [
        { x: px, y: py - 34 },
        { x: px + 20, y: py - 27 },
        { x: px, y: py - 20 },
      ],
      true,
    );
  }

  }

  container.add(g);

  // ── Hover highlight ─────────────────────────────────────────
  const highlight = scene.add.graphics();
  highlight.lineStyle(3, 0xffd98a, 0.95);
  highlight.fillStyle(0xffd98a, 0.1);
  const outline = diamondPoints(0, halfH * 0.1, halfW * 1.04, halfH * 1.06);
  highlight.fillPoints(outline, true);
  highlight.strokePoints(outline, true);
  highlight.setAlpha(0);
  container.add(highlight);

  // ── Label ───────────────────────────────────────────────────
  // Pin the name to the roof slab so it reads as part of the building rather
  // than as a caption floating on the road in front of it. Labels still live
  // on a dedicated top layer so a nearer building never clips a name.
  const labelAnchor = { x: screen.x, y: screen.y - H };
  const label = scene.add
    .text(labelAnchor.x, labelAnchor.y, landmark.shortLabel.toUpperCase(), {
      fontFamily:
        'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      fontSize: landmark.parentId ? "8.5px" : "9.5px",
      fontStyle: "600",
      color: landmark.parentId ? "#e2d3bd" : "#f7ecdd",
      backgroundColor: "rgba(22,17,14,0.66)",
      padding: { x: 5, y: 2 },
    })
    .setOrigin(0.5, 0.5)
    // Resolution stays 1: with a 2x texture Phaser draws the label wider than
    // its reported `width`, so the de-clutter maths and the visible pill drift
    // apart. The canvas is 1x anyway, so nothing is lost.
    .setResolution(1)
    .setAlpha(landmark.parentId ? 0.8 : 1)
    .setDepth(90_000 + screen.y);

  // ── Hit area ────────────────────────────────────────────────
  const hitW = Math.max(56, halfW * 1.45);
  const hitH = Math.max(64, H + halfH * 1.5);
  const hit = scene.add
    .zone(0, -hitH / 2 + halfH * 0.5, hitW, hitH)
    .setInteractive({ useHandCursor: true });
  container.add(hit);

  container.setDepth(screen.y + index * 0.1);

  const setHighlight = (on: boolean) => {
    highlight.setAlpha(on ? 1 : 0);
    label.setColor(on ? "#ffe6b0" : landmark.parentId ? "#e2d3bd" : "#f7ecdd");
  };

  return { container, highlight, hit, label, labelAnchor, screen, halfW, halfH, landmark, setHighlight };
}
