/**
 * Avatar art.
 *
 * One hand-drawn SVG, generated from an `AvatarConfig`, is used in two places:
 *  - the React customiser (`components/onboarding/AvatarSprite.tsx` inlines it)
 *  - the Phaser campus map (`map-engine/actors/avatar.ts` rasterises it)
 *
 * Keeping the art in one string means the avatar you design is exactly the
 * avatar that walks the map — no second, drifting Graphics implementation.
 *
 * Art direction: flat vector illustration with memoji proportions — a big,
 * round head, large friendly eyes and soft shading, sitting on an AMU wardrobe
 * (stand-collar sherwani, churidar, stole, department pin). Nothing is pasted
 * in: every head style, hair shape, cap and frame is drawn from the config, so
 * it scales from 28 px in the HUD to 350 px on the Alig card. Light comes from
 * the upper left, like the campus render.
 */

import type { AvatarConfig, AvatarFace, FaceId, PinStyle } from "@amu/config";
import { DEFAULT_FACE, getFace, normalizeCap } from "@amu/config";

const WIDTH = 120;
const HEIGHT = 160;

type Rgb = { r: number; g: number; b: number };

function parseHex(hex: string): Rgb {
  let value = hex.replace("#", "").trim();
  if (value.length === 3) {
    value = value
      .split("")
      .map((part) => part + part)
      .join("");
  }
  const int = Number.parseInt(value.slice(0, 6), 16);
  if (!Number.isFinite(int)) return { r: 128, g: 128, b: 128 };
  return { r: (int >> 16) & 0xff, g: (int >> 8) & 0xff, b: int & 0xff };
}

function toHex({ r, g, b }: Rgb): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${((clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).padStart(6, "0")}`;
}

/** Blend `a` toward `b` by `t` (0..1). */
function mix(a: string, b: string, t: number): string {
  const left = parseHex(a);
  const right = parseHex(b);
  return toHex({
    r: left.r + (right.r - left.r) * t,
    g: left.g + (right.g - left.g) * t,
    b: left.b + (right.b - left.b) * t,
  });
}

/** Lighten (`amount > 0`) or darken (`amount < 0`) a colour by up to 100%. */
function shade(hex: string, amount: number): string {
  return amount >= 0 ? mix(hex, "#ffffff", amount) : mix(hex, "#000000", -amount);
}

function luminance(hex: string): number {
  const { r, g, b } = parseHex(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function escapeAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Definition ids must be unique per drawing but stable across server and client
 * renders, so they come from the palette rather than a counter.
 */
function hash(value: string): string {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

const PIN_LETTER: Record<Exclude<PinStyle, "none">, string> = {
  zhcet: "Z",
  jnmch: "J",
  arts: "A",
  law: "L",
  management: "M",
  science: "S",
  womens: "W",
};

interface Palette {
  skin: string;
  skinLight: string;
  skinShade: string;
  skinDeep: string;
  hair: string;
  hairLight: string;
  hairShade: string;
  suit: string;
  suitLight: string;
  suitShade: string;
  suitDeep: string;
  accent: string;
  accentLight: string;
  accentShade: string;
  pajama: string;
  pajamaLight: string;
  pajamaShade: string;
  inner: string;
  innerShade: string;
  outline: string;
  lightSuit: boolean;
}

function palette(config: AvatarConfig): Palette {
  const skin = config.skin;
  const hair = config.hair;
  const suit = config.sherwani;
  const accent = config.accent;
  const pajama = config.pajama;
  const inner = luminance(pajama) < 0.4 ? shade(pajama, 0.14) : pajama;

  return {
    skin,
    skinLight: shade(skin, 0.14),
    skinShade: shade(skin, -0.16),
    skinDeep: shade(skin, -0.34),
    hair,
    hairLight: shade(hair, 0.2),
    hairShade: shade(hair, -0.3),
    suit,
    suitLight: shade(suit, 0.12),
    suitShade: shade(suit, -0.24),
    suitDeep: shade(suit, -0.42),
    accent,
    accentLight: shade(accent, 0.16),
    accentShade: shade(accent, -0.28),
    pajama,
    pajamaLight: shade(pajama, 0.08),
    pajamaShade: shade(pajama, -0.2),
    inner,
    innerShade: shade(inner, -0.16),
    outline: shade(suit, luminance(suit) > 0.6 ? -0.46 : -0.56),
    lightSuit: luminance(suit) > 0.6,
  };
}

/* ── Head geometry ──────────────────────────────────────────── */

const FACE_PATH =
  "M60 14.2C70.6 14.2 80.2 21 82 33.6C83.4 43.6 80 52.6 73.2 58.6C69.4 62 64.8 64 60 64C55.2 64 50.6 62 46.8 58.6C40 52.6 36.6 43.6 38 33.6C39.8 21 49.4 14.2 60 14.2Z";

const HIJAB = {
  base: "#cdb693",
  light: "#e2cfb2",
  shade: "#ab9471",
  deep: "#8b7454",
};

/**
 * The scarf, drawn *behind* the sherwani: the crown wraps the head and the two
 * tails fall past the shoulders, so the coat covers them the way real fabric
 * would. Drawn on top of the body they read as a hood glued to the chest.
 */
function hijabBack(): string {
  return `
  <path d="M34.6 40C34.4 18.8 44.8 6.6 60 6.6C75.2 6.6 85.6 18.8 85.4 40L85.6 50C85.8 55.4 86 61 85.6 66C85.2 71.4 83.6 75.4 81.2 76.6C79 77.8 76 76.8 74.6 74.4C73 71.6 72.2 66 71.8 60L48.2 60C47.8 66 47 71.6 45.4 74.4C44 76.8 41 77.8 38.8 76.6C36.4 75.4 34.8 71.4 34.4 66C34 61 34.2 55.4 34.4 50Z" fill="${HIJAB.base}"/>
  <path d="M36.6 58C35.8 65.6 36.2 71.6 37.8 75L42.2 74.4C40.8 70.4 40.4 64.6 40.8 58Z" fill="${HIJAB.shade}" opacity="0.7"/>
  <path d="M83.4 58C84.2 65.6 83.8 71.6 82.2 75L77.8 74.4C79.2 70.4 79.6 64.6 79.2 58Z" fill="${HIJAB.shade}" opacity="0.55"/>
  <path d="M38.4 64C38 69.2 38.6 73 39.6 75" stroke="${HIJAB.deep}" stroke-width="0.8" fill="none" opacity="0.28" stroke-linecap="round"/>
  <path d="M81.6 64C82 69.2 81.4 73 80.4 75" stroke="${HIJAB.deep}" stroke-width="0.8" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M60 7C47.6 7 38 17.4 35.8 34.4" stroke="${HIJAB.light}" stroke-width="1.4" fill="none" opacity="0.45" stroke-linecap="round"/>`;
}

/**
 * The front of the scarf is one shape with the face punched out of it, so the
 * opening follows the jaw exactly and no pale gap shows at the cheeks.
 */
function hijabFront(): string {
  const opening =
    "M60 21.5C70 21.5 79.8 24.6 81.6 33.8C83 43.6 79.8 52.4 72.9 58.4C69.3 61.6 64.7 64.8 60 64.8C55.3 64.8 50.7 61.6 47.1 58.4C40.2 52.4 37 43.6 38.4 33.8C40.2 24.6 50 21.5 60 21.5Z";
  return `
  <path fill-rule="evenodd" d="M60 6.6C45.4 6.6 35 18.6 34.6 38C34.4 44 34 50 34.4 55.4C34.7 59.4 35.4 63.2 36.6 67.4C37.4 70.4 38.2 74 38.6 77.4C38.8 79 39.6 80 41.2 80L47.6 79.4C50 78.8 52.4 77.6 55 76.6C56.4 76 58 75.6 60 75.6C62 75.6 63.6 76 65 76.6C67.6 77.6 70 78.8 72.4 79.4L78.8 80C80.4 80 81.2 79 81.4 77.4C81.8 74 82.6 70.4 83.4 67.4C84.6 63.2 85.3 59.4 85.6 55.4C86 50 85.6 44 85.4 38C85 18.6 74.6 6.6 60 6.6Z${opening}" fill="${HIJAB.base}"/>
  <path d="${opening}" fill="none" stroke="${HIJAB.shade}" stroke-width="0.9" opacity="0.28"/>
  <path d="M60 21.5C50 21.5 40.2 24.6 38.4 33.8C40.2 24.6 50 21.5 60 21.5Z" fill="${HIJAB.deep}" opacity="0.25"/>
  <path d="M42.6 27.6C46.2 16.4 55.2 10.4 65.4 10.8" stroke="${HIJAB.light}" stroke-width="3.2" fill="none" opacity="0.5" stroke-linecap="round"/>
  <path d="M36.6 30.4C35.4 35.6 35.2 40.4 35.6 45.2" stroke="${HIJAB.light}" stroke-width="1.8" fill="none" opacity="0.32" stroke-linecap="round"/>
  <path d="M77.4 30C78.4 34.4 78.6 39.2 78.4 43.8" stroke="${HIJAB.light}" stroke-width="1.4" fill="none" opacity="0.2" stroke-linecap="round"/>
  <path d="M42.4 40C41.8 48.6 43.2 55.6 46.8 60.6" stroke="${HIJAB.deep}" stroke-width="0.9" fill="none" opacity="0.16" stroke-linecap="round"/>
  <path d="M77.6 40C78.2 48.6 76.8 55.6 73.2 60.6" stroke="${HIJAB.deep}" stroke-width="0.9" fill="none" opacity="0.13" stroke-linecap="round"/>
  <path d="M36.4 46C36.2 54 36.8 60.6 38.2 66" stroke="${HIJAB.shade}" stroke-width="1.2" fill="none" opacity="0.34" stroke-linecap="round"/>
  <path d="M83.6 46C83.8 54 83.2 60.6 81.8 66" stroke="${HIJAB.shade}" stroke-width="1.2" fill="none" opacity="0.26" stroke-linecap="round"/>
  <path d="M50.2 70.4C53 73.6 56.4 75.6 60 75.6C63.6 75.6 67 73.6 69.8 70.4" stroke="${HIJAB.deep}" stroke-width="0.9" fill="none" opacity="0.2" stroke-linecap="round"/>`;
}

function hairBack(style: FaceId, p: Palette, hairFill: string): string {
  switch (style) {
    case "hijab":
      return "";
    case "long":
      // One soft curtain behind the shoulders, with the centre cut away so the
      // coat and stole sit in front of it instead of under it.
      return `
  <path d="M60 9.4C76.6 9.4 86.4 22.8 85.8 46.4C85.4 58.6 86.4 70.6 86 79.6C85.8 87 81.6 89.6 76.2 89.2L72.6 88.8C74.8 78.6 75.6 65.6 74.8 54C74 40 69.6 30.6 60 30.6C50.4 30.6 46 40 45.2 54C44.4 65.6 45.2 78.6 47.4 88.8L43.8 89.2C38.4 89.6 34.2 87 34 79.6C33.6 70.6 34.6 58.6 34.2 46.4C33.6 22.8 43.4 9.4 60 9.4Z" fill="${hairFill}"/>
  <path d="M43.6 62C42.8 72 43.4 81 45 87" stroke="${p.hairShade}" stroke-width="1.6" fill="none" opacity="0.34" stroke-linecap="round"/>
  <path d="M76.4 62C77.2 72 76.6 81 75 87" stroke="${p.hairShade}" stroke-width="1.6" fill="none" opacity="0.26" stroke-linecap="round"/>`;
    case "waves":
      // Chin-length bob with the ends curling in, so it clears the collar.
      return `
  <path d="M60 10.2C76.2 10.2 85.6 22.6 85 43.2C84.6 51.8 85.8 58 86 61.4C86.2 65.8 82.4 68.2 78.4 67C76.8 66.4 76 64.8 76.2 63C76.8 56.6 76.4 49.6 75.4 44.4C74 36.6 69.4 30.8 60 30.8C50.6 30.8 46 36.6 44.6 44.4C43.6 49.6 43.2 56.6 43.8 63C44 64.8 43.2 66.4 41.6 67C37.6 68.2 33.8 65.8 34 61.4C34.2 58 35.4 51.8 35 43.2C34.4 22.6 43.8 10.2 60 10.2Z" fill="${hairFill}"/>
  <path d="M41.6 50C40.8 56.4 41 62 41.8 65" stroke="${p.hairShade}" stroke-width="1.5" fill="none" opacity="0.28" stroke-linecap="round"/>
  <path d="M78.4 50C79.2 56.4 79 62 78.2 65" stroke="${p.hairShade}" stroke-width="1.5" fill="none" opacity="0.22" stroke-linecap="round"/>`;
    case "swept":
      // Short at the sides, volume swept back from the brow.
      return `
  <path d="M60 10.2C74.4 10.2 84.6 20.8 84.2 41C83.8 33.4 80.4 27 74.4 24.2C69.2 21.8 63.2 21.8 57.6 23.6C50.8 25.8 45 30.8 41.8 37.6C40.4 40.8 39.6 44 39.4 47C38.8 42 38.8 35.6 39.6 30.4C41.2 18.2 49.4 10.2 60 10.2Z" fill="${hairFill}"/>`;
    case "sidepart":
      // Short and combed: a little weight at the temples, nothing past the nape.
      return `
  <path d="M39.6 38.6C38.8 30.6 42 23.4 48.6 19.8C43.8 24.4 41.6 31 41.8 38.2Z" fill="${hairFill}"/>
  <path d="M80.4 38.6C81.2 30.6 78 23.4 71.4 19.8C76.2 24.4 78.4 31 78.2 38.2Z" fill="${hairFill}"/>`;
    case "crop":
      // Close crop: a clean skull outline, no side masses.
      return `
  <path d="M60 12.8C74 12.8 83.4 23 82.8 41.4C82.2 33.2 78.6 27.2 72.6 24.8C68.4 23.2 64.2 22.8 60 22.8C55.8 22.8 51.6 23.2 47.4 24.8C41.4 27.2 37.8 33.2 37.2 41.4C36.6 23 46 12.8 60 12.8Z" fill="${hairFill}"/>`;
    case "curly":
      // A rounded cloud of short curls that peeks out at the temples.
      return `
  <circle cx="39.6" cy="33.4" r="5.2" fill="${hairFill}"/>
  <circle cx="42.8" cy="26.6" r="5.6" fill="${hairFill}"/>
  <circle cx="80.4" cy="33.4" r="5.2" fill="${hairFill}"/>
  <circle cx="77.2" cy="26.6" r="5.6" fill="${hairFill}"/>
  <path d="M40.4 33.2C40.8 35.6 42 37.4 43.8 38.4" stroke="${p.hairShade}" stroke-width="1.2" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M79.6 33.2C79.2 35.6 78 37.4 76.2 38.4" stroke="${p.hairShade}" stroke-width="1.2" fill="none" opacity="0.22" stroke-linecap="round"/>`;
    case "buzz":
      // A fade close to the scalp, so there is no back mass at all.
      return "";
  }
}

function hairFront(style: FaceId, p: Palette, hairFill: string): string {
  switch (style) {
    case "hijab":
      return "";
    case "long":
      return `
  <path d="M40.4 34.4C40.8 23.4 49.4 16.4 60 16.4C70.6 16.4 79.2 23.4 79.6 34.4C76 28.6 70.4 24.6 64.2 23.4C61.6 25.4 58.4 25.4 55.8 23.4C49.6 24.6 44 28.6 40.4 34.4Z" fill="${hairFill}"/>
  <path d="M60 16.8V24.4" stroke="${p.hairShade}" stroke-width="0.8" opacity="0.5" stroke-linecap="round"/>
  <path d="M45.4 25.6Q51.4 22 57.4 22.4" stroke="${p.hairLight}" stroke-width="1.8" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M74.6 25.6Q68.6 22 62.6 22.4" stroke="${p.hairLight}" stroke-width="1.4" fill="none" opacity="0.14" stroke-linecap="round"/>`;
    case "waves":
      return `
  <path d="M39.8 35.4C40.6 24 49 17.4 60 17.4C71 17.4 79.4 24 80.2 35.4C76.2 28.4 70.4 24.4 63.6 23.8C59.2 26.6 54.2 29.4 49.2 32.4C45.8 34.4 42.6 35.2 39.8 35.4Z" fill="${hairFill}"/>
  <path d="M42.8 27.6Q51.6 20.8 63.2 22" stroke="${p.hairLight}" stroke-width="2" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M41.6 33.6Q49.6 26.8 58.8 25.4" stroke="${p.hairShade}" stroke-width="1.1" fill="none" opacity="0.22" stroke-linecap="round"/>`;
    case "swept":
      return `
  <path d="M40.2 34.6C40.8 24.4 49 17.6 59.6 17.4C67.6 17.2 74.8 20.6 78.6 26.8C73 25.8 67.6 26.6 62.6 28.8C57.4 31 52.6 33.2 48.2 35.8C44 37.2 41.4 36.6 40.2 34.6Z" fill="${hairFill}"/>
  <path d="M40.4 32.4C39.8 35.6 39.8 38.4 40.4 40.8L43.8 40C43.2 37.4 43.2 34.8 43.8 32.6Z" fill="${hairFill}"/>
  <path d="M45.6 25.8Q53 20.6 61.6 21.4" stroke="${p.hairLight}" stroke-width="1.8" fill="none" opacity="0.26" stroke-linecap="round"/>
  <path d="M43.4 34.4Q48.4 30 54.2 28.2" stroke="${p.hairShade}" stroke-width="1.1" fill="none" opacity="0.24" stroke-linecap="round"/>`;
    case "sidepart":
      // A formal comb-over: fuller at the temples, with a crisp parting line.
      return `
  <path d="M40.4 34.6C40.8 22.6 48.8 13.8 60 13.8C71.2 13.8 79.2 22.6 79.6 33.4C77 29.6 72.8 27 67.6 25.8C62.8 24.8 58 25.2 53.6 27C49 29 45 31.6 42.6 34.8C42 35.4 40.4 35.2 40.4 34.6Z" fill="${hairFill}"/>
  <path d="M42.6 34.4C42 36.6 42 38.6 42.6 40.2L45.2 39.6C44.8 38 44.8 36.2 45.2 34.4Z" fill="${hairFill}"/>
  <path d="M77.4 33.4C78 35.6 78 37.6 77.4 39.2L74.8 38.6C75.2 37 75.2 35.2 74.8 33.4Z" fill="${hairFill}"/>
  <path d="M50.2 18.4C51.4 22 51.8 26 51.6 30.2" stroke="${p.hairShade}" stroke-width="0.9" fill="none" opacity="0.55" stroke-linecap="round"/>
  <path d="M44.6 28.4Q51 23.6 58.6 24" stroke="${p.hairLight}" stroke-width="1.7" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M63.6 25.6Q69.4 25.4 74.4 28.2" stroke="${p.hairShade}" stroke-width="1.1" fill="none" opacity="0.2" stroke-linecap="round"/>`;
    case "crop":
      return `
  <path d="M41.8 32C43.6 24 51.2 19.6 60 19.6C68.8 19.6 76.4 24 78.2 32C74 27.8 67.4 25.8 60 25.8C52.6 25.8 46 27.8 41.8 32Z" fill="${hairFill}"/>
  <path d="M40.8 32.6C40.4 34.8 40.4 37 40.8 38.8L43 38.2C42.6 36.4 42.6 34.6 43 32.8Z" fill="${hairFill}"/>
  <path d="M79.2 32.6C79.6 34.8 79.6 37 79.2 38.8L77 38.2C77.4 36.4 77.4 34.6 77 32.8Z" fill="${hairFill}"/>
  <path d="M45.8 25.2Q52.4 21.6 60 21.4" stroke="${p.hairLight}" stroke-width="1.5" fill="none" opacity="0.24" stroke-linecap="round"/>`;
    case "curly":
      // Overlapping circles give the silhouette its springy, uneven edge.
      return `
  <path d="M41.4 33.4C41.4 24.2 49.4 17.8 60 17.8C70.6 17.8 78.6 24.2 78.6 33.4C76.2 29.8 72.2 27.2 67.8 25.8C62.6 24.2 57.4 24.2 52.2 25.8C47.8 27.2 43.8 29.8 41.4 33.4Z" fill="${hairFill}"/>
  <circle cx="45" cy="27.4" r="5.2" fill="${hairFill}"/>
  <circle cx="52.8" cy="21.8" r="5.6" fill="${hairFill}"/>
  <circle cx="60" cy="20.2" r="5.8" fill="${hairFill}"/>
  <circle cx="67.2" cy="21.8" r="5.6" fill="${hairFill}"/>
  <circle cx="75" cy="27.4" r="5.2" fill="${hairFill}"/>
  <circle cx="42.4" cy="32.2" r="4.2" fill="${hairFill}"/>
  <circle cx="77.6" cy="32.2" r="4.2" fill="${hairFill}"/>
  <path d="M47.2 23.2Q50.6 21 54.4 21.8" stroke="${p.hairLight}" stroke-width="1.4" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M57 18.6Q61 17.6 64.8 19.2" stroke="${p.hairLight}" stroke-width="1.4" fill="none" opacity="0.24" stroke-linecap="round"/>
  <path d="M68.8 23Q72.2 22.2 74.8 24.6" stroke="${p.hairShade}" stroke-width="1.2" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M43.6 30.6Q44.2 32.8 43.2 34.6" stroke="${p.hairShade}" stroke-width="1.1" fill="none" opacity="0.28" stroke-linecap="round"/>
  <path d="M76.4 30.6Q75.8 32.8 76.8 34.6" stroke="${p.hairShade}" stroke-width="1.1" fill="none" opacity="0.2" stroke-linecap="round"/>`;
    case "buzz":
      // A close fade: the hair hugs the skull, with short sideburns and a soft
      // hairline shadow so it reads as cropped hair rather than a bald cap.
      return `
  <path d="M42.2 33.8C43.2 23.8 50.6 14.8 60 14.8C69.4 14.8 76.8 23.8 77.8 33.8C74.4 30.6 67.8 28.8 60 28.8C52.2 28.8 45.6 30.6 42.2 33.8Z" fill="${hairFill}"/>
  <path d="M42.6 33.8C42 35.6 42 37.4 42.6 39L44.8 38.6C44.4 37 44.4 35.4 44.8 33.8Z" fill="${hairFill}"/>
  <path d="M77.4 33.8C78 35.6 78 37.4 77.4 39L75.2 38.6C75.6 37 75.6 35.4 75.2 33.8Z" fill="${hairFill}"/>
  <path d="M45.4 30.2C48.2 28.6 52.2 27.8 56.4 27.8" stroke="${p.hairShade}" stroke-width="0.9" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M74.6 30.2C71.8 28.6 67.8 27.8 63.6 27.8" stroke="${p.hairShade}" stroke-width="0.9" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M48 24.6Q53.6 22.6 60 22.6" stroke="${p.hairLight}" stroke-width="1" fill="none" opacity="0.16" stroke-linecap="round"/>`;
  }
}

function capMarkup(config: AvatarConfig, p: Palette, capAllowed: boolean): string {
  const cap = normalizeCap(config.cap);
  if (!capAllowed || cap === "none") return "";
  // Near-black sherwanis need a lifted cap tone or the cap vanishes into the hair.
  const capBase = luminance(p.suit) < 0.16 ? "#312b3d" : p.suit;

  if (cap === "amu-cap") {
    // The real AMU headwear is a plain cloth topi, not a fez: a flat-crowned,
    // straight-sided cap cut from the same black cloth as the sherwani and worn
    // at convocations, Sir Syed Day, Hall functions and union events. Event
    // photographs show a folded brow band and a centre seam, with no tassel,
    // button or badge — the sober, unmarked shape is what makes it read as AMU.
    const capTop = shade(capBase, 0.1);
    const capEdge = shade(capBase, -0.34);
    return `
  <g>
    <path d="M40.2 25.8L41.6 11.4C41.9 8.4 45 6.8 49.2 6C56 4.8 64 4.8 70.8 6C75 6.8 78.1 8.4 78.4 11.4L79.8 25.8Z" fill="${capBase}"/>
    <path d="M45.2 9.6C52.2 7.8 67.8 7.8 74.8 9.6C67.8 11.6 52.2 11.6 45.2 9.6Z" fill="${capTop}"/>
    <path d="M39.8 24.4C39.4 26.8 49 28.6 60 28.6C71 28.6 80.6 26.8 80.2 24.4C79.5 22.5 70.7 21.5 60 21.5C49.3 21.5 40.5 22.5 39.8 24.4Z" fill="${capBase}"/>
    <path d="M40.9 24.2C42.7 22.5 50.1 21.7 60 21.7C69.9 21.7 77.3 22.5 79.1 24.2" stroke="${capTop}" stroke-width="0.7" fill="none" opacity="0.5"/>
    <path d="M40.6 26.5C43.3 28 51.1 28.8 60 28.8C68.9 28.8 76.7 28 79.4 26.5" stroke="${capEdge}" stroke-width="0.7" fill="none" opacity="0.45"/>
    <path d="M60 5.9V21.8" stroke="${capEdge}" stroke-width="0.6" opacity="0.3"/>
    <path d="M44.2 9C43.4 12.8 43 17.2 43.2 21.8" stroke="${capTop}" stroke-width="1.1" opacity="0.22" stroke-linecap="round"/>
    <path d="M75.8 9.4C76.4 13.2 76.7 17.4 76.5 22" stroke="${capEdge}" stroke-width="1.4" opacity="0.18" stroke-linecap="round"/>
    <path d="M58.4 5.7Q60 7.3 61.6 5.7" stroke="${capEdge}" stroke-width="0.6" fill="none" opacity="0.35"/>
    <path d="M42.2 23.4C48.6 24.6 54 25 60 25C66 25 71.4 24.6 77.8 23.4" stroke="${capEdge}" stroke-width="0.55" fill="none" opacity="0.2"/>
  </g>`;
  }

  if (cap === "amusu") {
    // The Students' Union cap: the same sober topi silhouette, in the navy the
    // union office-bearers wear with their sherwani, an ivory band and the
    // union's name across the front.
    const navy = "#243454";
    const navyDark = "#16203a";
    const navyLight = "#354a75";
    const band = "#f4edda";
    return `
  <g>
    <path d="M40.2 25.8L41.6 11.4C41.9 8.4 45 6.8 49.2 6C56 4.8 64 4.8 70.8 6C75 6.8 78.1 8.4 78.4 11.4L79.8 25.8Z" fill="${navy}"/>
    <path d="M45.2 9.6C52.2 7.8 67.8 7.8 74.8 9.6C67.8 11.6 52.2 11.6 45.2 9.6Z" fill="${navyLight}"/>
    <path d="M40.2 24.3C39.9 26.6 49.2 28.4 60 28.4C70.8 28.4 80.1 26.6 79.8 24.3C79.1 22.4 70.6 21.6 60 21.6C49.4 21.6 40.9 22.4 40.2 24.3Z" fill="${band}"/>
    <path d="M41.4 24.1C43.2 22.5 50.4 21.8 60 21.8C69.6 21.8 76.8 22.5 78.6 24.1" stroke="${navyLight}" stroke-width="0.6" fill="none" opacity="0.45"/>
    <path d="M41.2 26.3C43.8 27.8 51.3 28.6 60 28.6C68.7 28.6 76.2 27.8 78.8 26.3" stroke="${navyDark}" stroke-width="0.6" fill="none" opacity="0.32"/>
    <path d="M60 5.9V21.9" stroke="${navyDark}" stroke-width="0.6" opacity="0.3"/>
    <path d="M44.2 9C43.4 12.8 43 17.2 43.2 21.8" stroke="${navyLight}" stroke-width="1.1" opacity="0.24" stroke-linecap="round"/>
    <path d="M75.8 9.4C76.4 13.2 76.7 17.4 76.5 22" stroke="${navyDark}" stroke-width="1.4" opacity="0.2" stroke-linecap="round"/>
    <text x="60" y="26.95" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="4.35" font-weight="800" letter-spacing="0.22" fill="${navy}">AMUSU</text>
  </g>`;
  }

  if (cap === "amu-baseball") {
    // Everyday AMU cap: a low six-panel crown that sits down on the skull, a
    // broad curved bill with a lit top surface, and AMU embroidered on the
    // front panel. The bill meets the crown at the hairline so the cap reads
    // as worn rather than perched on top of the head.
    const crown = "#6f3329";
    const crownLight = "#8c4436";
    const crownDark = "#48211a";
    const crownDeep = "#3a1a14";
    const gold = "#f0d9a4";
    return `
  <g>
    <!-- crown: follows the skull at the temples, front edge tucked under the bill -->
    <path d="M38.5 30.4C37.6 18.4 47 10 60 10C73 10 82.4 18.4 81.5 30.4C78.4 27.6 73.8 25.8 69.2 24.8C66 24.2 63 24 60 24C57 24 54 24.2 50.8 24.8C46.2 25.8 41.6 27.6 38.5 30.4Z" fill="${crown}"/>
    <!-- left panel catches the light, right panel falls away -->
    <path d="M60 10.2C49.4 10.2 41.4 16.6 39.8 26.2C45 22.8 52 20.8 60 20.8Z" fill="${crownLight}" opacity="0.34"/>
    <path d="M60 10.2C70.6 10.2 78.6 16.6 80.2 26.2C75 22.8 68 20.8 60 20.8Z" fill="${crownDark}" opacity="0.24"/>
    <!-- panel seams -->
    <path d="M60 10.4V24.2" stroke="${crownDark}" stroke-width="0.5" opacity="0.3"/>
    <path d="M48.8 12.6Q42.6 19 42 26.8" stroke="${crownDark}" stroke-width="0.5" fill="none" opacity="0.24"/>
    <path d="M71.2 12.6Q77.4 19 78 26.8" stroke="${crownDark}" stroke-width="0.5" fill="none" opacity="0.24"/>
    <!-- button -->
    <circle cx="60" cy="10" r="1.2" fill="${crownDark}"/>
    <circle cx="60" cy="10" r="0.55" fill="${crownLight}" opacity="0.55"/>
    <!-- embroidery -->
    <text x="60" y="21.6" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" font-size="5.6" font-weight="800" letter-spacing="0.55" fill="${gold}">AMU</text>
    <path d="M53.4 22.8C55.8 23.3 64.2 23.3 66.6 22.8" stroke="${gold}" stroke-width="0.4" fill="none" opacity="0.35"/>
    <!-- bill: a darker top surface with a lit leading edge, then the underside -->
    <path d="M41 23.8C46.2 26.4 52.8 27.4 60 27.4C67.2 27.4 73.8 26.4 79 23.8L78.6 26.8C73.6 30.2 67.2 31.6 60 31.6C52.8 31.6 46.4 30.2 41.4 26.8Z" fill="${crownDark}"/>
    <path d="M41.4 26.8C46.4 30.2 52.8 31.6 60 31.6C67.2 31.6 73.6 30.2 78.6 26.8L78.4 27.6C73.6 31 67.2 32.4 60 32.4C52.8 32.4 46.4 31 41.6 27.6Z" fill="${crownDeep}" stroke="${crownDeep}" stroke-width="0.4" stroke-linejoin="round"/>
    <path d="M41.8 24.8C46.8 27.2 53.2 28.2 60 28.2C66.8 28.2 73.2 27.2 78.2 24.8" stroke="${crown}" stroke-width="0.6" fill="none" opacity="0.55"/>
    <path d="M43.4 28.2C47.4 29.8 53.4 30.6 60 30.6C66.6 30.6 72.6 29.8 76.6 28.2" stroke="${crownLight}" stroke-width="0.5" fill="none" opacity="0.3"/>
    <!-- soft shadow cast on the brow -->
    <path d="M42.4 31.4C47.4 32.8 53.6 33.6 60 33.6C66.4 33.6 72.6 32.8 77.6 31.4" stroke="${crownDeep}" stroke-width="1.2" fill="none" opacity="0.16" stroke-linecap="round"/>
  </g>`;
  }

  if (cap === "grad-cap") {
    return `
  <g>
    <path d="M43.6 20Q60 14 76.4 20L76.4 27.4Q60 22.4 43.6 27.4Z" fill="${capBase}"/>
    <path d="M43.6 25Q60 21 76.4 25L76.4 27.4Q60 23.4 43.6 27.4Z" fill="${p.suitDeep}" opacity="0.55"/>
    <path d="M60 4.8L90.6 14.6L60 24.4L29.4 14.6Z" fill="${capBase}"/>
    <path d="M60 4.8L90.6 14.6L60 24.4Z" fill="${shade(capBase, -0.16)}"/>
    <path d="M60 4.8L90.6 14.6L60 24.4L29.4 14.6Z" fill="none" stroke="${shade(capBase, -0.45)}" stroke-width="0.7" opacity="0.5"/>
    <path d="M60 4.8L29.4 14.6L60 16.2L90.6 14.6Z" fill="#ffffff" opacity="0.08"/>
    <circle cx="60" cy="14.6" r="1.7" fill="${p.accent}"/>
    <circle cx="60" cy="14.6" r="0.7" fill="${p.accentShade}"/>
    <path d="M88.4 16.4Q92.4 19.8 91 26.8" stroke="${p.accent}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="91" cy="27.8" r="1.9" fill="${p.accent}"/>
    <circle cx="91" cy="27.8" r="2.7" fill="none" stroke="${p.accentShade}" stroke-width="0.5" opacity="0.55"/>
  </g>`;
  }

  return "";
}

function spectaclesMarkup(face: AvatarFace, p: Palette, enabled: boolean): string {
  if (!enabled) return "";
  return `
  <g fill="none" stroke="${face.frames}" stroke-width="1.5" stroke-linejoin="round">
    <rect x="45" y="34.4" width="13.2" height="10.6" rx="4.8"/>
    <rect x="61.8" y="34.4" width="13.2" height="10.6" rx="4.8"/>
    <path d="M58.2 39.4Q60 38.2 61.8 39.4"/>
    <path d="M45 38.6L39.8 37.8"/>
    <path d="M75 38.6L80.2 37.8"/>
  </g>
  <rect x="45.5" y="34.9" width="12.2" height="9.6" rx="4.3" fill="#f3f7f8" opacity="0.12"/>
  <rect x="62.3" y="34.9" width="12.2" height="9.6" rx="4.3" fill="#f3f7f8" opacity="0.12"/>
  <path d="M47.8 36.4L51.4 43.4" stroke="#ffffff" stroke-width="1.1" opacity="0.26" stroke-linecap="round"/>
  <path d="M64.6 36.4L68.2 43.4" stroke="#ffffff" stroke-width="1.1" opacity="0.18" stroke-linecap="round"/>`;
}

/**
 * Everything that belongs behind the body — the fall of hair and the scarf's
 * tails — is rendered before the sherwani, so shoulders and stole stay in
 * front. The neck is drawn in front of the coat instead, then the stand collar
 * closes over it: that is what stops the head reading as detached.
 * Heads are shrunk a touch about the chin to keep the memoji silhouette from
 * swallowing the shoulders.
 */
const HEAD_SCALE = 0.92;
const HEAD_GROUP = `translate(60 64) scale(${HEAD_SCALE}) translate(-60 -64)`;

/** The neck column, drawn after the coat and before the collar. */
function neckMarkup(p: Palette, uid: string): string {
  return `
  <path d="M53 55.6H67V66.4Q67 71.8 60 71.8Q53 71.8 53 66.4Z" fill="url(#skin-${uid})"/>
  <ellipse cx="60" cy="64.8" rx="7" ry="3.6" fill="${p.skinDeep}" opacity="0.3"/>
  <path d="M66.8 57.6V65.2" stroke="${p.skinShade}" stroke-width="1.9" fill="none" opacity="0.22"/>
  <path d="M54.4 57.8V64.4" stroke="${p.skinLight}" stroke-width="1.4" fill="none" opacity="0.2"/>`;
}

/**
 * Stand collar and shoulder yoke, drawn over the neck (and over the hijab's
 * hem) so the coat closes around the body instead of the head floating above
 * a closed neckline. This is the join that makes the avatar read as one
 * figure: jaw → neck → collar → shoulder.
 */
function collarMarkup(p: Palette): string {
  return `
  <g>
    <!-- shoulder yoke -->
    <path d="M50.4 71.8C45.4 72.8 40.8 75.6 38.8 79.4C38.5 80.2 39.3 80.9 40.2 80.7C46.6 79.1 53.2 78.5 60 78.5C66.8 78.5 73.4 79.1 79.8 80.7C80.7 80.9 81.5 80.2 81.2 79.4C79.2 75.6 74.6 72.8 69.6 71.8C66.4 71.2 63.2 71 60 71C56.8 71 53.6 71.2 50.4 71.8Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.8" stroke-opacity="0.42"/>
    <path d="M51 72.6C46.2 73.9 41.8 76.4 40 79.6" stroke="${p.outline}" stroke-width="0.9" fill="none" opacity="0.26" stroke-linecap="round"/>
    <path d="M69 72.6C73.8 73.9 78.2 76.4 80 79.6" stroke="${p.suitLight}" stroke-width="0.9" fill="none" opacity="0.34" stroke-linecap="round"/>
    <path d="M40.4 79.9C46.8 78.6 53.2 78 60 78C66.8 78 73.2 78.6 79.6 79.9" stroke="${p.suitDeep}" stroke-width="0.9" fill="none" opacity="0.28"/>

    <!-- sleeve heads, so the arms read as set in rather than a cape -->
    <path d="M40.6 80.2C42.4 82.4 43.8 85.2 44.6 88.4" stroke="${p.outline}" stroke-width="0.9" fill="none" opacity="0.26" stroke-linecap="round"/>
    <path d="M79.4 80.2C77.6 82.4 76.2 85.2 75.4 88.4" stroke="${p.suitDeep}" stroke-width="0.9" fill="none" opacity="0.24" stroke-linecap="round"/>

    <!-- stand collar around the neck -->
    <path d="M50.6 73C50 70.2 52 68.2 55.4 67.7C58.2 67.3 61.8 67.3 64.6 67.7C68 68.2 70 70.2 69.4 73C66.2 74 63 74.5 60 74.5C57 74.5 53.8 74 50.6 73Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.75" stroke-opacity="0.45"/>
    <path d="M51.8 68.6C55 67.9 58 67.7 60 67.7C62 67.7 65 67.9 68.2 68.6" stroke="${p.suitLight}" stroke-width="1" fill="none" opacity="0.45" stroke-linecap="round"/>
    <path d="M51.2 72.5C54.4 73.4 57.2 73.8 60 73.8C62.8 73.8 65.6 73.4 68.8 72.5" stroke="${p.suitDeep}" stroke-width="1" fill="none" opacity="0.4" stroke-linecap="round"/>
    <path d="M60 68.2V73.8" stroke="${p.suitDeep}" stroke-width="0.7" fill="none" opacity="0.3"/>
    <circle cx="60" cy="72.8" r="0.9" fill="${p.accent}" opacity="0.9"/>
  </g>`;
}

function headBackMarkup(p: Palette, uid: string, style: AvatarFace): string {
  const hairFill = `url(#hair-${uid})`;
  if (style.id === "hijab") {
    return `<g transform="${HEAD_GROUP}">${hijabBack()}</g>`;
  }
  return `<g transform="${HEAD_GROUP}">${hairBack(style.id, p, hairFill)}</g>`;
}

function headFrontMarkup(
  config: AvatarConfig,
  p: Palette,
  uid: string,
  style: AvatarFace,
): string {
  const hairFill = `url(#hair-${uid})`;
  const skinFill = `url(#skin-${uid})`;
  const isHijab = style.id === "hijab";
  // Long hair and the scarf cover the ears; the men's cuts leave them showing.
  const showEars = style.group === "men";

  const ears = showEars
    ? `
  <ellipse cx="37" cy="41" rx="2.9" ry="4.9" fill="${p.skinShade}"/>
  <ellipse cx="83" cy="41" rx="2.9" ry="4.9" fill="${p.skinShade}"/>
  <path d="M36.8 39.4Q35.6 40.6 36.4 43" stroke="${p.skinDeep}" stroke-width="0.9" fill="none" opacity="0.36" stroke-linecap="round"/>
  <path d="M83.2 39.4Q84.4 40.6 83.6 43" stroke="${p.skinDeep}" stroke-width="0.9" fill="none" opacity="0.22" stroke-linecap="round"/>`
    : "";

  return `
  ${isHijab ? "" : neckMarkup(p, uid)}
  <g transform="${HEAD_GROUP}">
  ${ears}

  <!-- face -->
  <path d="${FACE_PATH}" fill="${skinFill}"/>
  <path d="M39.2 33.6C41 22 49.2 15 58.8 14.4C51.8 16.8 46 22.4 43.2 30C41.8 34 41.2 38.6 41.8 43.4C40.4 42 39.4 39.4 39.2 33.6Z" fill="${p.skinShade}" opacity="0.24"/>
  <path d="M77.4 47.4C75.6 53.4 71.2 58.4 65.8 60.8C71.6 60 76.2 56.2 78.4 51.4Z" fill="${p.skinLight}" opacity="0.5"/>
  <path d="M45.8 55.4C48.8 60 54 62.8 60 62.8C66 62.8 71.2 60 74.2 55.4C71.2 58.8 66.2 60.4 60 60.4C53.8 60.4 48.8 58.8 45.8 55.4Z" fill="${p.skinDeep}" opacity="0.13"/>
  <ellipse cx="56.6" cy="25.6" rx="10" ry="5.2" fill="${p.skinLight}" opacity="0.18"/>

  <!-- brows -->
  <path d="M46.6 32Q51.6 29.2 56.4 31.6" stroke="${p.hairShade}" stroke-width="2.1" fill="none" stroke-linecap="round" opacity="0.9"/>
  <path d="M73.4 32Q68.4 29.2 63.6 31.6" stroke="${p.hairShade}" stroke-width="2.1" fill="none" stroke-linecap="round" opacity="0.9"/>

  <!-- eyes -->
  <ellipse cx="51.6" cy="39.8" rx="3.9" ry="4.6" fill="#241a16"/>
  <ellipse cx="68.4" cy="39.8" rx="3.9" ry="4.6" fill="#241a16"/>
  <ellipse cx="51.6" cy="41.4" rx="2.7" ry="2.8" fill="#5b3a2b" opacity="0.55"/>
  <ellipse cx="68.4" cy="41.4" rx="2.7" ry="2.8" fill="#5b3a2b" opacity="0.55"/>
  <circle cx="50.4" cy="38.3" r="1.4" fill="#ffffff" opacity="0.95"/>
  <circle cx="67.2" cy="38.3" r="1.4" fill="#ffffff" opacity="0.95"/>
  <circle cx="52.9" cy="41.4" r="0.65" fill="#ffffff" opacity="0.5"/>
  <circle cx="69.7" cy="41.4" r="0.65" fill="#ffffff" opacity="0.5"/>
  <path d="M47.4 36.2Q51.6 34.2 55.8 36.4" stroke="${p.skinDeep}" stroke-width="0.9" fill="none" opacity="0.28" stroke-linecap="round"/>
  <path d="M64.2 36.4Q68.4 34.2 72.6 36.2" stroke="${p.skinDeep}" stroke-width="0.9" fill="none" opacity="0.28" stroke-linecap="round"/>
  <path d="M48.4 43.6Q51.6 44.9 54.8 43.6" stroke="${p.skinDeep}" stroke-width="0.8" fill="none" opacity="0.2" stroke-linecap="round"/>
  <path d="M65.2 43.6Q68.4 44.9 71.6 43.6" stroke="${p.skinDeep}" stroke-width="0.8" fill="none" opacity="0.16" stroke-linecap="round"/>

  <!-- nose -->
  <path d="M60.3 44.2Q58.9 48 60 49.1Q61.1 49.7 62.2 48.2" stroke="${p.skinShade}" stroke-width="1.05" fill="none" stroke-linecap="round" opacity="0.8"/>
  <ellipse cx="59.7" cy="49.4" rx="1.5" ry="0.6" fill="${p.skinDeep}" opacity="0.22"/>
  <circle cx="60.9" cy="46.8" r="1.05" fill="${p.skinLight}" opacity="0.4"/>

  <!-- smile: a soft filled lip rather than a drawn-on line -->
  <path d="M51.6 53Q60 60.4 68.4 53Q60 56.8 51.6 53Z" fill="#8f4a3c"/>
  <path d="M52.4 53.2Q60 56.4 67.6 53.2" stroke="#6f3428" stroke-width="0.75" fill="none" opacity="0.6" stroke-linecap="round"/>
  <path d="M54.6 56.2Q60 58.4 65.4 56.2" stroke="#c97361" stroke-width="1" fill="none" opacity="0.4" stroke-linecap="round"/>
  <path d="M50.6 52Q51 54.2 52.2 55.2" stroke="${p.skinShade}" stroke-width="0.9" fill="none" opacity="0.36" stroke-linecap="round"/>
  <path d="M69.4 52Q69 54.2 67.8 55.2" stroke="${p.skinShade}" stroke-width="0.9" fill="none" opacity="0.26" stroke-linecap="round"/>

  <!-- warm cheeks, soft chin -->
  <ellipse cx="46.4" cy="46.4" rx="4.2" ry="2.3" fill="#c9614f" opacity="0.12"/>
  <ellipse cx="73.6" cy="46.4" rx="4.2" ry="2.3" fill="#c9614f" opacity="0.08"/>
  <ellipse cx="60" cy="58.6" rx="4" ry="2" fill="${p.skinLight}" opacity="0.2"/>

  ${hairFront(style.id, p, hairFill)}
  ${isHijab ? hijabFront() : ""}
  ${spectaclesMarkup(style, p, config.spectacles)}
  ${capMarkup(config, p, style.capAllowed)}
  </g>
  ${collarMarkup(p)}`;
}

/* ── Body ───────────────────────────────────────────────────── */

function stoleMarkup(p: Palette, enabled: boolean): string {
  if (!enabled) return "";
  return `
  <g>
    <path d="M49.4 70.4L55 72.6L53.4 118.2L47.8 116.4Z" fill="${p.accent}"/>
    <path d="M70.6 70.4L65 72.6L66.6 118.2L72.2 116.4Z" fill="${p.accent}"/>
    <path d="M49.4 70.4L55 72.6L55.3 75.4L49.2 73Z" fill="${p.accentShade}" opacity="0.5"/>
    <path d="M70.6 70.4L65 72.6L64.7 75.4L70.8 73Z" fill="${p.accentShade}" opacity="0.4"/>
    <path d="M50.8 72.6L51.8 72.4L49.6 117.2" stroke="${p.accentLight}" stroke-width="1.2" opacity="0.6" stroke-linecap="round"/>
    <path d="M69.2 72.6L68.2 72.4L70.4 117.2" stroke="${p.accentLight}" stroke-width="1.2" opacity="0.46" stroke-linecap="round"/>
    <path d="M53.2 72.8L52.4 72.6L50.6 117.6" stroke="${p.accentShade}" stroke-width="1.2" opacity="0.45" stroke-linecap="round"/>
    <path d="M66.8 72.8L67.6 72.6L69.4 117.6" stroke="${p.accentShade}" stroke-width="1.2" opacity="0.5" stroke-linecap="round"/>
    <path d="M48.1 116.4L47.3 120.8M49.9 116.8L49.1 121.2M51.7 117.2L50.9 121.6M53.3 117.6L52.5 122" stroke="${p.accentShade}" stroke-width="0.8" opacity="0.6"/>
    <path d="M71.9 116.4L72.7 120.8M70.1 116.8L70.9 121.2M68.3 117.2L69.1 121.6M66.7 117.6L67.5 122" stroke="${p.accentShade}" stroke-width="0.8" opacity="0.55"/>
  </g>`;
}

function pinMarkup(config: AvatarConfig, p: Palette): string {
  if (config.pin === "none") return "";
  return `
  <g>
    <circle cx="68.6" cy="86.6" r="3.6" fill="${p.accent}" stroke="${p.suitDeep}" stroke-width="0.6" stroke-opacity="0.45"/>
    <circle cx="68.6" cy="86.6" r="3.1" fill="none" stroke="${p.accentShade}" stroke-width="0.7" opacity="0.6"/>
    <text x="68.6" y="87.9" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="3.4" font-weight="700" fill="${p.suitDeep}" opacity="0.85">${PIN_LETTER[config.pin]}</text>
  </g>`;
}

function bodyMarkup(config: AvatarConfig, p: Palette): string {
  const shoe = "#2a211d";
  const shoeLight = "#5c463a";

  return `
  <!-- shoes -->
  <path d="M42.4 144.4H57Q59.2 144.4 59.2 146.8V149.6Q59.2 151.8 56.6 151.8H45Q42.4 151.8 42.4 149.6Z" fill="${shoe}" stroke="${shade(shoe, -0.4)}" stroke-width="0.7" stroke-opacity="0.5"/>
  <path d="M60.8 144.4H75.4Q77.6 144.4 77.6 146.8V149.6Q77.6 151.8 75.2 151.8H62.6Q60.8 151.8 60.8 149.6Z" fill="${shoe}" stroke="${shade(shoe, -0.4)}" stroke-width="0.7" stroke-opacity="0.4"/>
  <path d="M44.8 145.8H54" stroke="${shoeLight}" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
  <path d="M63 145.8H72.2" stroke="${shoeLight}" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>
  <path d="M43.4 150H57.6" stroke="${shade(shoe, 0.22)}" stroke-width="0.9" stroke-linecap="round" opacity="0.35"/>
  <path d="M61.8 150H76" stroke="${shade(shoe, 0.22)}" stroke-width="0.9" stroke-linecap="round" opacity="0.25"/>

  <!-- churidar: Aligarh cut, fitted at the leg and gathered at the ankle -->
  <path d="M45.8 106Q60 102.6 74.2 106L75.4 140.8Q75.6 146 70.6 146L63.4 146Q61.6 146 61.6 143.4L60.4 135.6L59.6 143.4Q59.6 146 57.8 146L50.4 146Q45.4 146 45.6 140.8Z" fill="${p.pajama}" stroke="${p.pajamaShade}" stroke-width="1.1" stroke-opacity="0.6"/>
  <path d="M58.8 108Q58.6 124 58.8 142" stroke="${p.pajamaShade}" stroke-width="1.6" fill="none" opacity="0.4" stroke-linecap="round"/>
  <path d="M61.2 108Q61.4 124 61.2 142" stroke="${p.pajamaLight}" stroke-width="1.4" fill="none" opacity="0.55" stroke-linecap="round"/>
  <path d="M60 120V141.6" stroke="${p.pajamaShade}" stroke-width="0.8" fill="none" opacity="0.24"/>
  <path d="M48 110Q46.6 126 48.4 142.6" stroke="${p.pajamaShade}" stroke-width="1.2" fill="none" opacity="0.42" stroke-linecap="round"/>
  <path d="M72 110Q73.4 126 71.6 142.6" stroke="${p.pajamaShade}" stroke-width="1.2" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M49.6 134.4Q54.6 136.4 58.6 135.6" stroke="${p.pajamaShade}" stroke-width="1.1" fill="none" opacity="0.4" stroke-linecap="round"/>
  <path d="M61.4 135.6Q65.4 136.4 70.4 134.4" stroke="${p.pajamaShade}" stroke-width="1.1" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M49.8 139.6Q54.6 141.4 58.4 140.8" stroke="${p.pajamaShade}" stroke-width="1" fill="none" opacity="0.34" stroke-linecap="round"/>
  <path d="M61.6 140.8Q65.4 141.4 70.2 139.6" stroke="${p.pajamaShade}" stroke-width="1" fill="none" opacity="0.26" stroke-linecap="round"/>

  <!-- sherwani: broad shoulders, hem just below the knee, buttoned to the neck -->
  <path d="M51.6 68.4C46.4 69.2 41.6 72.2 39.4 77.4C38 81 36.9 87 36.5 93.4C36.1 99.2 36.3 106.8 36.1 112.8C35.9 118.2 36 124 36.4 128.8C43 131.8 51.6 132.8 60 132.8C68.4 132.8 77 131.8 83.6 128.8C84 124 84.1 118.2 83.9 112.8C83.7 106.8 83.9 99.2 83.5 93.4C83.1 87 82 81 80.6 77.4C78.4 72.2 73.6 69.2 68.4 68.4Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.9" stroke-opacity="0.55"/>

  <!-- coat shading: shadowed left, lit right -->
  <path d="M51.6 68.4C46.4 69.2 41.6 72.2 39.4 77.4C38 81 36.9 87 36.5 93.4L36.1 112.8C35.9 118.2 36 124 36.4 128.8C41.6 131.2 47.6 132.2 53.4 132.6L54 68.9Z" fill="${p.suitShade}" opacity="${p.lightSuit ? "0.46" : "0.34"}"/>
  <path d="M68.4 68.6C73.2 69.6 77.6 72.4 79.8 77.4C81.3 81 82.4 87 82.8 93.4L83.9 112.8C84.1 118.2 84 124 83.6 128.8C78.4 131.1 72.6 132.1 66.8 132.6L66.4 68.9Z" fill="${p.suitLight}" opacity="${p.lightSuit ? "0.1" : "0.16"}"/>

  <!-- sleeves: set in at the shoulder and full to a cuff at the wrist -->
  <path d="M50.8 70.8C45.6 71.6 40.8 74.4 38.6 79.4C36.4 84.4 35 92.4 34.2 100.4L33.6 110.6C33.3 114.8 33.6 118.6 35 120.2C36.4 121.4 40.4 121 44.4 120.6C46.4 120.4 46.8 118.4 46.6 115.6L45.4 101.4C45.4 92 46.8 82.6 48.6 77.4Z" fill="${p.suitShade}" stroke="${p.outline}" stroke-width="0.85" stroke-opacity="0.55"/>
  <path d="M69.2 70.8C74.4 71.6 79.2 74.4 81.4 79.4C83.6 84.4 85 92.4 85.8 100.4L86.4 110.6C86.7 114.8 86.4 118.6 85 120.2C83.6 121.4 79.6 121 75.6 120.6C73.6 120.4 73.2 118.4 73.4 115.6L74.6 101.4C74.6 92 73.2 82.6 71.4 77.4Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.85" stroke-opacity="0.5"/>
  <path d="M79.4 76.2C82.8 81.6 84.4 90.4 85 100.8L85.6 111.4C85 116 82.8 118 79.6 117.6L76.8 117.2L77 108.4Z" fill="${p.suitLight}" opacity="${p.lightSuit ? "0.08" : "0.2"}"/>
  <path d="M47.8 74.6C45.4 80 44.8 89 45.2 99.6L45.8 112.8" stroke="${p.suitDeep}" stroke-width="1.2" fill="none" opacity="0.34" stroke-linecap="round"/>
  <path d="M72.2 74.6C74.6 80 75.2 89 74.8 99.6L74.2 112.8" stroke="${p.suitDeep}" stroke-width="1.1" fill="none" opacity="0.26" stroke-linecap="round"/>

  <!-- cuffs, with a working button at each wrist -->
  <path d="M34 111.4C38.4 110.2 42.6 110.6 46.2 112.2L46.6 115.6C46.8 118.4 46.4 120.4 44.4 120.6C40.4 121 36.4 121.4 35 120.2L33.6 115.8Z" fill="${p.suitShade}" stroke="${p.outline}" stroke-width="0.7" stroke-opacity="0.4"/>
  <path d="M86 111.4C81.6 110.2 77.4 110.6 73.8 112.2L73.4 115.6C73.2 118.4 73.6 120.4 75.6 120.6C79.6 121 83.6 121.4 85 120.2L86.4 115.8Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.7" stroke-opacity="0.38"/>
  <path d="M34.6 112.2C38.6 111.2 42.4 111.6 45.6 113" stroke="${p.suitLight}" stroke-width="0.9" fill="none" opacity="0.34" stroke-linecap="round"/>
  <path d="M85.4 112.2C81.4 111.2 77.6 111.6 74.4 113" stroke="${p.suitLight}" stroke-width="0.9" fill="none" opacity="0.3" stroke-linecap="round"/>
  <circle cx="40" cy="116.4" r="1.05" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.35"/>
  <circle cx="80" cy="116.4" r="1.05" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.35"/>

  <!-- cream inner kurta at the small opening under the collar -->
  <path d="M52.4 68.2L67.6 68.2L60 81.6Z" fill="${p.inner}" stroke="${p.innerShade}" stroke-width="0.6" stroke-opacity="0.4"/>
  <path d="M52.6 68.4L60 81.2" stroke="${p.suitDeep}" stroke-width="2.6" opacity="0.42" stroke-linecap="round"/>
  <path d="M67.4 68.4L60 81.2" stroke="${p.suitDeep}" stroke-width="2.6" opacity="0.36" stroke-linecap="round"/>
  <path d="M52.8 68.6L60 80.8" stroke="${p.accent}" stroke-width="1" fill="none" opacity="0.6" stroke-linecap="round"/>
  <path d="M67.2 68.6L60 80.8" stroke="${p.accent}" stroke-width="1" fill="none" opacity="0.46" stroke-linecap="round"/>

  <!-- placket buttoned to the neck, then the hem and side vents -->
  <path d="M58 80.4H62V129.6H58Z" fill="${p.suitDeep}" opacity="0.4"/>
  <path d="M58 80.4V129.6" stroke="${p.suitLight}" stroke-width="0.8" opacity="0.24"/>
  <circle cx="60" cy="84.4" r="1.25" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="92.6" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="100.6" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="108.6" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="116.4" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="124.4" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <path d="M43.2 108.6L42.4 127.8" stroke="${p.suitDeep}" stroke-width="1.1" fill="none" opacity="0.46" stroke-linecap="round"/>
  <path d="M76.8 108.6L77.6 127.8" stroke="${p.suitDeep}" stroke-width="1.1" fill="none" opacity="0.4" stroke-linecap="round"/>
  <path d="M37.8 126.4C45 130.2 52 131.4 60 131.4C68 131.4 75 130.2 82.2 126.4L82.4 128.2C75 131.8 68 132.8 60 132.8C52 132.8 45 131.8 37.6 128.2Z" fill="${p.suitDeep}" opacity="0.32"/>
  <path d="M38.4 127.8C45.4 131 52.2 132.1 60 132.1C67.8 132.1 74.6 131 81.6 127.8" stroke="${p.suitLight}" stroke-width="0.9" fill="none" opacity="0.14"/>

  <!-- hands: a soft mitten with a thumb crease, below the cuff -->
  <path d="M34.6 118.8C33.2 122.6 33 127.8 34.8 130.8C37 134 40.8 133.4 41.8 129.4C42.4 126.4 42 121.6 41.2 119.2Z" fill="${p.skin}" stroke="${p.skinDeep}" stroke-width="0.7" stroke-opacity="0.4"/>
  <path d="M85.4 118.8C86.8 122.6 87 127.8 85.2 130.8C83 134 79.2 133.4 78.2 129.4C77.6 126.4 78 121.6 78.8 119.2Z" fill="${p.skin}" stroke="${p.skinDeep}" stroke-width="0.7" stroke-opacity="0.3"/>
  <path d="M35 122.2Q37.8 123.4 39.8 121.6" stroke="${p.skinDeep}" stroke-width="0.85" fill="none" opacity="0.32" stroke-linecap="round"/>
  <path d="M85 122.2Q82.2 123.4 80.2 121.6" stroke="${p.skinDeep}" stroke-width="0.85" fill="none" opacity="0.24" stroke-linecap="round"/>
  <path d="M36.2 129.2Q38.8 130 40.8 128.6" stroke="${p.skinDeep}" stroke-width="0.8" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M83.8 129.2Q81.2 130 79.2 128.6" stroke="${p.skinDeep}" stroke-width="0.8" fill="none" opacity="0.16" stroke-linecap="round"/>

  ${stoleMarkup(p, config.stole)}
  ${pinMarkup(config, p)}`;
}

export interface AvatarArtOptions {
  /** Accessible name for the rendered SVG. */
  title?: string;
  /** Extra class applied to the root `<svg>` (Tailwind sizing, etc.). */
  className?: string;
  /** Draw the soft contact shadow under the feet. */
  shadow?: boolean;
  /** Render only the head, framed for the face picker. */
  headOnly?: boolean;
}

function defs(uid: string, p: Palette): string {
  return `<defs>
    <radialGradient id="skin-${uid}" cx="38%" cy="28%" r="80%">
      <stop offset="0" stop-color="${p.skinLight}"/>
      <stop offset="60%" stop-color="${p.skin}"/>
      <stop offset="100%" stop-color="${p.skinShade}"/>
    </radialGradient>
    <linearGradient id="hair-${uid}" x1="0.15" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="${p.hairLight}"/>
      <stop offset="45%" stop-color="${p.hair}"/>
      <stop offset="100%" stop-color="${p.hairShade}"/>
    </linearGradient>
  </defs>`;
}

/**
 * Render the avatar as a standalone SVG string. Deterministic and self
 * contained, so any number of avatars can share a page (or a Phaser texture
 * cache) without id collisions — the gradient ids come from the palette.
 */
export function avatarSvgMarkup(config: AvatarConfig, options: AvatarArtOptions = {}): string {
  const { title = "Alig avatar", className, shadow = true, headOnly = false } = options;

  const p = palette(config);
  const style = getFace(config.face) ?? getFace(DEFAULT_FACE);
  if (!style) throw new Error("Avatar face registry is empty");

  const uid = hash(
    [p.skin, p.hair, p.suit, p.accent, p.pajama, config.face ?? DEFAULT_FACE].join("|"),
  );
  const viewBox = headOnly ? "30 4 60 86" : `0 0 ${WIDTH} ${HEIGHT}`;
  const boxWidth = headOnly ? 60 : WIDTH;
  const boxHeight = headOnly ? 86 : HEIGHT;

  const back = headBackMarkup(p, uid, style);
  const body = headOnly
    ? ""
    : `
  ${shadow ? `<ellipse cx="60" cy="152.6" rx="27" ry="5.2" fill="#1a0f0c" opacity="0.22"/>` : ""}
  ${bodyMarkup(config, p)}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${boxWidth}" height="${boxHeight}" viewBox="${viewBox}" role="img" aria-label="${escapeAttr(title)}" preserveAspectRatio="xMidYMid meet"${className ? ` class="${escapeAttr(className)}"` : ""}>
  ${defs(uid, p)}
  ${back}
  ${body}
  ${headFrontMarkup(config, p, uid, style)}
</svg>`;
}

/** Data URI for Phaser / `<img>` use. */
export function avatarDataUri(config: AvatarConfig, options: AvatarArtOptions = {}): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSvgMarkup(config, options))}`;
}
