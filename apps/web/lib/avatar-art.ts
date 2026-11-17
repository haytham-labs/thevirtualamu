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
 * Art direction: flat vector illustration in the spirit of the Alohe avatar
 * sets — one bold silhouette, a big friendly head, minimal facial detail and
 * no gradients. The sherwani is drawn as an actual sherwani: stand collar, a
 * cream inner kurta showing at the neck, gold piping, knee-length coat. Arms
 * hang outside the coat so they read as arms at a glance, and every major
 * shape carries a thin contour so the drawing stays crisp at 350 px in the
 * customiser while still reading at 28 px in the HUD. Light comes from the
 * right, like the campus buildings.
 *
 * Portraits (`config.face`) replace only the head: the prepared memoji image is
 * dropped in above the collar, and the neck and hands are tinted to match it.
 * Everything below the collar is still drawn here, so an Alig's sherwani,
 * pyjama, stole and pin are identical whether they picked a portrait or not.
 */

import type { AvatarConfig, PinStyle } from "@amu/config";
import { getFace } from "@amu/config";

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
  /**
   * Resolved URL for the portrait. React leaves this unset and the public path
   * is used directly; Phaser passes a data URI, because an SVG loaded as an
   * image cannot fetch external files.
   */
  faceHref?: string;
}

/**
 * Render the avatar as a standalone SVG string. Deterministic and defs-free,
 * so any number of avatars can share a page (or a Phaser texture cache)
 * without id collisions.
 */
export function avatarSvgMarkup(config: AvatarConfig, options: AvatarArtOptions = {}): string {
  const { title = "Alig avatar", className, shadow = true } = options;

  const face = getFace(config.face);
  const faceHref = face ? (options.faceHref ?? face.src) : undefined;
  const portrait =
    face && faceHref
      ? {
          ...face,
          href: faceHref,
          width: face.height * face.aspect,
          x: 60 - (face.height * face.aspect) / 2,
          y: face.bottom - face.height,
        }
      : undefined;

  // The portrait already carries a face, hair, glasses and its own skin. The
  // body is recoloured to the portrait's tone so neck and hands match.
  const skin = portrait ? portrait.skin : config.skin;
  const skinLight = shade(skin, 0.12);
  const skinShade = shade(skin, -0.15);
  const skinDeep = shade(skin, -0.32);

  const hair = config.hair;
  const hairLight = shade(hair, 0.18);
  const hairShade = shade(hair, -0.28);

  const suit = config.sherwani;
  // A near-black sherwani needs a lifted cap tone or the cap vanishes into the
  // hair behind it.
  const capBase = luminance(suit) < 0.16 ? "#312b3d" : suit;
  const suitLight = shade(suit, 0.12);
  const suitShade = shade(suit, -0.24);
  const suitDeep = shade(suit, -0.42);
  // Cream sherwanis need a heavier contour and a deeper shadow side, or the
  // coat dissolves into ivory pyjamas on an ivory page.
  const lightSuit = luminance(suit) > 0.6;
  const outline = shade(suit, lightSuit ? -0.46 : -0.56);

  const accent = config.accent;
  const accentLight = shade(accent, 0.16);
  const accentShade = shade(accent, -0.28);

  const pajama = config.pajama;
  const pajamaLight = shade(pajama, 0.08);
  const pajamaShade = shade(pajama, -0.2);

  // The kurta collar showing inside the sherwani. Derived from the pajama so a
  // charcoal-pyjama avatar doesn't get a random cream flash.
  const inner = luminance(pajama) < 0.4 ? shade(pajama, 0.14) : pajama;
  const innerShade = shade(inner, -0.16);

  const shoe = "#2a211d";
  const shoeLight = "#5c463a";

  /* ── Headwear ─────────────────────────────────────────────── */

  // A portrait already has hair and headwear of its own.
  const capStyle = portrait ? "none" : config.cap;

  const cap =
    capStyle === "amu-cap"
      ? `
  <g>
    <path d="M41.4 23C41.4 11.8 49.6 5 60 5C70.4 5 78.6 11.8 78.6 23Z" fill="${capBase}"/>
    <path d="M41.4 23C41.4 11.8 49.6 5 60 5C70.4 5 78.6 11.8 78.6 23C74.4 20.4 67.6 19 60 19C52.4 19 45.6 20.4 41.4 23Z" fill="${shade(capBase, -0.18)}" opacity="0.5"/>
    <path d="M60 5.6V22.6" stroke="${shade(capBase, 0.22)}" stroke-width="0.9" opacity="0.4"/>
    <path d="M47.2 9.8Q53 6.4 59.4 6.2" stroke="${shade(capBase, 0.32)}" stroke-width="1.7" stroke-linecap="round" fill="none" opacity="0.45"/>
    <path d="M41 22.6Q60 18.4 79 22.6L78.8 27.2Q60 23 41.2 27.2Z" fill="${accent}"/>
    <path d="M41.2 27.2Q60 23 78.8 27.2L78.7 28.4Q60 24.2 41.3 28.4Z" fill="${accentShade}" opacity="0.55"/>
    <circle cx="60" cy="17.6" r="2.1" fill="${accent}"/>
    <circle cx="60" cy="17.6" r="0.9" fill="${accentShade}"/>
  </g>`
      : capStyle === "grad-cap"
        ? `
  <g>
    <path d="M43.6 19.4Q60 13.4 76.4 19.4L76.4 26.8Q60 21.8 43.6 26.8Z" fill="${capBase}"/>
    <path d="M43.6 24.4Q60 20.4 76.4 24.4L76.4 26.8Q60 22.8 43.6 26.8Z" fill="${suitDeep}" opacity="0.55"/>
    <path d="M60 4.6L89.8 14.2L60 23.8L30.2 14.2Z" fill="${capBase}"/>
    <path d="M60 4.6L89.8 14.2L60 23.8Z" fill="${shade(capBase, -0.16)}"/>
    <path d="M60 4.6L89.8 14.2L60 23.8L30.2 14.2Z" fill="none" stroke="${shade(capBase, -0.45)}" stroke-width="0.7" opacity="0.5"/>
    <path d="M60 4.6L30.2 14.2L60 15.8L89.8 14.2Z" fill="#ffffff" opacity="0.08"/>
    <circle cx="60" cy="14.2" r="1.7" fill="${accent}"/>
    <circle cx="60" cy="14.2" r="0.7" fill="${accentShade}"/>
    <path d="M87.6 16Q91.6 19.4 90.2 26.4" stroke="${accent}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="90.2" cy="27.4" r="1.9" fill="${accent}"/>
    <circle cx="90.2" cy="27.4" r="2.7" fill="none" stroke="${accentShade}" stroke-width="0.5" opacity="0.55"/>
  </g>`
        : capStyle === "turban"
          ? `
  <g>
    <path d="M37.8 25.8C37.4 14.6 47.2 7.2 60 7.2C72.8 7.2 82.6 14.6 82.2 25.8C74.8 21 66.8 18.8 60 18.8C53.2 18.8 45.2 21 37.8 25.8Z" fill="${accent}"/>
    <path d="M38.8 21.6Q51.8 10.8 60 10.8Q68.2 10.8 81.2 21.6" stroke="${accentLight}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M40.6 26.4Q52.8 16 60 16Q67.2 16 79.4 26.4" stroke="${accentShade}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.45"/>
    <path d="M43.8 30.8Q60 23 76.2 30.8" stroke="${accentShade}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.32"/>
    <path d="M80.6 19.8Q86.6 22 84.8 28.8Q83.6 32.6 79.4 30.6Q82.8 26.2 80.6 19.8Z" fill="${accentShade}" opacity="0.9"/>
    <path d="M40.8 28.2Q47 32 52.6 30.6" stroke="${accentShade}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.28"/>
  </g>`
          : "";

  /* ── Spectacles ───────────────────────────────────────────── */

  const specs = config.spectacles && !portrait
    ? `
  <g fill="none" stroke="#2b2320" stroke-width="1.2" stroke-linejoin="round" opacity="0.94">
    <rect x="46.4" y="34" width="11.2" height="9.4" rx="4.1"/>
    <rect x="62.4" y="34" width="11.2" height="9.4" rx="4.1"/>
    <path d="M57.6 38Q60 36.6 62.4 38"/>
    <path d="M46.4 37.4L41.6 36.8"/>
    <path d="M73.6 37.4L78.4 36.8"/>
  </g>
  <rect x="46.8" y="34.4" width="10.4" height="8.6" rx="3.7" fill="#f3f7f8" opacity="0.14"/>
  <rect x="62.8" y="34.4" width="10.4" height="8.6" rx="3.7" fill="#f3f7f8" opacity="0.14"/>`
    : "";

  /* ── Stole ────────────────────────────────────────────────── */

  const stole = config.stole
    ? `
  <g>
    <path d="M47.2 67.4L55 69.6L52.4 106.2L44.6 104.6Z" fill="${accent}"/>
    <path d="M72.8 67.4L65 69.6L67.6 106.2L75.4 104.6Z" fill="${accent}"/>
    <path d="M47.2 67.4L55 69.6L55.5 72.6L47 70.2Z" fill="${accentShade}" opacity="0.5"/>
    <path d="M72.8 67.4L65 69.6L64.5 72.6L73 70.2Z" fill="${accentShade}" opacity="0.4"/>
    <path d="M49.4 70L50.6 69.8L48 105.4" stroke="${accentLight}" stroke-width="1.3" opacity="0.65"/>
    <path d="M70.6 70L69.4 69.8L72 105.4" stroke="${accentLight}" stroke-width="1.3" opacity="0.5"/>
    <path d="M53 69.8L52 69.6L49.4 105.8" stroke="${accentShade}" stroke-width="1.5" opacity="0.45"/>
    <path d="M67 69.8L68 69.6L70.6 105.8" stroke="${accentShade}" stroke-width="1.5" opacity="0.55"/>
    <path d="M44.8 105L43.9 109.2M47.2 105.4L46.4 109.6M49.6 105.8L48.8 110" stroke="${accentShade}" stroke-width="0.9" opacity="0.6"/>
    <path d="M75.2 105L76.1 109.2M72.8 105.4L73.6 109.6M70.4 105.8L71.2 110" stroke="${accentShade}" stroke-width="0.9" opacity="0.6"/>
  </g>`
    : "";

  /* ── Department pin ───────────────────────────────────────── */

  const pin =
    config.pin !== "none"
      ? `
  <g>
    <circle cx="77.4" cy="80.6" r="3.9" fill="${accent}"/>
    <circle cx="77.4" cy="80.6" r="3.4" fill="none" stroke="${accentShade}" stroke-width="0.7" opacity="0.6"/>
    <text x="77.4" y="82" text-anchor="middle" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="3.7" font-weight="700" fill="${accentShade}">${PIN_LETTER[config.pin]}</text>
  </g>`
      : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${escapeAttr(title)}" preserveAspectRatio="xMidYMid meet"${className ? ` class="${escapeAttr(className)}"` : ""}>
  ${shadow ? `<ellipse cx="60" cy="152.6" rx="27" ry="5.2" fill="#1a0f0c" opacity="0.22"/>` : ""}

  <!-- shoes -->
  <path d="M42.4 144.4H57Q59.2 144.4 59.2 146.8V149.6Q59.2 151.8 56.6 151.8H45Q42.4 151.8 42.4 149.6Z" fill="${shoe}" stroke="${shade(shoe, -0.4)}" stroke-width="0.7" stroke-opacity="0.5"/>
  <path d="M60.8 144.4H75.4Q77.6 144.4 77.6 146.8V149.6Q77.6 151.8 75.2 151.8H62.6Q60.8 151.8 60.8 149.6Z" fill="${shoe}" stroke="${shade(shoe, -0.4)}" stroke-width="0.7" stroke-opacity="0.4"/>
  <path d="M44.8 145.8H54" stroke="${shoeLight}" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
  <path d="M63 145.8H72.2" stroke="${shoeLight}" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>
  <path d="M43.4 150H57.6" stroke="${shade(shoe, 0.22)}" stroke-width="0.9" stroke-linecap="round" opacity="0.35"/>
  <path d="M61.8 150H76" stroke="${shade(shoe, 0.22)}" stroke-width="0.9" stroke-linecap="round" opacity="0.25"/>

  <!-- churidar: one wide silhouette, split only at the ankles, creased at
       the centre so the legs read on any background -->
  <path d="M42.6 102Q60 98.6 77.4 102L78.4 141Q78.6 146 74 146L62.2 146Q60.2 146 60.2 143.6L60 140.8L59.8 143.6Q59.8 146 57.8 146L46 146Q41.4 146 41.6 141Z" fill="${pajama}" stroke="${pajamaShade}" stroke-width="1.1" stroke-opacity="0.6"/>
  <path d="M58.4 104Q58 122 58.4 141" stroke="${pajamaShade}" stroke-width="1.8" fill="none" opacity="0.42" stroke-linecap="round"/>
  <path d="M61.6 104Q62 122 61.6 141" stroke="${pajamaLight}" stroke-width="1.6" fill="none" opacity="0.55" stroke-linecap="round"/>
  <path d="M60 118V140.4" stroke="${pajamaShade}" stroke-width="0.9" fill="none" opacity="0.28"/>
  <path d="M45 106Q43 125 45.2 143.6" stroke="${pajamaShade}" stroke-width="1.4" fill="none" opacity="0.45" stroke-linecap="round"/>
  <path d="M75 106Q77 125 74.8 143.6" stroke="${pajamaShade}" stroke-width="1.4" fill="none" opacity="0.32" stroke-linecap="round"/>
  <path d="M68.8 105.6Q70 125 68.2 142.8" stroke="${pajamaLight}" stroke-width="1.5" fill="none" opacity="0.4" stroke-linecap="round"/>
  <path d="M51.2 105.6Q50.2 125 51.2 142.8" stroke="${pajamaLight}" stroke-width="1.5" fill="none" opacity="0.22" stroke-linecap="round"/>

  <!-- neck -->
  <path d="M53.8 50.6H66.2V66Q66.2 70.8 60 70.8Q53.8 70.8 53.8 66Z" fill="${skin}"/>
  <ellipse cx="60" cy="64" rx="6.4" ry="3.2" fill="${skinDeep}" opacity="0.32"/>
  <path d="M66.2 53.4V65.4Q66.2 69.4 62.2 70.2" fill="none" stroke="${skinShade}" stroke-width="2" opacity="0.22"/>

  <!-- sleeves, outside the coat so the arms read as arms -->
  <path d="M48.6 68.8C41.8 69.8 37.6 73.6 36.4 79.4L33.6 98.2C33 102.8 35.4 105.2 38.8 104.8C41.6 104.4 43 102.2 43.2 99L44.8 77.8Z" fill="${suitShade}" stroke="${outline}" stroke-width="0.8" stroke-opacity="0.55"/>
  <path d="M71.4 68.8C78.2 69.8 82.4 73.6 83.6 79.4L86.4 98.2C87 102.8 84.6 105.2 81.2 104.8C78.4 104.4 77 102.2 76.8 99L75.2 77.8Z" fill="${suit}" stroke="${outline}" stroke-width="0.8" stroke-opacity="0.5"/>
  <path d="M80.8 71.6Q85 77.6 85.6 84.6L86.2 95.4Q86.6 100.6 82.6 101.4L78.4 102L79.4 95.6Z" fill="${suitLight}" opacity="0.26"/>
  <path d="M45.4 70.8Q39.4 74.4 37.4 80.8" stroke="${suitLight}" stroke-width="1.4" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M33.8 98.2Q35.8 102.2 39.8 102" stroke="${outline}" stroke-width="1.1" fill="none" opacity="0.45" stroke-linecap="round"/>
  <path d="M86.2 98.2Q84.2 102.2 80.2 102" stroke="${outline}" stroke-width="1.1" fill="none" opacity="0.4" stroke-linecap="round"/>

  <!-- sherwani: knee-length coat -->
  <path d="M52.2 68.4L67.8 68.4C74.2 69 79.2 72.8 81 78.8L82.6 108.2C82.9 111 80.2 112.4 77.2 112.4H42.8C39.8 112.4 37.1 111 37.4 108.2L39 78.8C40.8 72.8 45.8 69 52.2 68.4Z" fill="${suit}" stroke="${outline}" stroke-width="0.9" stroke-opacity="0.55"/>

  <!-- coat shading: shadowed left, lit right -->
  <path d="M52.2 68.4C45.8 69 40.8 72.8 39 78.8L37.4 108.2C37.1 111 39.8 112.4 42.8 112.4H49.6Z" fill="${suitShade}" opacity="${lightSuit ? "0.5" : "0.36"}"/>
  <path d="M71.2 68.8C77.2 70.2 80.8 73.6 82.2 79.4L82.6 108.2C82.9 111 80.2 112.4 77.2 112.4H73.2Z" fill="${suitLight}" opacity="${lightSuit ? "0.1" : "0.18"}"/>

  <!-- stand collar, kept low so the neck still shows -->
  <path d="M52.6 63.8Q60 61.6 67.4 63.8L67.2 67Q60 64.8 52.8 67Z" fill="${suit}" stroke="${outline}" stroke-width="0.7" stroke-opacity="0.45"/>
  <path d="M52.8 64.2Q60 62.1 67.2 64.2" stroke="${suitLight}" stroke-width="0.9" fill="none" opacity="0.45"/>

  <path d="M50.8 68.6Q45.6 70.6 43.4 75" stroke="${outline}" stroke-width="1" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M69.2 68.6Q74.4 70.6 76.6 75" stroke="${outline}" stroke-width="1" fill="none" opacity="0.24" stroke-linecap="round"/>

  <!-- cream inner kurta showing at the coat's opening -->
  <path d="M52.2 66.2L67.8 66.2L60 81Z" fill="${inner}" stroke="${innerShade}" stroke-width="0.6" stroke-opacity="0.4"/>
  <path d="M60 67.6V80" stroke="${innerShade}" stroke-width="0.7" opacity="0.28"/>
  <!-- the coat's two front edges, piped in gold -->
  <path d="M52.2 66.2L60.2 81.4" stroke="${suitDeep}" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
  <path d="M67.8 66.2L59.8 81.4" stroke="${suitDeep}" stroke-width="3" opacity="0.38" stroke-linecap="round"/>
  <path d="M52.4 66.4L60 81" stroke="${accent}" stroke-width="1.1" fill="none" opacity="0.7" stroke-linecap="round"/>
  <path d="M67.6 66.4L60 81" stroke="${accent}" stroke-width="1.1" fill="none" opacity="0.52" stroke-linecap="round"/>

  <!-- placket, buttons, hem -->
  <path d="M57.9 81H62.1V112H57.9Z" fill="${suitDeep}" opacity="0.45"/>
  <path d="M57.9 81V112" stroke="${suitLight}" stroke-width="0.8" opacity="0.26"/>
  <circle cx="60" cy="89" r="1.3" fill="${accent}" stroke="${accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="95.5" r="1.3" fill="${accent}" stroke="${accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="103" r="1.3" fill="${accent}" stroke="${accentShade}" stroke-width="0.4"/>
  <circle cx="60" cy="110.5" r="1.3" fill="${accent}" stroke="${accentShade}" stroke-width="0.4"/>
  <path d="M39.2 108.8Q60 113 80.8 108.8" stroke="${suitDeep}" stroke-width="1.5" fill="none" opacity="0.32"/>
  <path d="M38.6 111Q60 115.2 81.4 111" stroke="${suitLight}" stroke-width="1" fill="none" opacity="0.14"/>

  <!-- hands: a soft mitten with a thumb crease, hanging at the coat's side -->
  <path d="M34.2 101.6C33 105.4 33 110.6 34.8 113.2C37 116.2 40.8 115.6 41.8 111.8C42.4 109 42 105 41.2 102Z" fill="${skin}" stroke="${skinDeep}" stroke-width="0.7" stroke-opacity="0.4"/>
  <path d="M85.8 101.6C87 105.4 87 110.6 85.2 113.2C83 116.2 79.2 115.6 78.2 111.8C77.6 109 78 105 78.8 102Z" fill="${skin}" stroke="${skinDeep}" stroke-width="0.7" stroke-opacity="0.3"/>
  <path d="M34.6 104.8Q37.4 106 39.4 104.4" stroke="${skinDeep}" stroke-width="0.85" fill="none" opacity="0.32" stroke-linecap="round"/>
  <path d="M85.4 104.8Q82.6 106 80.6 104.4" stroke="${skinDeep}" stroke-width="0.85" fill="none" opacity="0.24" stroke-linecap="round"/>
  <path d="M36 111.6Q38.6 112.4 40.6 111" stroke="${skinDeep}" stroke-width="0.8" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M84 111.6Q81.4 112.4 79.4 111" stroke="${skinDeep}" stroke-width="0.8" fill="none" opacity="0.16" stroke-linecap="round"/>

  <!-- portrait head: sits over the collar, under the stole -->
  ${
    portrait
      ? `<image href="${escapeAttr(portrait.href)}" x="${portrait.x.toFixed(2)}" y="${portrait.y.toFixed(2)}" width="${portrait.width.toFixed(2)}" height="${portrait.height}" preserveAspectRatio="xMidYMax meet"/>`
      : ""
  }

  <!-- stole over the coat, under the pin -->
  ${stole}

  ${portrait ? "" : `
  <!-- ears -->
  <ellipse cx="39.4" cy="40.2" rx="3.1" ry="4.5" fill="${skinShade}"/>
  <ellipse cx="80.6" cy="40.2" rx="3.1" ry="4.5" fill="${skinShade}"/>
  <path d="M39.2 38.8Q37.8 40 38.6 42.2" stroke="${skinDeep}" stroke-width="0.9" fill="none" opacity="0.45" stroke-linecap="round"/>
  <path d="M80.8 38.8Q82.2 40 81.4 42.2" stroke="${skinDeep}" stroke-width="0.9" fill="none" opacity="0.26" stroke-linecap="round"/>

  <!-- hair behind the face -->
  <path d="M38.8 46C37.4 29.4 46.6 13.4 60 13.4C73.4 13.4 82.6 29.4 81.2 46C80.2 38.2 78.4 31.8 74 28.8C70 26.2 65.2 25.2 60 25.2C54.8 25.2 50 26.2 46 28.8C41.6 31.8 39.8 38.2 38.8 46Z" fill="${hair}"/>
  <path d="M81.2 46C82.6 29.4 73.4 13.4 60 13.4C66.6 13.4 72.8 17.6 76 24.2C78.6 29.6 78.8 35.8 78 41.8C79.8 41.6 81 42.4 81.2 46Z" fill="${hairLight}" opacity="0.22"/>

  <!-- face -->
  <path d="M60 16.6C71.4 16.6 80.6 25.8 80.6 37.8C80.6 46.4 76.6 53.8 70.8 57.9C67.4 60.3 63.6 61.5 60 61.5C56.4 61.5 52.6 60.3 49.2 57.9C43.4 53.8 39.4 46.4 39.4 37.8C39.4 25.8 48.6 16.6 60 16.6Z" fill="${skin}"/>
  <path d="M39.4 37.8C39.4 25.8 48.6 16.6 60 16.6C53.2 16.6 47 21 43.8 27.8C41.8 31.8 40.6 36.6 41 41.4C40 40.4 39.4 39.2 39.4 37.8Z" fill="${skinShade}" opacity="0.28"/>
  <path d="M77 47.4C75.2 53.4 71 58 65.6 60C71.4 59.2 75.8 55.8 78 50.6Z" fill="${skinLight}" opacity="0.5"/>
  <path d="M44.2 46C46.2 53.2 51.2 58.2 56.8 60C52.2 57.8 48.4 53.8 46.2 47.8Z" fill="${skinDeep}" opacity="0.14"/>

  <!-- brows -->
  <path d="M49.4 32.4Q53.2 30.2 56.8 32" stroke="${hairShade}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.9"/>
  <path d="M70.6 32.4Q66.8 30.2 63.2 32" stroke="${hairShade}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.9"/>

  <!-- eyes -->
  <ellipse cx="53.2" cy="38.8" rx="3.1" ry="3.6" fill="#241b17"/>
  <ellipse cx="66.8" cy="38.8" rx="3.1" ry="3.6" fill="#241b17"/>
  <circle cx="52.2" cy="37.5" r="1.05" fill="#ffffff" opacity="0.95"/>
  <circle cx="65.8" cy="37.5" r="1.05" fill="#ffffff" opacity="0.95"/>
  <path d="M49.8 42Q53.2 43.6 56.6 42" stroke="${skinDeep}" stroke-width="0.85" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M63.4 42Q66.8 43.6 70.2 42" stroke="${skinDeep}" stroke-width="0.85" fill="none" opacity="0.2" stroke-linecap="round"/>

  <!-- nose -->
  <path d="M60 40.6Q59.3 44 60.9 45.2" stroke="${skinShade}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.8"/>
  <ellipse cx="59.4" cy="45.3" rx="1.6" ry="0.7" fill="${skinDeep}" opacity="0.3"/>

  <!-- smile -->
  <path d="M55.2 49.2Q60 53.6 64.8 49.2" stroke="#8a4b3b" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.92"/>
  <path d="M56.8 51.2Q60 52.8 63.2 51.2" stroke="#ffffff" stroke-width="1" fill="none" opacity="0.18" stroke-linecap="round"/>
  <path d="M53.8 47.8Q54.2 49.8 55.2 50.4" stroke="${skinShade}" stroke-width="0.8" fill="none" opacity="0.3" stroke-linecap="round"/>
  <path d="M66.2 47.8Q65.8 49.8 64.8 50.4" stroke="${skinShade}" stroke-width="0.8" fill="none" opacity="0.22" stroke-linecap="round"/>

  <!-- jaw warmth, cheeks — never a beard -->
  <path d="M46.8 44C48.8 51.8 53.8 56.8 60 56.8C66.2 56.8 71.2 51.8 73.2 44C71.2 51.2 66.4 55.2 60 55.2C53.6 55.2 48.8 51.2 46.8 44Z" fill="${hair}" opacity="0.09"/>
  <ellipse cx="48.6" cy="45.4" rx="3.4" ry="2" fill="#c9614f" opacity="0.12"/>
  <ellipse cx="71.4" cy="45.4" rx="3.4" ry="2" fill="#c9614f" opacity="0.07"/>

  <!-- hair: side-swept fringe over the forehead -->
  <path d="M39.8 37.4C39.4 26.2 47.6 19.2 56.8 19.6C62.6 19.8 67.6 22.4 71 27C64 26.4 56.6 28.2 51.6 32.4C48.2 35.2 45.6 38.4 44 41.6C42 40.2 40.6 39 39.8 37.4Z" fill="${hair}"/>
  <path d="M47.2 24.4Q54.8 21 62.4 22.6" stroke="${hairLight}" stroke-width="1.8" fill="none" opacity="0.22" stroke-linecap="round"/>
  <path d="M40 39.2Q40.6 43.4 42.8 45.6" stroke="${hair}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M80 39.2Q79.4 43.4 77.2 45.6" stroke="${hair}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  `}

  ${specs}

  ${cap}

  ${pin}
</svg>`;
}

/** Data URI for Phaser / `<img>` use. */
export function avatarDataUri(config: AvatarConfig, options: AvatarArtOptions = {}): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSvgMarkup(config, options))}`;
}

/**
 * Fetch a portrait and inline it as a data URI.
 *
 * An SVG loaded through `<img>` or a canvas cannot fetch external resources
 * (browsers treat it as a privacy boundary), so Phaser has to bake the image
 * into the markup before rasterising. Cached per URL.
 */
const faceDataUris = new Map<string, Promise<string>>();

export function faceDataUri(src: string): Promise<string> {
  const cached = faceDataUris.get(src);
  if (cached) return cached;

  const loading = fetch(src)
    .then((response) => {
      if (!response.ok) throw new Error(`Portrait ${src} failed: ${response.status}`);
      return response.blob();
    })
    .then(
      (blob) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error ?? new Error("Portrait read failed"));
          reader.readAsDataURL(blob);
        }),
    );

  faceDataUris.set(src, loading);
  // A failed fetch should not poison the cache forever.
  loading.catch(() => faceDataUris.delete(src));
  return loading;
}
