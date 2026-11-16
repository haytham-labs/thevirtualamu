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
 * The drawing is deliberately front-facing and softly lit from the right, in
 * the same light direction as the campus buildings, so the character belongs
 * to the map rather than looking pasted onto it.
 */

import type { AvatarConfig, PinStyle } from "@amu/config";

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

/** Stable id stem so several avatars on one page keep separate gradients. */
function idStem(config: AvatarConfig): string {
  const source = [
    config.skin,
    config.hair,
    config.sherwani,
    config.pajama,
    config.accent,
    config.cap,
    config.pin,
    config.stole ? "stole" : "",
    config.spectacles ? "specs" : "",
  ].join("|");
  let hash = 5381;
  for (let i = 0; i < source.length; i += 1) {
    hash = ((hash << 5) + hash + source.charCodeAt(i)) >>> 0;
  }
  return `av${hash.toString(36)}`;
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

export interface AvatarArtOptions {
  /** Accessible name for the rendered SVG. */
  title?: string;
  /** Extra class applied to the root `<svg>` (Tailwind sizing, etc.). */
  className?: string;
  /** Draw the soft contact shadow under the feet. */
  shadow?: boolean;
}

/**
 * Render the avatar as a standalone SVG string. Deterministic: same config
 * always produces the same markup and gradient ids.
 */
export function avatarSvgMarkup(config: AvatarConfig, options: AvatarArtOptions = {}): string {
  const { title = "Alig avatar", className, shadow = true } = options;
  const id = idStem(config);

  const skin = config.skin;
  const skinLight = shade(skin, 0.14);
  const skinDark = shade(skin, -0.14);
  const skinDeep = shade(skin, -0.28);

  const hair = config.hair;
  const hairLight = shade(hair, 0.18);
  const hairDark = shade(hair, -0.22);

  const suit = config.sherwani;
  // A black sherwani needs a slightly lifted cap colour or it disappears.
  const capBase = luminance(suit) < 0.14 ? "#272232" : suit;
  const suitLight = shade(suit, 0.1);
  const suitDark = shade(suit, -0.2);
  const capLight = shade(capBase, 0.1);
  const capDark = shade(capBase, -0.28);

  const accent = config.accent;
  const accentLight = shade(accent, 0.16);
  const accentDark = shade(accent, -0.2);

  const pajama = config.pajama;
  const pajamaLight = shade(pajama, 0.06);
  const pajamaDark = shade(pajama, -0.14);

  const torsoPath =
    "M52.6 56.4 C45 56.4 38.4 60.6 35.6 67.6 L33.4 106.4 Q32.8 113.6 40 113.6 L80 113.6 Q87.2 113.6 86.6 106.4 L84.4 67.6 C81.6 60.6 75 56.4 67.4 56.4 Z";

  const cap =
    config.cap === "amu-cap"
      ? `
    <g>
      <path d="M44.8 17.4 Q50 10.2 60 10.2 Q70 10.2 75.2 17.4 L76.6 26.6 Q60 23 43.4 26.6 Z" fill="url(#${id}-cap)"/>
      <path d="M48.8 13.4 Q54.4 10.6 61.6 11" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" fill="none" opacity="0.16"/>
      <path d="M60 10.8 L60 23.2" stroke="${capDark}" stroke-width="0.9" opacity="0.35"/>
      <path d="M43.4 26.6 Q60 23 76.6 26.6 L76.3 30.2 Q60 26.6 43.7 30.2 Z" fill="url(#${id}-accent)"/>
      <path d="M43.7 30.2 Q60 26.6 76.3 30.2 L76.1 31.4 Q60 27.8 43.9 31.4 Z" fill="${accentDark}" opacity="0.45"/>
      <circle cx="60" cy="21.4" r="2.4" fill="${accent}"/>
      <circle cx="60" cy="21.4" r="1.05" fill="${capDark}"/>
      <circle cx="60" cy="21.4" r="2.4" fill="none" stroke="${accentLight}" stroke-width="0.5" opacity="0.7"/>
    </g>`
      : config.cap === "grad-cap"
        ? `
    <g>
      <path d="M45.6 20.6 Q60 15.4 74.4 20.6 L74.4 26.8 Q60 23.6 45.6 26.8 Z" fill="#1b1620"/>
      <path d="M60 8.6 L86.4 17.2 L60 25.8 L33.6 17.2 Z" fill="url(#${id}-board)"/>
      <path d="M60 8.6 L86.4 17.2 L60 25.8 L33.6 17.2 Z" fill="none" stroke="#0f0c12" stroke-width="0.7" opacity="0.8"/>
      <path d="M60 8.6 L86.4 17.2 L60 17.6 L33.6 17.2 Z" fill="#ffffff" opacity="0.05"/>
      <circle cx="60" cy="17.2" r="1.8" fill="${accent}"/>
      <circle cx="60" cy="17.2" r="0.7" fill="${capDark}"/>
      <path d="M85 19.2 Q88.8 22.4 87.7 28.6" stroke="${accent}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <circle cx="87.7" cy="29.4" r="1.7" fill="${accent}"/>
    </g>`
        : config.cap === "turban"
          ? `
    <g>
      <ellipse cx="60" cy="21.6" rx="20.6" ry="10.8" fill="url(#${id}-accent)"/>
      <path d="M40.6 24.4 Q52 16.4 60 16.4 Q68 16.4 79.4 24.4" stroke="${accentDark}" stroke-width="2.8" fill="none" opacity="0.45" stroke-linecap="round"/>
      <path d="M42.4 28.2 Q52 21.4 60 21.4 Q68 21.4 77.6 28.2" stroke="${accentDark}" stroke-width="2.1" fill="none" opacity="0.35" stroke-linecap="round"/>
      <path d="M46.4 14.6 Q53.4 10.8 60 10.8 Q66.6 10.8 73.6 14.6" stroke="${accentLight}" stroke-width="2.3" fill="none" opacity="0.55" stroke-linecap="round"/>
      <path d="M77.6 21.4 Q83 21.8 81.8 27.6 Q81.1 30.8 77.8 30.2 Q80 27.2 77.6 21.4 Z" fill="${accentDark}" opacity="0.7"/>
    </g>`
          : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${escapeAttr(title)}" preserveAspectRatio="xMidYMid meet"${className ? ` class="${escapeAttr(className)}"` : ""}>
  <defs>
    <radialGradient id="${id}-shadow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#1a0f0c" stop-opacity="0.34"/>
      <stop offset="65%" stop-color="#1a0f0c" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#1a0f0c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-face" cx="0.64" cy="0.28" r="0.9">
      <stop offset="0%" stop-color="${skinLight}"/>
      <stop offset="58%" stop-color="${skin}"/>
      <stop offset="100%" stop-color="${skinDark}"/>
    </radialGradient>
    <linearGradient id="${id}-skin" x1="0.2" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${skinLight}"/>
      <stop offset="100%" stop-color="${skinDark}"/>
    </linearGradient>
    <linearGradient id="${id}-hair" x1="0.15" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${hair}"/>
      <stop offset="55%" stop-color="${hairLight}"/>
      <stop offset="100%" stop-color="${hairDark}"/>
    </linearGradient>
    <linearGradient id="${id}-suit" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${suitLight}"/>
      <stop offset="45%" stop-color="${suit}"/>
      <stop offset="100%" stop-color="${suitDark}"/>
    </linearGradient>
    <linearGradient id="${id}-pajama" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${pajamaLight}"/>
      <stop offset="60%" stop-color="${pajama}"/>
      <stop offset="100%" stop-color="${pajamaDark}"/>
    </linearGradient>
    <linearGradient id="${id}-accent" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${accentLight}"/>
      <stop offset="55%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="${accentDark}"/>
    </linearGradient>
    <linearGradient id="${id}-cap" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="${capLight}"/>
      <stop offset="100%" stop-color="${capDark}"/>
    </linearGradient>
    <linearGradient id="${id}-board" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="#2c2434"/>
      <stop offset="100%" stop-color="#151119"/>
    </linearGradient>
    <linearGradient id="${id}-sideShade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#150d0a" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#150d0a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-rim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.14"/>
    </linearGradient>
    <clipPath id="${id}-torsoClip"><path d="${torsoPath}"/></clipPath>
  </defs>

  ${shadow ? `<ellipse cx="60" cy="150.5" rx="31" ry="7" fill="url(#${id}-shadow)"/>` : ""}

  <!-- shoes -->
  <ellipse cx="49" cy="148.2" rx="8.4" ry="3.7" fill="#2c211c"/>
  <ellipse cx="71" cy="148.2" rx="8.4" ry="3.7" fill="#2c211c"/>
  <ellipse cx="47.4" cy="147" rx="5.2" ry="1.5" fill="#5a4436" opacity="0.55"/>
  <ellipse cx="69.4" cy="147" rx="5.2" ry="1.5" fill="#5a4436" opacity="0.55"/>

  <!-- churidar / pajama -->
  <path d="M40.5 98 Q60 94.6 79.5 98 L83.4 140 Q84 147.8 76.4 147.8 L64.2 147.8 Q61.2 147.8 61.2 144.2 L60 112 L58.8 144.2 Q58.8 147.8 55.8 147.8 L43.6 147.8 Q36 147.8 36.6 140 Z" fill="url(#${id}-pajama)"/>
  <path d="M60 112 L61.2 144.2 Q61.2 147.8 64.2 147.8 L64.4 147.8 L62.8 147.4 Q62.2 146.6 62.2 144.2 Z" fill="${pajamaDark}" opacity="0.4"/>
  <path d="M60.4 113.6 L61.4 144.4" stroke="${pajamaDark}" stroke-width="1.5" fill="none" opacity="0.35" stroke-linecap="round"/>
  <path d="M59.6 113.6 L58.6 144.4" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.18" stroke-linecap="round"/>
  <path d="M45.4 105 Q44.2 123 46.2 143.4" stroke="${pajamaDark}" stroke-width="1.1" fill="none" opacity="0.35" stroke-linecap="round"/>
  <path d="M74.6 105 Q75.8 123 73.8 143.4" stroke="${pajamaDark}" stroke-width="1.1" fill="none" opacity="0.35" stroke-linecap="round"/>
  <path d="M52.4 107 Q51.6 125 52.6 143.6" stroke="#ffffff" stroke-width="1.5" fill="none" opacity="0.16" stroke-linecap="round"/>
  <path d="M37.4 140.4 Q47 144.2 58.4 143.4" stroke="${pajamaDark}" stroke-width="1.7" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M61.6 143.4 Q73 144.2 82.6 140.4" stroke="${pajamaDark}" stroke-width="1.7" fill="none" opacity="0.3" stroke-linecap="round"/>

  <!-- neck (behind the collar) -->
  <path d="M53.4 48.2 H66.6 V58.6 Q66.6 63.2 60 63.2 Q53.4 63.2 53.4 58.6 Z" fill="url(#${id}-skin)"/>
  <ellipse cx="60" cy="55.2" rx="7.2" ry="4.4" fill="${skinDeep}" opacity="0.3"/>

  <!-- sleeves -->
  <path d="M40.2 63 C33 65.6 28.4 71.2 27.4 79.2 L26.2 101 Q25.6 109.6 32 110.4 Q38.4 111.2 39.4 103.4 L41.2 82 Z" fill="url(#${id}-suit)"/>
  <path d="M79.8 63 C87 65.6 91.6 71.2 92.6 79.2 L93.8 101 Q94.4 109.6 88 110.4 Q81.6 111.2 80.6 103.4 L78.8 82 Z" fill="url(#${id}-suit)"/>
  <path d="M86 68 Q91 74 91.4 84 L92 99 Q92.4 107 87.8 108 L82 108.6 L84.6 81 Z" fill="#0d0908" opacity="0.14"/>
  <path d="M27.2 100.4 Q32.6 103.4 39.1 101" stroke="${accent}" stroke-width="2" fill="none" opacity="0.5" stroke-linecap="round"/>
  <path d="M92.8 100.4 Q87.4 103.4 80.9 101" stroke="${accent}" stroke-width="2" fill="none" opacity="0.5" stroke-linecap="round"/>
  <path d="M40 64.4 Q34.6 68 31.6 74.6" stroke="${suitLight}" stroke-width="1.6" fill="none" opacity="0.3" stroke-linecap="round"/>

  <!-- sherwani -->
  <path d="${torsoPath}" fill="url(#${id}-suit)"/>
  <g clip-path="url(#${id}-torsoClip)">
    <rect x="33" y="56" width="24" height="58" fill="url(#${id}-sideShade)"/>
    <rect x="78" y="56" width="10" height="58" fill="url(#${id}-rim)"/>
    <path d="M47.6 56 Q43 58 40.6 62" stroke="${suitLight}" stroke-width="1.4" fill="none" opacity="0.25"/>
    <path d="M72.4 56 Q77 58 79.4 62" stroke="${suitLight}" stroke-width="1.4" fill="none" opacity="0.35"/>
  </g>
  <path d="M58.4 58.4 H61.6 V113.2 H58.4 Z" fill="${suitDark}" opacity="0.5"/>
  <path d="M60.1 59 V112.6" stroke="${suitLight}" stroke-width="0.9" opacity="0.22"/>
  <circle cx="60" cy="72" r="1.15" fill="${accent}" stroke="${accentDark}" stroke-width="0.4"/>
  <circle cx="60" cy="83" r="1.15" fill="${accent}" stroke="${accentDark}" stroke-width="0.4"/>
  <circle cx="60" cy="94" r="1.15" fill="${accent}" stroke="${accentDark}" stroke-width="0.4"/>
  <circle cx="60" cy="105" r="1.15" fill="${accent}" stroke="${accentDark}" stroke-width="0.4"/>

  <!-- collar -->
  <path d="M52.6 56.8 Q60 59.8 67.4 56.8 L66.6 62.4 Q60 65.2 53.4 62.4 Z" fill="${suitDark}"/>
  <path d="M53.2 57.4 Q60 60.2 66.8 57.4" stroke="${accent}" stroke-width="0.9" fill="none" opacity="0.55"/>
  <path d="M53.6 62.2 Q60 64.8 66.4 62.2" stroke="${suitLight}" stroke-width="1" fill="none" opacity="0.3"/>

  <!-- hands -->
  <rect x="28.1" y="105.4" width="8.8" height="9.8" rx="4.4" fill="url(#${id}-skin)"/>
  <rect x="83.1" y="105.4" width="8.8" height="9.8" rx="4.4" fill="url(#${id}-skin)"/>
  <path d="M29.4 108.6 Q32.4 110.2 35.4 108.6" stroke="${skinDeep}" stroke-width="0.8" fill="none" opacity="0.35"/>
  <path d="M84.6 108.6 Q87.6 110.2 90.6 108.6" stroke="${skinDeep}" stroke-width="0.8" fill="none" opacity="0.35"/>

  ${
    config.stole
      ? `
  <!-- stole -->
  <path d="M48.2 60.8 L54.8 62 L49.9 108.4 L43.6 107.2 Z" fill="url(#${id}-accent)"/>
  <path d="M71.8 60.8 L65.2 62 L70.1 108.4 L76.4 107.2 Z" fill="url(#${id}-accent)"/>
  <path d="M49.4 62.4 L45.4 107" stroke="${accentLight}" stroke-width="1.1" opacity="0.55"/>
  <path d="M70.6 62.4 L74.6 107" stroke="${accentLight}" stroke-width="1.1" opacity="0.55"/>
  <path d="M52.6 62.8 L48.6 107.6" stroke="${accentDark}" stroke-width="1.2" opacity="0.45"/>
  <path d="M67.4 62.8 L71.4 107.6" stroke="${accentDark}" stroke-width="1.2" opacity="0.45"/>
  <path d="M46.4 107.2 L45.2 111.4 M48.4 107.6 L47.4 111.8 M50.4 108 L49.6 112.2" stroke="${accentDark}" stroke-width="0.9" opacity="0.55"/>
  <path d="M73.6 107.2 L74.8 111.4 M71.6 107.6 L72.6 111.8 M69.6 108 L70.4 112.2" stroke="${accentDark}" stroke-width="0.9" opacity="0.55"/>`
      : ""
  }

  <!-- ears -->
  <ellipse cx="43.9" cy="39.4" rx="2.9" ry="4.1" fill="${skinDark}"/>
  <ellipse cx="76.1" cy="39.4" rx="2.9" ry="4.1" fill="${skinDark}"/>

  <!-- face -->
  <path d="M60 19.8 C68.6 19.8 76 26.4 76 35.6 C76 42.4 73.4 49 68.8 53.8 C66 56.6 63 58.4 60 58.4 C57 58.4 54 56.6 51.2 53.8 C46.6 49 44 42.4 44 35.6 C44 26.4 51.4 19.8 60 19.8 Z" fill="url(#${id}-face)"/>
  <path d="M46.8 43.2 C48.4 51 53.4 56.2 60 57.4 C56.8 55.6 53.4 52.4 51.4 47.6 Z" fill="${skinDark}" opacity="0.35"/>
  <path d="M70.8 47.6 C69.6 51.4 67.4 54.4 64.6 56.2 Q68.6 55.6 71.4 52.4 Z" fill="#ffffff" opacity="0.1"/>

  <!-- hair -->
  <path d="M44.1 37.4 C43.4 27 49.4 19.4 60 19.4 C70.6 19.4 76.6 27 75.9 37.4 C74.8 33.4 72.4 31 69.4 29.6 C66.4 28.2 63.2 27.8 60 27.8 C55.8 27.8 51.6 28.9 48.6 31.3 C46.5 33 45 35.1 44.1 37.4 Z" fill="url(#${id}-hair)"/>
  <path d="M50.4 25.2 Q57.6 21.6 65.4 22.8" stroke="#ffffff" stroke-width="1.9" fill="none" opacity="0.12" stroke-linecap="round"/>
  <path d="M44.2 35.8 Q44.6 40.6 46.6 42.6 L46.2 36.2 Z" fill="${hair}"/>
  <path d="M75.8 35.8 Q75.4 40.6 73.4 42.6 L73.8 36.2 Z" fill="${hair}"/>

  <!-- brows -->
  <path d="M50.4 33.2 Q53.8 31.1 57 32.8" stroke="${hairDark}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M69.6 33.2 Q66.2 31.1 63 32.8" stroke="${hairDark}" stroke-width="1.5" fill="none" stroke-linecap="round"/>

  <!-- eyes -->
  <ellipse cx="54" cy="38.7" rx="3.15" ry="2.5" fill="#fbf5ec"/>
  <ellipse cx="66" cy="38.7" rx="3.15" ry="2.5" fill="#fbf5ec"/>
  <circle cx="54.4" cy="38.8" r="1.55" fill="#3a2a22"/>
  <circle cx="65.6" cy="38.8" r="1.55" fill="#3a2a22"/>
  <circle cx="54.4" cy="38.8" r="0.78" fill="#171210"/>
  <circle cx="65.6" cy="38.8" r="0.78" fill="#171210"/>
  <circle cx="53.95" cy="38.35" r="0.44" fill="#ffffff" opacity="0.9"/>
  <circle cx="65.15" cy="38.35" r="0.44" fill="#ffffff" opacity="0.9"/>
  <path d="M50.9 37.9 Q54 35.6 57.1 37.9" stroke="#241814" stroke-width="0.9" fill="none" opacity="0.65"/>
  <path d="M62.9 37.9 Q66 35.6 69.1 37.9" stroke="#241814" stroke-width="0.9" fill="none" opacity="0.65"/>

  <!-- nose -->
  <path d="M60 38.2 C59.4 40.6 59 42.4 60.6 43.5" stroke="${skinDark}" stroke-width="1.25" fill="none" stroke-linecap="round"/>
  <ellipse cx="58.9" cy="43.3" rx="1.6" ry="0.8" fill="${skinDeep}" opacity="0.4"/>

  <!-- smile -->
  <path d="M55.4 48.8 Q60 52.4 64.6 48.8" stroke="#83473b" stroke-width="1.45" fill="none" stroke-linecap="round" opacity="0.85"/>
  <path d="M56.8 50.5 Q60 52.2 63.2 50.5" stroke="#ffffff" stroke-width="1.1" fill="none" opacity="0.2" stroke-linecap="round"/>
  <path d="M54.4 47.6 Q54.8 49.4 55.4 49.8" stroke="${skinDark}" stroke-width="0.8" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M65.6 47.6 Q65.2 49.4 64.6 49.8" stroke="${skinDark}" stroke-width="0.8" fill="none" opacity="0.3" stroke-linecap="round"/>

  <!-- jaw shadow, not a beard: keeps every face looking groomed -->
  <path d="M47.4 43.8 C49.2 51.4 54 56 60 56 C66 56 70.8 51.4 72.6 43.8 C70.8 50.4 66.2 54 60 54 C53.8 54 49.2 50.4 47.4 43.8 Z" fill="${hair}" opacity="0.16"/>
  <ellipse cx="49.6" cy="44.4" rx="3.6" ry="2.1" fill="#c9614f" opacity="0.09"/>
  <ellipse cx="70.4" cy="44.4" rx="3.6" ry="2.1" fill="#c9614f" opacity="0.09"/>

  ${
    config.spectacles
      ? `
  <!-- spectacles -->
  <g fill="none" stroke="#2a211c" stroke-width="1.2" opacity="0.9">
    <rect x="49.4" y="34.6" width="9.4" height="7.4" rx="3.3"/>
    <rect x="61.2" y="34.6" width="9.4" height="7.4" rx="3.3"/>
    <path d="M58.8 38.2 Q60 37.2 61.2 38.2"/>
    <path d="M49.4 38.1 L44.6 37.6"/>
    <path d="M70.6 38.1 L75.4 37.6"/>
  </g>
  <rect x="49.8" y="35" width="8.6" height="6.6" rx="3" fill="#eaf2f5" opacity="0.12"/>`
      : ""
  }

  ${cap}

  ${
    config.pin !== "none"
      ? `
  <!-- department pin -->
  <g>
    <circle cx="73.2" cy="80" r="3.9" fill="${accent}"/>
    <circle cx="73.2" cy="80" r="2.5" fill="none" stroke="${accentDark}" stroke-width="0.65" opacity="0.8"/>
    <text x="73.2" y="81.3" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="3.5" font-weight="700" fill="${accentDark}">${PIN_LETTER[config.pin]}</text>
  </g>`
      : ""
  }
</svg>`;
}

/** Data URI for Phaser / `<img>` use. */
export function avatarDataUri(config: AvatarConfig): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSvgMarkup(config))}`;
}
