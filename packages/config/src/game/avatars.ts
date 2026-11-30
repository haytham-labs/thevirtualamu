/**
 * Avatar system.
 *
 * Every part is plain geometry so the same config renders identically in:
 *  - the React customiser (SVG, `components/onboarding/AvatarSprite.tsx`)
 *  - the Phaser campus scene (`map-engine/actors/avatar.ts`, Graphics)
 *
 * That shared geometry is the whole trick: buy a new sherwani and it appears
 * on your avatar everywhere, with no asset pipeline.
 */

export type CapStyle = "amu-cap" | "amusu" | "amu-baseball" | "grad-cap" | "none";
/**
 * Head styles. These are drawn in code (`apps/web/lib/avatar-art.ts`) — no
 * image assets — so they scale cleanly from the 28 px HUD to a 350 px card.
 */
export type FaceId =
  | "hijab"
  | "long"
  | "waves"
  | "swept"
  | "sidepart"
  | "crop"
  | "curly"
  | "buzz";
export type PinStyle =
  | "none"
  | "zhcet"
  | "jnmch"
  | "arts"
  | "law"
  | "management"
  | "science"
  | "womens";

export interface AvatarConfig {
  presetId: string;
  skin: string;
  hair: string;
  sherwani: string;
  pajama: string;
  cap: CapStyle;
  accent: string;
  pin: PinStyle;
  stole: boolean;
  spectacles: boolean;
  /**
   * Head style. Optional so configs saved before styles existed keep working —
   * they fall back to the default style.
   */
  face?: FaceId;
}

/**
 * A drawn head style: hair shape, hairline and whether a cap can sit on it.
 * Skin and hair colour still come from the avatar config, so the same style
 * works across tones.
 */
export interface AvatarFace {
  id: FaceId;
  label: string;
  /** Which group the style belongs to, used when assigning demo people. */
  group: "women" | "men";
  /** Hair colour this style is previewed with. */
  hair: string;
  /** A headscarf has no room for a cap. */
  capAllowed: boolean;
  /** Frame colour used when this head wears spectacles. */
  frames: string;
}

export const AVATAR_FACES: AvatarFace[] = [
  {
    id: "hijab",
    label: "Headscarf",
    group: "women",
    hair: "#1d1410",
    capAllowed: false,
    frames: "#3b302a",
  },
  {
    id: "long",
    label: "Long hair",
    group: "women",
    hair: "#2f211a",
    capAllowed: true,
    frames: "#2b2320",
  },
  {
    id: "waves",
    label: "Short waves",
    group: "women",
    hair: "#3a2a22",
    capAllowed: true,
    frames: "#6f5b45",
  },
  {
    id: "swept",
    label: "Side-swept",
    group: "men",
    hair: "#2f211a",
    capAllowed: true,
    frames: "#2f6b3f",
  },
  {
    id: "sidepart",
    label: "Neat side part",
    group: "men",
    hair: "#2f211a",
    capAllowed: true,
    frames: "#2b2320",
  },
  {
    id: "crop",
    label: "Short crop",
    group: "men",
    hair: "#1d1410",
    capAllowed: true,
    frames: "#2b2320",
  },
  {
    id: "curly",
    label: "Short curls",
    group: "men",
    hair: "#1d1410",
    capAllowed: true,
    frames: "#6f5b45",
  },
  {
    id: "buzz",
    label: "Buzz cut",
    group: "men",
    hair: "#2f211a",
    capAllowed: true,
    frames: "#2f6b3f",
  },
];

/** Style used when a config predates head styles, or names a removed one. */
export const DEFAULT_FACE: FaceId = "swept";

/** Old stored configs pointed at the pasted portraits; map them onto styles. */
const FACE_ALIASES: Record<string, FaceId> = {
  "memo-10": "hijab",
  "memo-20": "long",
  "memo-6": "waves",
  "memo-24": "swept",
  // memo-1 looked off to the side and carried a raised hand, so it was removed.
};

export function getFace(id?: string | null): AvatarFace | undefined {
  if (!id) return undefined;
  const key = FACE_ALIASES[id] ?? (id as FaceId);
  return AVATAR_FACES.find((face) => face.id === key);
}

/** Apply (or clear) a head style, keeping the rest of the outfit untouched. */
export function withFace(config: AvatarConfig, id?: FaceId | null): AvatarConfig {
  const face = getFace(id);
  if (!face) {
    const next = { ...config };
    delete next.face;
    return next;
  }
  return { ...config, face: face.id };
}

/** Viewbox is 120 × 160. Both renderers scale from these units. */
export const AVATAR_BOX = { width: 120, height: 160 } as const;

export const AVATAR_GEOMETRY = {
  shadow: { cx: 60, cy: 152.6, rx: 27, ry: 5.2 },
  pajama: { x: 45.8, y: 106, w: 28.4, h: 40, rx: 6 },
  torso: { x: 35.4, y: 68.4, w: 49.2, h: 57.2, rx: 10 },
  armLeft: { x: 33.4, y: 70.8, w: 13.2, h: 50, rx: 5 },
  armRight: { x: 73.4, y: 70.8, w: 13.2, h: 50, rx: 5 },
  neck: { x: 53, y: 55.6, w: 14, h: 16.2, rx: 4 },
  head: { cx: 60, cy: 39, r: 17 },
  cap: { x: 40, y: 10, w: 40, h: 16, rx: 4 },
  capBrim: { x: 39.4, y: 21.5, w: 41.2, h: 7.1, rx: 3.5 },
  gradBoard: { x: 36, y: 16, w: 48, h: 5, rx: 1 },
  gradTop: { x: 44, y: 10, w: 32, h: 7, rx: 1 },
  stoleLeft: { x: 47.8, y: 70.4, w: 7.2, h: 51.6, rx: 2 },
  stoleRight: { x: 65, y: 70.4, w: 7.2, h: 51.6, rx: 2 },
  pin: { cx: 68.6, cy: 86.6, r: 3.6 },
  glassesLeft: { x: 47, y: 36, w: 10, h: 7, rx: 3 },
  glassesRight: { x: 63, y: 36, w: 10, h: 7, rx: 3 },
  glassesBridge: { x: 57, y: 38, w: 6, h: 2, rx: 1 },
} as const;

export const SKIN_TONES = ["#f2d3b8", "#e8bd97", "#d9a273", "#c28455", "#a97a52", "#8d5a3b"];

export const HAIR_TONES = ["#1d1410", "#2f211a", "#4a3125", "#6b4a34", "#8f8f8f", "#d9d4cc"];

export const SHERWANI_COLOURS = [
  { id: "midnight", label: "Midnight Sherwani", hex: "#1e1b26" },
  { id: "black", label: "Classic Black", hex: "#141414" },
  { id: "charcoal", label: "Charcoal", hex: "#33323a" },
  { id: "maroon", label: "AMU Maroon", hex: "#6f3329" },
  { id: "sandstone", label: "Sandstone", hex: "#8c4436" },
  { id: "cream", label: "Ivory", hex: "#eadfc9" },
  { id: "bottle", label: "Bottle Green", hex: "#24402c" },
  { id: "royal", label: "Royal Blue", hex: "#1f3a5f" },
];

export const PAJAMA_COLOURS = [
  { id: "white", label: "Aligarh White", hex: "#f6f1e6" },
  { id: "ivory", label: "Ivory", hex: "#e6ddc9" },
  { id: "charcoal", label: "Charcoal", hex: "#3a3a40" },
  { id: "sand", label: "Sand", hex: "#d3bb98" },
];

export const ACCENT_COLOURS = [
  { id: "gold", label: "Gold Stole", hex: "#c39b45" },
  { id: "green", label: "Campus Green", hex: "#3f5c3a" },
  { id: "maroon", label: "Maroon", hex: "#8c4436" },
  { id: "cream", label: "Cream", hex: "#e8cf94" },
];

/**
 * Headwear choices.
 *
 * - `amu-cap` is the plain cloth topi worn with the sherwani at convocations,
 *   Sir Syed Day and Hall functions — flat-crowned, cut from the same cloth
 *   as the coat and kept unmarked, the way the real topi is worn.
 * - `amusu` is the Students' Union cap: the same topi silhouette in the navy
 *   the union wears, with the union's name across an ivory band.
 * - `amu-baseball` is the everyday AMU cap: a curved-brim cap with AMU
 *   embroidered across the front panel.
 */
export const CAP_OPTIONS: { id: CapStyle; label: string }[] = [
  { id: "amu-cap", label: "AMU Topi" },
  { id: "amusu", label: "AMUSU" },
  { id: "amu-baseball", label: "AMU Cap" },
  { id: "grad-cap", label: "Graduation Cap" },
  { id: "none", label: "No Cap" },
];

/**
 * Old saved avatars may still name the removed turban. They inherit the
 * AMUSU cap rather than losing their headwear entirely.
 */
const CAP_ALIASES: Record<string, CapStyle> = { turban: "amusu" };

export function normalizeCap(cap?: string | null): CapStyle {
  if (!cap) return "none";
  const key = CAP_ALIASES[cap] ?? cap;
  return CAP_OPTIONS.some((option) => option.id === key)
    ? (key as CapStyle)
    : "none";
}

export const PIN_OPTIONS: { id: PinStyle; label: string }[] = [
  { id: "none", label: "No pin" },
  { id: "zhcet", label: "ZHCET" },
  { id: "jnmch", label: "JNMCH" },
  { id: "arts", label: "Arts" },
  { id: "law", label: "Law" },
  { id: "management", label: "Management" },
  { id: "science", label: "Science" },
  { id: "womens", label: "Women's College" },
];

/** Nostalgic presets. First preset is the default for new members. */
export const AVATAR_PRESETS: AvatarConfig[] = [
  {
    presetId: "sherwani-classic",
    skin: "#d9a273",
    hair: "#1d1410",
    sherwani: "#1e1b26",
    pajama: "#f6f1e6",
    cap: "amu-cap",
    accent: "#c39b45",
    pin: "none",
    stole: false,
    spectacles: false,
    face: "swept",
  },
  {
    presetId: "zhcet-blazer",
    skin: "#e8bd97",
    hair: "#2f211a",
    sherwani: "#1f3a5f",
    pajama: "#e6ddc9",
    cap: "none",
    accent: "#c39b45",
    pin: "zhcet",
    stole: false,
    spectacles: true,
    face: "crop",
  },
  {
    presetId: "library-scholar",
    skin: "#c28455",
    hair: "#4a3125",
    sherwani: "#33323a",
    pajama: "#d3bb98",
    cap: "none",
    accent: "#3f5c3a",
    pin: "arts",
    stole: false,
    spectacles: true,
    face: "long",
  },
  {
    presetId: "nrsc-day-scholar",
    skin: "#d9a273",
    hair: "#1d1410",
    sherwani: "#24402c",
    pajama: "#f6f1e6",
    cap: "amu-cap",
    accent: "#c39b45",
    pin: "science",
    stole: false,
    spectacles: false,
    face: "crop",
  },
  {
    presetId: "faculty-formal",
    skin: "#e8bd97",
    hair: "#d9d4cc",
    sherwani: "#141414",
    pajama: "#3a3a40",
    cap: "none",
    accent: "#c39b45",
    pin: "jnmch",
    stole: true,
    spectacles: true,
    face: "waves",
  },
  {
    presetId: "graduation-day",
    skin: "#c28455",
    hair: "#2f211a",
    sherwani: "#141414",
    pajama: "#f6f1e6",
    cap: "grad-cap",
    accent: "#c39b45",
    pin: "management",
    stole: true,
    spectacles: false,
    face: "swept",
  },
  {
    presetId: "mushaira-evening",
    skin: "#a97a52",
    hair: "#1d1410",
    sherwani: "#6f3329",
    pajama: "#f6f1e6",
    cap: "amu-cap",
    accent: "#e8cf94",
    pin: "law",
    stole: false,
    spectacles: false,
    face: "crop",
  },
  {
    presetId: "women-sherwani",
    skin: "#e8bd97",
    hair: "#1d1410",
    sherwani: "#8c4436",
    pajama: "#e6ddc9",
    cap: "none",
    accent: "#e8cf94",
    pin: "womens",
    stole: true,
    spectacles: false,
    face: "hijab",
  },
];

/** Fallback so a malformed stored config can never break the avatar. */
export const DEFAULT_AVATAR = AVATAR_PRESETS[0];

export function getPreset(id: string): AvatarConfig {
  return AVATAR_PRESETS.find((preset) => preset.presetId === id) ?? DEFAULT_AVATAR;
}

export function avatarSeed(config: Pick<AvatarConfig, "presetId" | "sherwani" | "cap" | "face">): string {
  return `${config.presetId}:${config.sherwani}:${config.cap}:${config.face ?? "drawn"}`;
}
