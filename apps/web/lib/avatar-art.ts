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
import { DEFAULT_FACE, getFace } from "@amu/config";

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
  <path d="M34.6 40C34.4 18.8 44.8 6.6 60 6.6C75.2 6.6 85.6 18.8 85.4 40L85.6 50C86 56 86.6 62 86.6 68C86.6 76 87.4 84.6 86.4 88.6C85.6 91.8 81.6 92.2 79 90.4L74.4 87C76.6 78 76.4 66 75.8 56L44.2 56C43.6 66 43.4 78 45.6 87L41 90.4C38.4 92.2 34.4 91.8 33.6 88.6C32.6 84.6 33.4 76 33.4 68C33.4 62 34 56 34.4 50Z" fill="${HIJAB.base}"/>
  <path d="M36.6 60C35.8 71 36.4 81.4 38.4 88.4L44.2 86C42.4 78.6 42 69 42.6 58.6Z" fill="${HIJAB.shade}" opacity="0.8"/>
  <path d="M83.4 60C84.2 71 83.6 81.4 81.6 88.4L75.8 86C77.6 78.6 78 69 77.4 58.6Z" fill="${HIJAB.shade}" opacity="0.62"/>
  <path d="M38 70C37.6 77.4 38.2 84 39.8 88.6" stroke="${HIJAB.deep}" stroke-width="0.8" fill="none" opacity="0.28" stroke-linecap="round"/>
  <path d="M82 70C82.4 77.4 81.8 84 80.2 88.6" stroke="${HIJAB.deep}" stroke-width="0.8" fill="none" opacity="0.22" stroke-linecap="round"/>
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
  <path fill-rule="evenodd" d="M60 6.6C75.4 6.6 86.2 19.6 85.8 41L86 62C86.4 68.4 84.6 71.6 80.6 71.6L39.4 71.6C35.4 71.6 33.6 68.4 34 62L34.2 41C33.8 19.6 44.6 6.6 60 6.6Z${opening}" fill="${HIJAB.base}"/>
  <path d="${opening}" fill="none" stroke="${HIJAB.shade}" stroke-width="0.9" opacity="0.28"/>
  <path d="M60 21.5C50 21.5 40.2 24.6 38.4 33.8C40.2 24.6 50 21.5 60 21.5Z" fill="${HIJAB.deep}" opacity="0.25"/>
  <path d="M40.6 33.8C39 24.4 46.8 14.2 60 14.2C73.2 14.2 81 24.4 79.4 33.8C77.6 26.6 71.6 22.6 64 21.8C59.8 21.4 55.4 22.2 51.4 24.2C45.6 27 41.8 30.4 40.6 33.8Z" fill="${HIJAB.light}" opacity="0.6"/>
  <path d="M42.4 40C41.8 48.6 43.2 55.6 46.8 60.6" stroke="${HIJAB.deep}" stroke-width="0.9" fill="none" opacity="0.16" stroke-linecap="round"/>
  <path d="M77.6 40C78.2 48.6 76.8 55.6 73.2 60.6" stroke="${HIJAB.deep}" stroke-width="0.9" fill="none" opacity="0.13" stroke-linecap="round"/>
  <path d="M36.6 44C36 53 36.2 62 37.6 68" stroke="${HIJAB.shade}" stroke-width="1.2" fill="none" opacity="0.32" stroke-linecap="round"/>
  <path d="M83.4 44C84 53 83.8 62 82.4 68" stroke="${HIJAB.shade}" stroke-width="1.2" fill="none" opacity="0.26" stroke-linecap="round"/>`;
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
    case "crop":
      // Close crop: a clean skull outline, no side masses.
      return `
  <path d="M60 12.8C74 12.8 83.4 23 82.8 41.4C82.2 33.2 78.6 27.2 72.6 24.8C68.4 23.2 64.2 22.8 60 22.8C55.8 22.8 51.6 23.2 47.4 24.8C41.4 27.2 37.8 33.2 37.2 41.4C36.6 23 46 12.8 60 12.8Z" fill="${hairFill}"/>`;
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
    case "crop":
      return `
  <path d="M41.8 32C43.6 24 51.2 19.6 60 19.6C68.8 19.6 76.4 24 78.2 32C74 27.8 67.4 25.8 60 25.8C52.6 25.8 46 27.8 41.8 32Z" fill="${hairFill}"/>
  <path d="M40.8 32.6C40.4 34.8 40.4 37 40.8 38.8L43 38.2C42.6 36.4 42.6 34.6 43 32.8Z" fill="${hairFill}"/>
  <path d="M79.2 32.6C79.6 34.8 79.6 37 79.2 38.8L77 38.2C77.4 36.4 77.4 34.6 77 32.8Z" fill="${hairFill}"/>
  <path d="M45.8 25.2Q52.4 21.6 60 21.4" stroke="${p.hairLight}" stroke-width="1.5" fill="none" opacity="0.24" stroke-linecap="round"/>`;
  }
}

function capMarkup(config: AvatarConfig, p: Palette, capAllowed: boolean): string {
  if (!capAllowed || config.cap === "none") return "";
  // Near-black sherwanis need a lifted cap tone or the cap vanishes into the hair.
  const capBase = luminance(p.suit) < 0.16 ? "#312b3d" : p.suit;

  if (config.cap === "amu-cap") {
    // Sit the cap on the crown rather than pulling it down to the brows: a
    // shallow dome plus a narrow rim leaves a forehead, which is what makes it
    // read as a cap instead of a helmet.
    return `
  <g>
    <path d="M41 24.2C41 14.4 49.4 9.2 60 9.2C70.6 9.2 79 14.4 79 24.2Z" fill="${capBase}"/>
    <path d="M41 24.2C41 14.4 49.4 9.2 60 9.2C70.6 9.2 79 14.4 79 24.2C74.8 21.4 67.8 19.8 60 19.8C52.2 19.8 45.2 21.4 41 24.2Z" fill="${shade(capBase, -0.2)}" opacity="0.55"/>
    <path d="M60 9.6V23.2" stroke="${shade(capBase, 0.2)}" stroke-width="0.8" opacity="0.28"/>
    <path d="M46.8 14Q52.6 10.6 59 10.4" stroke="${shade(capBase, 0.34)}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.38"/>
    <path d="M40.8 23.4Q60 19.2 79.2 23.4L78.8 27.4Q60 23.4 41.2 27.4Z" fill="${p.accent}"/>
    <path d="M41.2 27.4Q60 23.4 78.8 27.4L78.7 28.6Q60 24.6 41.3 28.6Z" fill="${p.accentShade}" opacity="0.5"/>
    <circle cx="60" cy="18" r="1.9" fill="${p.accent}"/>
    <circle cx="60" cy="18" r="0.8" fill="${p.accentShade}"/>
  </g>`;
  }

  if (config.cap === "grad-cap") {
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

  return `
  <g>
    <path d="M37 27C36.6 15 46.8 7 60 7C73.2 7 83.4 15 83 27C75.2 21.8 66.8 19.6 60 19.6C53.2 19.6 44.8 21.8 37 27Z" fill="${p.accent}"/>
    <path d="M38.2 22.6Q51.6 11.4 60 11.4Q68.4 11.4 81.8 22.6" stroke="${p.accentLight}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M40.2 27.8Q52.8 17 60 17Q67.2 17 79.8 27.8" stroke="${p.accentShade}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.45"/>
    <path d="M43.8 32.4Q60 24.4 76.2 32.4" stroke="${p.accentShade}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.32"/>
    <path d="M81 20.6Q87.2 22.8 85.4 29.6Q84.2 33.6 79.8 31.6Q83.4 27 81 20.6Z" fill="${p.accentShade}" opacity="0.9"/>
    <path d="M40.8 29.6Q47 33.4 52.6 32" stroke="${p.accentShade}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.28"/>
  </g>`;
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
 * Everything that belongs behind the body — the fall of hair, the scarf's
 * tails, the neck — is rendered before the sherwani, so shoulders and stole
 * stay in front. Heads are shrunk a touch about the chin to keep the memoji
 * silhouette from swallowing the shoulders.
 */
const HEAD_SCALE = 0.94;
const HEAD_GROUP = `translate(60 64) scale(${HEAD_SCALE}) translate(-60 -64)`;

function neckMarkup(p: Palette): string {
  return `
  <path d="M53.2 55.6H66.8V66.2Q66.8 71 60 71Q53.2 71 53.2 66.2Z" fill="${p.skin}"/>
  <ellipse cx="60" cy="65.2" rx="6.6" ry="3.4" fill="${p.skinDeep}" opacity="0.26"/>
  <path d="M66.8 57.4V64.6" stroke="${p.skinShade}" stroke-width="2" fill="none" opacity="0.18"/>`;
}

function headBackMarkup(p: Palette, uid: string, style: AvatarFace): string {
  const hairFill = `url(#hair-${uid})`;
  if (style.id === "hijab") {
    return `<g transform="${HEAD_GROUP}">${hijabBack()}</g>`;
  }
  return `<g transform="${HEAD_GROUP}">${hairBack(style.id, p, hairFill)}${neckMarkup(p)}</g>`;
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
  // Long hair and the scarf cover the ears; short cuts leave them showing.
  const showEars = style.id === "swept" || style.id === "crop";

  const ears = showEars
    ? `
  <ellipse cx="37" cy="41" rx="2.9" ry="4.9" fill="${p.skinShade}"/>
  <ellipse cx="83" cy="41" rx="2.9" ry="4.9" fill="${p.skinShade}"/>
  <path d="M36.8 39.4Q35.6 40.6 36.4 43" stroke="${p.skinDeep}" stroke-width="0.9" fill="none" opacity="0.36" stroke-linecap="round"/>
  <path d="M83.2 39.4Q84.4 40.6 83.6 43" stroke="${p.skinDeep}" stroke-width="0.9" fill="none" opacity="0.22" stroke-linecap="round"/>`
    : "";

  return `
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
  </g>`;
}

/* ── Body ───────────────────────────────────────────────────── */

function stoleMarkup(p: Palette, enabled: boolean): string {
  if (!enabled) return "";
  return `
  <g>
    <path d="M47.2 67.4L55 69.6L52.4 106.2L44.6 104.6Z" fill="${p.accent}"/>
    <path d="M72.8 67.4L65 69.6L67.6 106.2L75.4 104.6Z" fill="${p.accent}"/>
    <path d="M47.2 67.4L55 69.6L55.5 72.6L47 70.2Z" fill="${p.accentShade}" opacity="0.5"/>
    <path d="M72.8 67.4L65 69.6L64.5 72.6L73 70.2Z" fill="${p.accentShade}" opacity="0.4"/>
    <path d="M49.4 70L50.6 69.8L48 105.4" stroke="${p.accentLight}" stroke-width="1.3" opacity="0.65"/>
    <path d="M70.6 70L69.4 69.8L72 105.4" stroke="${p.accentLight}" stroke-width="1.3" opacity="0.5"/>
    <path d="M53 69.8L52 69.6L49.4 105.8" stroke="${p.accentShade}" stroke-width="1.5" opacity="0.45"/>
    <path d="M67 69.8L68 69.6L70.6 105.8" stroke="${p.accentShade}" stroke-width="1.5" opacity="0.55"/>
    <path d="M44.8 105L43.9 109.2M47.2 105.4L46.4 109.6M49.6 105.8L48.8 110" stroke="${p.accentShade}" stroke-width="0.9" opacity="0.6"/>
    <path d="M75.2 105L76.1 109.2M72.8 105.4L73.6 109.6M70.4 105.8L71.2 110" stroke="${p.accentShade}" stroke-width="0.9" opacity="0.6"/>
  </g>`;
}

function pinMarkup(config: AvatarConfig, p: Palette): string {
  if (config.pin === "none") return "";
  return `
  <g>
    <circle cx="77.4" cy="80.6" r="3.9" fill="${p.accent}"/>
    <circle cx="77.4" cy="80.6" r="3.4" fill="none" stroke="${p.accentShade}" stroke-width="0.7" opacity="0.6"/>
    <text x="77.4" y="82" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="3.7" font-weight="700" fill="${p.accentShade}">${PIN_LETTER[config.pin]}</text>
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

  <!-- churidar: one wide silhouette, split only at the ankles -->
  <path d="M42.6 102Q60 98.6 77.4 102L78.4 141Q78.6 146 74 146L62.2 146Q60.2 146 60.2 143.6L60 140.8L59.8 143.6Q59.8 146 57.8 146L46 146Q41.4 146 41.6 141Z" fill="${p.pajama}" stroke="${p.pajamaShade}" stroke-width="1.1" stroke-opacity="0.6"/>
  <path d="M58.4 104Q58 122 58.4 141" stroke="${p.pajamaShade}" stroke-width="1.8" fill="none" opacity="0.42" stroke-linecap="round"/>
  <path d="M61.6 104Q62 122 61.6 141" stroke="${p.pajamaLight}" stroke-width="1.6" fill="none" opacity="0.55" stroke-linecap="round"/>
  <path d="M60 118V140.4" stroke="${p.pajamaShade}" stroke-width="0.9" fill="none" opacity="0.28"/>
  <path d="M45 106Q43 125 45.2 143.6" stroke="${p.pajamaShade}" stroke-width="1.4" fill="none" opacity="0.45" stroke-linecap="round"/>
  <path d="M75 106Q77 125 74.8 143.6" stroke="${p.pajamaShade}" stroke-width="1.4" fill="none" opacity="0.32" stroke-linecap="round"/>
  <path d="M68.8 105.6Q70 125 68.2 142.8" stroke="${p.pajamaLight}" stroke-width="1.5" fill="none" opacity="0.4" stroke-linecap="round"/>
  <path d="M51.2 105.6Q50.2 125 51.2 142.8" stroke="${p.pajamaLight}" stroke-width="1.5" fill="none" opacity="0.22" stroke-linecap="round"/>

  <!-- sleeves, outside the coat so the arms read as arms -->
  <path d="M48.6 68.8C41.8 69.8 37.6 73.6 36.4 79.4L33.6 98.2C33 102.8 35.4 105.2 38.8 104.8C41.6 104.4 43 102.2 43.2 99L44.8 77.8Z" fill="${p.suitShade}" stroke="${p.outline}" stroke-width="0.8" stroke-opacity="0.55"/>
  <path d="M71.4 68.8C78.2 69.8 82.4 73.6 83.6 79.4L86.4 98.2C87 102.8 84.6 105.2 81.2 104.8C78.4 104.4 77 102.2 76.8 99L75.2 77.8Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.8" stroke-opacity="0.5"/>
  <path d="M80.8 71.6Q85 77.6 85.6 84.6L86.2 95.4Q86.6 100.6 82.6 101.4L78.4 102L79.4 95.6Z" fill="${p.suitLight}" opacity="0.26"/>
  <path d="M45.4 70.8Q39.4 74.4 37.4 80.8" stroke="${p.suitLight}" stroke-width="1.4" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M33.8 98.2Q35.8 102.2 39.8 102" stroke="${p.outline}" stroke-width="1.1" fill="none" opacity="0.45" stroke-linecap="round"/>
  <path d="M86.2 98.2Q84.2 102.2 80.2 102" stroke="${p.outline}" stroke-width="1.1" fill="none" opacity="0.4" stroke-linecap="round"/>

  <!-- sherwani: knee-length coat -->
  <path d="M52.2 68.4L67.8 68.4C74.2 69 79.2 72.8 81 78.8L82.6 108.2C82.9 111 80.2 112.4 77.2 112.4H42.8C39.8 112.4 37.1 111 37.4 108.2L39 78.8C40.8 72.8 45.8 69 52.2 68.4Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.9" stroke-opacity="0.55"/>

  <!-- coat shading: shadowed left, lit right -->
  <path d="M52.2 68.4C45.8 69 40.8 72.8 39 78.8L37.4 108.2C37.1 111 39.8 112.4 42.8 112.4H49.6Z" fill="${p.suitShade}" opacity="${p.lightSuit ? "0.5" : "0.36"}"/>
  <path d="M71.2 68.8C77.2 70.2 80.8 73.6 82.2 79.4L82.6 108.2C82.9 111 80.2 112.4 77.2 112.4H73.2Z" fill="${p.suitLight}" opacity="${p.lightSuit ? "0.1" : "0.18"}"/>

  <!-- stand collar, kept low so the neck still shows -->
  <path d="M52.6 63.8Q60 61.6 67.4 63.8L67.2 67Q60 64.8 52.8 67Z" fill="${p.suit}" stroke="${p.outline}" stroke-width="0.7" stroke-opacity="0.45"/>
  <path d="M52.8 64.2Q60 62.1 67.2 64.2" stroke="${p.suitLight}" stroke-width="0.9" fill="none" opacity="0.45"/>

  <path d="M50.8 68.6Q45.6 70.6 43.4 75" stroke="${p.outline}" stroke-width="1" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M69.2 68.6Q74.4 70.6 76.6 75" stroke="${p.outline}" stroke-width="1" fill="none" opacity="0.24" stroke-linecap="round"/>

  <!-- cream inner kurta showing at the coat's opening -->
  <path d="M52.2 66.2L67.8 66.2L60 81Z" fill="${p.inner}" stroke="${p.innerShade}" stroke-width="0.6" stroke-opacity="0.4"/>
  <path d="M60 67.6V80" stroke="${p.innerShade}" stroke-width="0.7" opacity="0.28"/>
  <path d="M52.2 66.2L60.2 81.4" stroke="${p.suitDeep}" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
  <path d="M67.8 66.2L59.8 81.4" stroke="${p.suitDeep}" stroke-width="3" opacity="0.38" stroke-linecap="round"/>
  <path d="M52.4 66.4L60 81" stroke="${p.accent}" stroke-width="1.1" fill="none" opacity="0.7" stroke-linecap="round"/>
  <path d="M67.6 66.4L60 81" stroke="${p.accent}" stroke-width="1.1" fill="none" opacity="0.52" stroke-linecap="round"/>

  <!-- placket, buttons, hem -->
  <path d="M57.9 81H62.1V112H57.9Z" fill="${p.suitDeep}" opacity="0.45"/>
  <path d="M57.9 81V112" stroke="${p.suitLight}" stroke-width="0.8" opacity="0.26"/>
  <circle cx="60" cy="89" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="95.5" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="103" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="110.5" r="1.3" fill="${p.accent}" stroke="${p.accentShade}" stroke-width="0.4"/>
  <path d="M39.2 108.8Q60 113 80.8 108.8" stroke="${p.suitDeep}" stroke-width="1.5" fill="none" opacity="0.32"/>
  <path d="M38.6 111Q60 115.2 81.4 111" stroke="${p.suitLight}" stroke-width="1" fill="none" opacity="0.14"/>

  <!-- hands: a soft mitten with a thumb crease -->
  <path d="M34.2 101.6C33 105.4 33 110.6 34.8 113.2C37 116.2 40.8 115.6 41.8 111.8C42.4 109 42 105 41.2 102Z" fill="${p.skin}" stroke="${p.skinDeep}" stroke-width="0.7" stroke-opacity="0.4"/>
  <path d="M85.8 101.6C87 105.4 87 110.6 85.2 113.2C83 116.2 79.2 115.6 78.2 111.8C77.6 109 78 105 78.8 102Z" fill="${p.skin}" stroke="${p.skinDeep}" stroke-width="0.7" stroke-opacity="0.3"/>
  <path d="M34.6 104.8Q37.4 106 39.4 104.4" stroke="${p.skinDeep}" stroke-width="0.85" fill="none" opacity="0.32" stroke-linecap="round"/>
  <path d="M85.4 104.8Q82.6 106 80.6 104.4" stroke="${p.skinDeep}" stroke-width="0.85" fill="none" opacity="0.24" stroke-linecap="round"/>
  <path d="M36 111.6Q38.6 112.4 40.6 111" stroke="${p.skinDeep}" stroke-width="0.8" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M84 111.6Q81.4 112.4 79.4 111" stroke="${p.skinDeep}" stroke-width="0.8" fill="none" opacity="0.16" stroke-linecap="round"/>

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
