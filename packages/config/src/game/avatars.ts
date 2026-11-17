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

export type CapStyle = "amu-cap" | "grad-cap" | "turban" | "none";
export type FaceId = "memo-1" | "memo-6" | "memo-10" | "memo-20" | "memo-24";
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
   * Portrait id for the face. Optional so configs saved before portraits
   * existed keep working — they fall back to the drawn vector face.
   */
  face?: FaceId;
}

/**
 * A portrait from the Alohe memoji set, prepared for the avatar sprite
 * (`apps/web/public/avatars/`). The body is still drawn by us; the portrait
 * only supplies the head.
 */
export interface AvatarFace {
  id: FaceId;
  label: string;
  /** Which group the portrait belongs to, used when assigning demo people. */
  group: "women" | "men";
  /** Public path, used directly by React. Phaser inlines it as a data URI. */
  src: string;
  /** Trimmed width ÷ height. */
  aspect: number;
  /** Height in avatar viewbox units (the sprite is 120 × 160). */
  height: number;
  /** Bottom edge in avatar viewbox units — sits just above the coat. */
  bottom: number;
  /** Neck and hand tone sampled from the portrait, so the body matches. */
  skin: string;
}

/** Portrait geometry is tuned per face: memo_6 has more hair, memo_1 a raised hand. */
export const AVATAR_FACES: AvatarFace[] = [
  {
    id: "memo-10",
    label: "Hijab portrait",
    group: "women",
    src: "/avatars/memo-10.webp",
    aspect: 0.769,
    height: 54,
    bottom: 70.4,
    skin: "#b98a6d",
  },
  {
    id: "memo-20",
    label: "Spectacled portrait",
    group: "women",
    src: "/avatars/memo-20.webp",
    aspect: 0.872,
    height: 52,
    bottom: 70.4,
    skin: "#d8a992",
  },
  {
    id: "memo-6",
    label: "Silver-haired portrait",
    group: "women",
    src: "/avatars/memo-6.webp",
    aspect: 0.862,
    height: 56,
    bottom: 70.4,
    skin: "#e6c0ac",
  },
  {
    id: "memo-1",
    label: "Grey-haired portrait",
    group: "men",
    src: "/avatars/memo-1.webp",
    aspect: 0.741,
    height: 55,
    bottom: 70.4,
    skin: "#e3c9a9",
  },
  {
    id: "memo-24",
    label: "Green-framed portrait",
    group: "men",
    src: "/avatars/memo-24.webp",
    aspect: 0.764,
    height: 52,
    bottom: 70.4,
    skin: "#d9b492",
  },
];

export function getFace(id?: string | null): AvatarFace | undefined {
  return id ? AVATAR_FACES.find((face) => face.id === id) : undefined;
}

/** Apply (or clear) a portrait, keeping the rest of the outfit untouched. */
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
  shadow: { cx: 60, cy: 151, rx: 29, ry: 6 },
  pajama: { x: 39, y: 103, w: 42, h: 45, rx: 7 },
  torso: { x: 33, y: 61, w: 54, h: 52, rx: 11 },
  armLeft: { x: 26, y: 67, w: 11, h: 44, rx: 5 },
  armRight: { x: 83, y: 67, w: 11, h: 44, rx: 5 },
  neck: { x: 53, y: 51, w: 14, h: 13, rx: 4 },
  head: { cx: 60, cy: 39, r: 17 },
  cap: { x: 42, y: 15, w: 36, h: 12, rx: 4 },
  capBrim: { x: 39, y: 25, w: 42, h: 5, rx: 2.5 },
  turban: { cx: 60, cy: 20, rx: 21, ry: 10 },
  gradBoard: { x: 36, y: 16, w: 48, h: 5, rx: 1 },
  gradTop: { x: 44, y: 10, w: 32, h: 7, rx: 1 },
  stoleLeft: { x: 43, y: 62, w: 7, h: 46, rx: 2 },
  stoleRight: { x: 70, y: 62, w: 7, h: 46, rx: 2 },
  pin: { cx: 72, cy: 76, r: 4 },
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

export const CAP_OPTIONS: { id: CapStyle; label: string }[] = [
  { id: "amu-cap", label: "AMU Cap" },
  { id: "grad-cap", label: "Graduation Cap" },
  { id: "turban", label: "Turban" },
  { id: "none", label: "No Cap" },
];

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
    face: "memo-24",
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
    face: "memo-1",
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
    face: "memo-20",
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
    face: "memo-1",
  },
  {
    presetId: "faculty-formal",
    skin: "#e8bd97",
    hair: "#8f8f8f",
    sherwani: "#141414",
    pajama: "#3a3a40",
    cap: "none",
    accent: "#c39b45",
    pin: "jnmch",
    stole: true,
    spectacles: true,
    face: "memo-6",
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
    face: "memo-24",
  },
  {
    presetId: "mushaira-evening",
    skin: "#a97a52",
    hair: "#1d1410",
    sherwani: "#6f3329",
    pajama: "#f6f1e6",
    cap: "turban",
    accent: "#e8cf94",
    pin: "law",
    stole: false,
    spectacles: false,
    face: "memo-1",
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
    face: "memo-10",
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
