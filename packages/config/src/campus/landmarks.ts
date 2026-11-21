import type {
  GridPoint,
  LandmarkAction,
  Phase,
  RoomType,
  ZoneKind,
} from "@amu/shared";
import { at } from "./geo";

/**
 * `style` is interpreted by the Phaser renderer in `apps/web/map-engine/render`.
 * Keeping it declarative means a new building is pure data — no scene edits.
 */
export interface LandmarkStyle {
  /** Extruded wall colour (hex int for Phaser). */
  wall: number;
  /** Secondary wall shade for the shaded face. */
  wallDark: number;
  /** Roof / parapet colour. */
  roof: number;
  /** Domes, borders, pennants. */
  accent: number;
  /** Extrusion height in pixels. */
  height: number;
  dome?: boolean;
  minaret?: boolean;
  arches?: boolean;
  tower?: boolean;
  lawn?: boolean;
  /** Draw a pond/park instead of an extruded building (Duck Point). */
  pond?: boolean;
  /** Draw a flat running track and field instead of an extruded block. */
  track?: boolean;
  /** Draw a hand-modelled AMU landmark instead of the generic extrusion. */
  signature?: "azad-library" | "kennedy-auditorium";
}

export interface Landmark {
  id: string;
  name: string;
  shortLabel: string;
  kind: ZoneKind;
  blurb: string;
  /** Centre of the footprint on the isometric grid. */
  position: GridPoint;
  /** Footprint in grid tiles (x-axis width, y-axis depth). */
  footprint: { w: number; h: number };
  style: LandmarkStyle;
  phase: Phase;
  room: { type: RoomType; capacity?: number };
  actions: LandmarkAction[];
  hallIds?: string[];
  departmentIds?: string[];
  /** Small satellite buildings that open a parent room pre-filtered. */
  focusHallId?: string;
  focusDepartmentId?: string;
  parentId?: string;
  amenities?: string[];
}

const action = (label: string, href: string, glyph: string): LandmarkAction => ({
  label,
  href,
  glyph,
});

const SANDSTONE = 0x8c4436;
const SANDSTONE_DARK = 0x6f3329;
const CREAM = 0xe9cfb4;
const CREAM_LIGHT = 0xf5e7d8;
const TERRACOTTA = 0xa9644c;
const GREEN_ROOF = 0x3f5c3a;

export const LANDMARKS: Landmark[] = [
  // ── Gates & arrival ────────────────────────────────────────────────────
  {
    id: "bab-e-syed",
    name: "Bab-e-Syed (The Main Gate)",
    shortLabel: "Bab-e-Syed",
    kind: "gate",
    blurb:
      "The threshold every Alig remembers. Walk through the arch and the campus opens into lawns, colonnades and the long walk to Strachey Hall.",
    position: at(27.90722, 78.07722),
    footprint: { w: 2.6, h: 1.1 },
    style: {
      wall: SANDSTONE,
      wallDark: SANDSTONE_DARK,
      roof: CREAM,
      accent: 0xc39b45,
      height: 118,
      arches: true,
      tower: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 60 },
    amenities: ["Welcome desk", "Campus orientation", "ID verification help"],
    actions: [
      action("Start onboarding", "/onboarding", "✦"),
      action("Browse everyone", "/directory", "☰"),
      action("Campus orientation", "/campus?tour=1", "◎"),
    ],
  },
  {
    id: "victoria-gate",
    name: "Victoria Gate",
    shortLabel: "Victoria Gate",
    kind: "gate",
    blurb:
      "The old ceremonial gate linking the campus to the city. A favourite meeting point before evening walks.",
    position: at(27.90611, 78.07333),
    footprint: { w: 1.8, h: 0.9 },
    style: {
      wall: 0x9d5138,
      wallDark: SANDSTONE_DARK,
      roof: CREAM,
      accent: 0xc39b45,
      height: 96,
      arches: true,
      tower: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 30 },
    parentId: "strachey-hall",
    amenities: ["Meet-up point", "Heritage plaque"],
    actions: [
      action("Meet at the gate", "/directory?q=Aligarh", "◎"),
      action("Heritage walk", "/events?tag=heritage", "✦"),
    ],
  },

  // ── Central social heart ───────────────────────────────────────────────
  {
    id: "strachey-hall",
    name: "Strachey Hall & Victoria Gate Plaza",
    shortLabel: "Strachey Hall",
    kind: "social",
    blurb:
      "The social heart of the virtual campus: town halls, mushaiaras, Founder's Day broadcasts and the Memory Wall archive all live here.",
    position: at(27.90763, 78.07318),
    footprint: { w: 3.4, h: 2.2 },
    style: {
      wall: SANDSTONE,
      wallDark: SANDSTONE_DARK,
      roof: 0x7a3a2c,
      accent: CREAM,
      height: 168,
      dome: true,
      minaret: true,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "events", capacity: 400 },
    amenities: ["Town hall stage", "Memory Wall", "Mushaira courtyard", "Live broadcast"],
    actions: [
      action("Enter the plaza", "/events?landmark=strachey-hall", "◎"),
      action("Memory Wall", "/events#memory-wall", "✦"),
      action("Live town halls", "/events?tag=town-hall", "◉"),
      action("Meet Aligs here", "/directory?zone=strachey-hall", "☰"),
      action("Post a thought", "/thoughts?place=strachey-hall", "✎"),
    ],
  },

  // ── Knowledge ──────────────────────────────────────────────────────────
  {
    id: "maulana-azad-library",
    name: "Maulana Azad Library",
    shortLabel: "Maulana Azad Library",
    kind: "library",
    blurb:
      "One of Asia's great university libraries. Digitised archives, research sharing, study circles and faculty publications.",
    position: at(27.91199, 78.07514),
    footprint: { w: 2.8, h: 1.7 },
    style: {
      wall: 0xe9e1d2,
      wallDark: 0xc8bda8,
      roof: 0xd8ccb8,
      accent: 0x9c4a33,
      height: 148,
      signature: "azad-library",
      lawn: true,
    },
    phase: 1,
    room: { type: "archive", capacity: 250 },
    departmentIds: ["library-science"],
    amenities: ["Digital archive", "Study groups", "Research desk", "Rare manuscripts"],
    actions: [
      action("Search the archive", "/events?tag=archive", "✦"),
      action("Join a study circle", "/directory?zone=maulana-azad-library", "◎"),
      action("Faculty publications", "/directory?role=faculty", "▤"),
    ],
  },

  // ── Live events ────────────────────────────────────────────────────────
  {
    id: "kennedy-auditorium",
    name: "Kennedy Auditorium",
    shortLabel: "Kennedy",
    kind: "event",
    blurb:
      "The big stage. Spatial audio/video broadcasts, reunion keynotes and the annual cultural finals.",
    position: at(27.91274, 78.07403),
    footprint: { w: 1.2, h: 1.05 },
    style: {
      wall: 0x8f4a37,
      wallDark: 0x6b3427,
      roof: 0x4a3c33,
      accent: 0xdec9a1,
      height: 128,
      signature: "kennedy-auditorium",
    },
    phase: 2,
    room: { type: "stage", capacity: 600 },
    amenities: ["Spatial stage", "Virtual seating", "Live captions"],
    actions: [
      action("Take a seat", "/events?landmark=kennedy-auditorium#stage", "◉"),
      action("Watch live", "/events?live=1", "▶"),
      action("Event calendar", "/events", "▤"),
    ],
  },
  {
    id: "cec",
    name: "Cultural Education Centre (CEC)",
    shortLabel: "CEC",
    kind: "event",
    blurb:
      "Music, theatre and the societies that make AMU's cultural calendar. Rehearsals leak into the corridors.",
    position: at(27.91328, 78.07535),
    footprint: { w: 1.2, h: 0.9 },
    style: {
      wall: TERRACOTTA,
      wallDark: 0x7c3a2c,
      roof: CREAM,
      accent: 0xc39b45,
      height: 104,
      arches: true,
    },
    phase: 2,
    room: { type: "stage", capacity: 180 },
    parentId: "kennedy-auditorium",
    amenities: ["Rehearsal rooms", "Open mic", "Society desks"],
    actions: [
      action("Open mic night", "/events?tag=cultural", "♪"),
      action("Find a society", "/directory?q=society", "◎"),
    ],
  },

  // ── Academic quadrants ─────────────────────────────────────────────────
  {
    id: "zhcet",
    name: "Zakir Husain College of Engineering & Technology",
    shortLabel: "ZHCET",
    kind: "academic",
    blurb:
      "Engineering at AMU since the first workshops on the ridge. Today: hackathons, robotics and a global tech alumni network.",
    position: at(27.91453, 78.07631),
    footprint: { w: 2.7, h: 2.4 },
    style: {
      wall: 0x8a4a38,
      wallDark: 0x66342a,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 132,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 200 },
    departmentIds: [
      "computer-engineering",
      "mechanical-engineering",
      "electrical-engineering",
      "civil-engineering",
      "electronics-engineering",
    ],
    amenities: ["Department job board", "Lab tours", "Hackathon floor"],
    actions: [
      action("Engineering directory", "/directory?landmark=zhcet", "☰"),
      action("Tech job board", "/jobs?faculty=engineering", "▤"),
      action("Find a project partner", "/directory?q=project", "◎"),
    ],
  },
  {
    id: "jnmch",
    name: "Jawaharlal Nehru Medical College",
    shortLabel: "JNMCH",
    kind: "academic",
    blurb:
      "Medicine, community health and one of the strongest alumni fraternities in the country.",
    position: at(27.91896, 78.08580),
    footprint: { w: 4.0, h: 3.2 },
    style: {
      wall: 0x9b5a44,
      wallDark: 0x713b2c,
      roof: CREAM_LIGHT,
      accent: 0xc39b45,
      height: 126,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 160 },
    departmentIds: ["medicine"],
    amenities: ["Clinical mentorship", "Health camps", "Residency advice"],
    actions: [
      action("Medical directory", "/directory?department=medicine", "☰"),
      action("Mentorship chai", "/jobs?category=mentorship", "☕"),
      action("Hospital alumni", "/directory?q=JNMCH", "◎"),
    ],
  },
  {
    id: "faculty-arts",
    name: "Faculty of Arts",
    shortLabel: "Arts",
    kind: "academic",
    blurb:
      "Literature, history and the debating tradition that shaped generations of Aligs.",
    position: at(27.91295, 78.07679),
    footprint: { w: 2.8, h: 1.8 },
    style: {
      wall: 0x95503f,
      wallDark: 0x6d372a,
      roof: CREAM,
      accent: 0xc39b45,
      height: 112,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 140 },
    departmentIds: ["english", "history", "theology"],
    amenities: ["Debating society", "Little magazine rack", "Drama festival"],
    actions: [
      action("Humanities directory", "/directory?landmark=faculty-arts", "☰"),
      action("Mushaira & poetry", "/events?tag=mushaira", "✦"),
      action("Faculty office hours", "/directory?role=faculty", "◎"),
    ],
  },
  {
    id: "faculty-social-sciences",
    name: "Faculty of Social Sciences",
    shortLabel: "Social Sciences",
    kind: "academic",
    blurb:
      "Economics, sociology and political science — the campus's policy lab and public debate floor.",
    position: at(27.91230, 78.07730),
    footprint: { w: 1.6, h: 1.1 },
    style: {
      wall: 0x8f513c,
      wallDark: 0x67362a,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 92,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 120 },
    departmentIds: ["economics", "sociology", "political-science"],
    amenities: ["Policy forum", "Fieldwork desk", "Data lab"],
    actions: [
      action("Policy directory", "/directory?landmark=faculty-social-sciences", "☰"),
      action("Public debates", "/events?tag=debate", "◎"),
    ],
  },
  {
    id: "faculty-science",
    name: "Faculty of Science",
    shortLabel: "Science",
    kind: "academic",
    blurb:
      "Physics, chemistry, mathematics and statistics, gathered around the old laboratories.",
    position: at(27.91405, 78.07210),
    footprint: { w: 2.4, h: 1.6 },
    style: {
      wall: 0x8c4d3d,
      wallDark: 0x653327,
      roof: 0xe9cfb4,
      accent: 0xd9b96b,
      height: 108,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 120 },
    departmentIds: ["physics", "mathematics", "statistics"],
    amenities: ["Research seminars", "Lab collaborations", "Publication board"],
    actions: [
      action("Science directory", "/directory?landmark=faculty-science", "☰"),
      action("Share a paper", "/events?tag=research", "▤"),
    ],
  },
  {
    id: "department-chemistry",
    name: "Department of Chemistry",
    shortLabel: "Chemistry",
    kind: "academic",
    blurb:
      "Founded in 1911 and housed in its present building since 1926. Four research wings — analytical, inorganic, organic and physical chemistry — plus the industrial chemistry programme.",
    position: at(27.91531, 78.07284),
    footprint: { w: 1.9, h: 1.3 },
    style: {
      wall: 0x8c4d3d,
      wallDark: 0x613025,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 104,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 100 },
    departmentIds: ["chemistry"],
    focusDepartmentId: "chemistry",
    amenities: ["Teaching labs", "Research scholars", "Seminar hall", "Chemical Research Unit"],
    actions: [
      action("Chemistry directory", "/directory?department=chemistry", "☰"),
      action("Research seminars", "/events?tag=research", "▤"),
    ],
  },
  {
    id: "department-computer-science",
    name: "Department of Computer Science",
    shortLabel: "Computer Science",
    kind: "academic",
    blurb:
      "One of India's oldest computer science departments, which grew out of the Computer Centre and became independent in 1988. PG and UG labs, research labs and a strong placement record.",
    position: at(27.91655, 78.07358),
    footprint: { w: 1.6, h: 1.2 },
    style: {
      wall: 0xd3cabb,
      wallDark: 0xa99e8d,
      roof: 0xe6dfd2,
      accent: 0x466b55,
      height: 92,
    },
    phase: 1,
    room: { type: "directory", capacity: 120 },
    departmentIds: ["computer-science"],
    focusDepartmentId: "computer-science",
    amenities: ["PG & UG labs", "Research labs", "Conference hall", "Placement cell"],
    actions: [
      action("Computer Science directory", "/directory?department=computer-science", "☰"),
      action("Tech talks", "/events?tag=technology", "▤"),
      action("Placement board", "/jobs?q=software", "▣"),
    ],
  },
  {
    id: "faculty-commerce",
    name: "Faculty of Commerce",
    shortLabel: "Commerce",
    kind: "academic",
    blurb:
      "Finance, accounting and one of the widest alumni networks anywhere in the world.",
    position: at(27.91858, 78.07404),
    footprint: { w: 2.0, h: 1.6 },
    style: {
      wall: 0x9a5743,
      wallDark: 0x713b2c,
      roof: CREAM,
      accent: 0xc39b45,
      height: 100,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 110 },
    departmentIds: ["commerce"],
    amenities: ["Finance circle", "CA/CFA study group", "Placement desk"],
    actions: [
      action("Commerce directory", "/directory?department=commerce", "☰"),
      action("Finance jobs", "/jobs?q=finance", "▤"),
    ],
  },
  {
    id: "faculty-law",
    name: "Faculty of Law",
    shortLabel: "Law",
    kind: "academic",
    blurb:
      "Moot courts, legal aid and a formidable alumni bench across India and abroad. The faculty sits just outside Centenary Gate, across Ramghat Road from the campus wall.",
    // Outside the campus wall, on the Ramghat Road side of Centenary Gate.
    position: at(27.91810, 78.07090),
    footprint: { w: 1.8, h: 1.4 },
    style: {
      wall: 0x87493b,
      wallDark: 0x5f2f26,
      roof: CREAM,
      accent: 0xc39b45,
      height: 102,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 110 },
    departmentIds: ["law"],
    amenities: ["Moot court", "Legal aid clinic", "Bar exam circle"],
    actions: [
      action("Law directory", "/directory?department=law", "☰"),
      action("Legal job board", "/jobs?faculty=law", "▤"),
    ],
  },
  {
    id: "faculty-management",
    name: "Faculty of Management Studies & Research",
    shortLabel: "Management",
    kind: "academic",
    blurb:
      "Case rooms, placements and a founder network that keeps hiring from the same corridors.",
    position: at(27.90933, 78.08175),
    footprint: { w: 1.8, h: 1.4 },
    style: {
      wall: 0x934f3e,
      wallDark: 0x6a362a,
      roof: 0x7a3a2c,
      accent: 0xe8cf94,
      height: 110,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 110 },
    departmentIds: ["management"],
    amenities: ["Placement board", "Founder circle", "Case club"],
    actions: [
      action("MBA directory", "/directory?department=management", "☰"),
      action("Referral bounties", "/jobs?category=referral", "✦"),
    ],
  },
  {
    id: "womens-college",
    name: "Women's College",
    shortLabel: "Women's College",
    kind: "academic",
    blurb:
      "A pioneering centre of women's education at AMU, with a powerful alumnae network.",
    position: at(27.89881, 78.08255),
    footprint: { w: 2.6, h: 1.9 },
    style: {
      wall: 0x9d5a4a,
      wallDark: 0x743c2e,
      roof: CREAM_LIGHT,
      accent: 0xc39b45,
      height: 122,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 150 },
    departmentIds: ["womens-studies"],
    amenities: ["Alumnae circle", "Mentorship desk", "Cultural society"],
    actions: [
      action("Women's College directory", "/directory?landmark=womens-college", "☰"),
      action("Find an alumna mentor", "/directory?q=mentor", "◎"),
    ],
  },

  // ── Residential halls & NRSC ───────────────────────────────────────────
  {
    id: "sir-syed-hall",
    name: "Sir Syed Hall",
    shortLabel: "Sir Syed Hall",
    kind: "halls",
    blurb: "The oldest residential cluster and the beating heart of hall life, just south of Strachey Hall and Jama Masjid.",
    position: at(27.90680, 78.07264),
    footprint: { w: 3.0, h: 2.0 },
    style: {
      wall: 0x8c4436,
      wallDark: 0x632f25,
      roof: CREAM,
      accent: 0xc39b45,
      height: 92,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 60 },
    focusHallId: "sir-syed-hall",
    amenities: ["Hall common room", "Debating society"],
    actions: [
      action("Sir Syed Hall members", "/directory?hall=sir-syed-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    id: "sir-ziauddin-hall",
    name: "Sir Ziauddin Hall",
    shortLabel: "Sir Ziauddin",
    kind: "halls",
    blurb:
      "A north-campus hall just inside Centenary Gate, named for Sir Ziauddin Ahmad — teacher, principal, vice-chancellor and rector. Home to four hostels and a long list of hall traditions.",
    position: at(27.91738, 78.07400),
    footprint: { w: 2.3, h: 1.6 },
    style: {
      wall: 0x94513d,
      wallDark: 0x6b372a,
      roof: CREAM,
      accent: 0xc39b45,
      height: 92,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    focusHallId: "sir-ziauddin-hall",
    amenities: ["Hall library", "Common room", "Dining hall", "Centenary Gate walk"],
    actions: [
      action("Sir Ziauddin members", "/directory?hall=sir-ziauddin-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    id: "aftab-hall",
    name: "Aftab Hall",
    shortLabel: "Aftab Hall",
    kind: "halls",
    blurb: "Courtyard cricket, poetry and an unshakeable hall loyalty, on the western edge of the Sir Syed Hall quarter.",
    position: at(27.90935, 78.07103),
    footprint: { w: 2.6, h: 1.8 },
    style: {
      wall: 0xa9644c,
      wallDark: 0x7c4333,
      roof: CREAM,
      accent: 0xc39b45,
      height: 88,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 60 },
    focusHallId: "aftab-hall",
    amenities: ["Courtyard pitch", "Mushaira corner"],
    actions: [
      action("Aftab Hall members", "/directory?hall=aftab-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    id: "abdullah-hall",
    name: "Abdullah Hall",
    shortLabel: "Abdullah Hall",
    kind: "halls",
    blurb: "A storied women's hall with a fierce academic record, beside the Women's College campus.",
    position: at(27.89909, 78.08140),
    footprint: { w: 3.0, h: 2.0 },
    style: {
      wall: 0xb3607a,
      wallDark: 0x87465b,
      roof: CREAM_LIGHT,
      accent: 0xe8cf94,
      height: 90,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 60 },
    focusHallId: "abdullah-hall",
    amenities: ["Common room", "Literary circle"],
    actions: [action("Abdullah Hall members", "/directory?hall=abdullah-hall", "☰")],
  },
  {
    id: "indira-gandhi-hall",
    name: "Indira Gandhi Hall",
    shortLabel: "IG Hall",
    kind: "halls",
    blurb: "Cultural performances, community kitchens and exam-season camaraderie.",
    position: at(27.89800, 78.07960),
    footprint: { w: 2.6, h: 1.8 },
    style: {
      wall: 0xc06a86,
      wallDark: 0x924f64,
      roof: CREAM_LIGHT,
      accent: 0xe8cf94,
      height: 88,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 60 },
    focusHallId: "indira-gandhi-hall",
    amenities: ["Common room", "Cultural society"],
    actions: [action("IG Hall members", "/directory?hall=indira-gandhi-hall", "☰")],
  },
  {
    id: "nrsc",
    name: "Non-Resident Students' Centre",
    shortLabel: "NRSC",
    kind: "nrsc",
    blurb:
      "Day scholars deserve a hall too. Lockers, quiet rooms and a community that meets between lectures.",
    position: at(27.90353, 78.07581),
    footprint: { w: 2.0, h: 1.4 },
    style: {
      wall: 0xa87a3e,
      wallDark: 0x7d5828,
      roof: CREAM,
      accent: 0xc39b45,
      height: 86,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    focusHallId: "nrsc",
    amenities: ["Locker room", "Quiet study", "Commute board"],
    actions: [
      action("NRSC community", "/directory?hall=nrsc", "◎"),
      action("Carpool & commute", "/directory?q=commute", "▤"),
    ],
  },

  // ── Sports, market & chai ──────────────────────────────────────────────
  {
    id: "athletics-club",
    name: "University Athletics Club & Ground",
    shortLabel: "Athletics Club",
    kind: "sports",
    blurb:
      "The old cinder track, the pavilion and the gymnasium cluster by the Physical Education department, north of ZHCET. Casual mini-games by day, alumni sports leaderboards by night.",
    position: at(27.91615, 78.07665),
    footprint: { w: 3.0, h: 2.0 },
    style: {
      wall: 0x7d4a35,
      wallDark: 0x593326,
      roof: GREEN_ROOF,
      accent: 0xc39b45,
      height: 8,
      track: true,
    },
    phase: 2,
    room: { type: "game", capacity: 120 },
    amenities: ["Athletics track", "Pavilion", "Mini-games", "Sports leaderboard"],
    actions: [
      action("Play a mini-game", "/campus?game=pavilion", "▶"),
      action("Sports leaderboard", "/leaderboard?tab=sports", "▲"),
      action("Post a thought", "/thoughts?place=athletics-club", "✎"),
    ],
  },
  {
    id: "riding-club",
    name: "Muslim University Riding Club",
    shortLabel: "Riding Club",
    kind: "sports",
    blurb:
      "Stables, an arena and the annual Horse Show — a 19th-century AMU institution on the grounds just outside Centenary Gate, across Ramghat Road from the campus wall.",
    // The riding grounds sit outside the campus wall, off Ramghat Road.
    position: at(27.91930, 78.06960),
    footprint: { w: 2.6, h: 1.8 },
    style: {
      wall: 0x7a4a34,
      wallDark: 0x563225,
      roof: GREEN_ROOF,
      accent: 0xd9b96b,
      height: 78,
      lawn: true,
    },
    phase: 2,
    room: { type: "game", capacity: 80 },
    amenities: ["Stables", "Riding arena", "Annual Horse Show"],
    actions: [
      action("Riding Club events", "/events?tag=riding", "✦"),
      action("Sports leaderboard", "/leaderboard?tab=sports", "▲"),
    ],
  },
  {
    id: "central-canteen",
    name: "Central Canteen",
    shortLabel: "Central Canteen",
    kind: "market",
    blurb:
      "Chai pe charcha, just past CEC and Duck Point. Pull up a chair, sit opposite someone new, and let the conversation run.",
    position: at(27.91402, 78.07462),
    footprint: { w: 1.0, h: 0.75 },
    style: {
      wall: 0x8a5a3a,
      wallDark: 0x63402a,
      roof: 0x5c4a2a,
      accent: 0xe8cf94,
      height: 74,
      arches: true,
    },
    phase: 2,
    room: { type: "chat", capacity: 40 },
    amenities: ["Proximity tables", "Chai counter", "Notice board"],
    actions: [
      action("Sit at a chai table", "/campus?table=1#chat", "☕"),
      action("Find someone nearby", "/directory?zone=central-canteen", "◎"),
      action("Post a thought", "/thoughts?place=central-canteen", "✎"),
    ],
  },
  {
    id: "shamshad-market",
    name: "Shamshad Market",
    shortLabel: "Shamshad Market",
    kind: "market",
    blurb:
      "Books, biryani and the city spilling into campus. Where students and locals trade stories.",
    position: at(27.91162, 78.06942),
    footprint: { w: 2.4, h: 1.4 },
    style: {
      wall: 0x7f5637,
      wallDark: 0x5c3d26,
      roof: 0x4f4030,
      accent: 0xd9b96b,
      height: 70,
      arches: true,
    },
    phase: 1,
    room: { type: "chat", capacity: 45 },
    amenities: ["Book stalls", "Local vendors", "City meetups"],
    actions: [
      action("Aligarh city circle", "/directory?q=Aligarh", "◎"),
      action("Host a city meet", "/events?tag=city-meet", "✦"),
    ],
  },
  {
    id: "sheru-tea-stall",
    name: "Sheru Tea Stall",
    shortLabel: "Sheru Tea Stall",
    kind: "market",
    blurb:
      "Serving since 1970. The roadside kettle on the Centenary Gate–Shamshad stretch, just outside the Sulaiman Hall wall, has fuelled late-night submissions, adda and every Alig's first cup on campus.",
    position: at(27.91369, 78.07111),
    footprint: { w: 1.2, h: 0.8 },
    style: {
      wall: 0x8a5a3a,
      wallDark: 0x5d3a24,
      roof: 0x55402a,
      accent: 0xe8cf94,
      height: 46,
      arches: true,
    },
    phase: 2,
    room: { type: "chat", capacity: 30 },
    amenities: ["Kadak chai", "Bun maska", "Roadside adda"],
    actions: [
      action("Join the chai adda", "/campus?zone=sheru-tea-stall#chat", "☕"),
      action("Find someone nearby", "/directory?zone=sheru-tea-stall", "◎"),
      action("Post a thought", "/thoughts?place=sheru-tea-stall", "✎"),
    ],
  },
  {
    id: "duck-point",
    name: "Duck Point (Dharma Point)",
    shortLabel: "Duck Point",
    kind: "social",
    blurb:
      "The duck pond on the curve of the road climbing from CEC to Centenary Gate. Officially the campus dharna site — and the place every Alig knows as Dharma Point.",
    position: at(27.91489, 78.07484),
    footprint: { w: 1.6, h: 1.1 },
    style: {
      wall: 0x4d6b48,
      wallDark: 0x35502c,
      roof: 0x3f5c3a,
      accent: 0xd9b96b,
      height: 16,
      pond: true,
    },
    phase: 2,
    room: { type: "events", capacity: 150 },
    amenities: ["Duck pond", "Dharna site", "Shaded benches"],
    actions: [
      action("Campus gatherings", "/events", "◉"),
      action("Find people here", "/directory?zone=duck-point", "◎"),
      action("Post a thought", "/thoughts?place=duck-point", "✎"),
    ],
  },

  // ── The residential halls, at their real addresses ─────────────────────
  {
    id: "sulaiman-hall",
    name: "Sir Shah Sulaiman Hall",
    shortLabel: "Sulaiman Hall",
    kind: "halls",
    blurb:
      "Sulaiman Hall's corridors have produced engineers, medics and midnight readers for generations. Its gate opens off the library–Kennedy road, between the auditorium and the science labs.",
    position: at(27.91266, 78.07323),
    footprint: { w: 2.3, h: 1.65 },
    style: {
      wall: 0x6f3329,
      wallDark: 0x50231c,
      roof: CREAM,
      accent: 0xc39b45,
      height: 108,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 90 },
    focusHallId: "sulaiman-hall",
    amenities: ["Agha Khan Hostel", "Hasrat Mohani Hostel", "Kashmir House", "Hall library"],
    actions: [
      action("Sulaiman Hall members", "/directory?hall=sulaiman-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    id: "mohsin-ul-mulk-hall",
    name: "Mohsin-ul-Mulk Hall",
    shortLabel: "MM Hall",
    kind: "halls",
    blurb:
      "MM Hall is a small campus of its own: six hostels, a legendary mess and a shortcut on to Sir Syed Road.",
    position: at(27.91045, 78.08245),
    footprint: { w: 3.4, h: 2.4 },
    style: {
      wall: 0xc4876a,
      wallDark: 0x956149,
      roof: CREAM_LIGHT,
      accent: 0xe8cf94,
      height: 104,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 110 },
    focusHallId: "mohsin-ul-mulk-hall",
    amenities: ["Shibli Hostel", "Amin Hostel", "Saifi Hostel", "Hall ground"],
    actions: [
      action("MM Hall members", "/directory?hall=mohsin-ul-mulk-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    id: "viqar-ul-mulk-hall",
    name: "Viqar-ul-Mulk Hall",
    shortLabel: "VM Hall",
    kind: "halls",
    blurb:
      "Poetry, politics and a sherwani collection worth a museum. VM Hall sits on the northern edge of campus near Minto Circle.",
    position: at(27.91969, 78.07259),
    footprint: { w: 3.0, h: 2.0 },
    style: {
      wall: 0xb0714f,
      wallDark: 0x825237,
      roof: CREAM,
      accent: 0xc39b45,
      height: 96,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    focusHallId: "viqar-ul-mulk-hall",
    amenities: ["Mushaira hall", "Common room", "Hall library"],
    actions: [
      action("VM Hall members", "/directory?hall=viqar-ul-mulk-hall", "☰"),
      action("Mushaira nights", "/events?tag=mushaira", "✦"),
    ],
  },
  {
    id: "ross-masood-hall",
    name: "Ross Masood Hall",
    shortLabel: "Ross Masood",
    kind: "halls",
    blurb:
      "Arches, corridors and graduation photographs. Ross Masood Hall is one of the most photographed corners of the campus.",
    position: at(27.91413, 78.08021),
    footprint: { w: 2.8, h: 2.0 },
    style: {
      wall: 0x7c4a3a,
      wallDark: 0x593329,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 100,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    focusHallId: "ross-masood-hall",
    amenities: ["Arched courtyard", "Reading room", "Hall society"],
    actions: [
      action("Ross Masood members", "/directory?hall=ross-masood-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    id: "allama-iqbal-hall",
    name: "Allama Iqbal Hall",
    shortLabel: "Allama Iqbal Hall",
    kind: "halls",
    blurb:
      "The historic Allama Iqbal Hall, founded in 1984 in memory of the poet-philosopher. It sits inside the campus on Jamia Urdu Road, a short walk from Ross Masood Hall.",
    position: at(27.91512, 78.08290),
    footprint: { w: 2.0, h: 1.5 },
    style: {
      wall: 0x8a5a44,
      wallDark: 0x64402f,
      roof: CREAM,
      accent: 0xc39b45,
      height: 92,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 70 },
    focusHallId: "allama-iqbal-hall",
    amenities: ["Poetry circle", "Common room"],
    actions: [
      action("Allama Iqbal Hall members", "/directory?hall=allama-iqbal-hall", "☰"),
      action("Poetry evenings", "/events?tag=mushaira", "✦"),
    ],
  },
  {
    id: "nadeem-tarin-hall",
    name: "Nadeem Tarin Hall",
    shortLabel: "Nadeem Tarin",
    kind: "halls",
    blurb:
      "A newer hall on the eastern edge, with a fast-growing alumni network and a reputation for startup founders.",
    position: at(27.91382, 78.08909),
    footprint: { w: 2.6, h: 1.8 },
    style: {
      wall: 0xa8563f,
      wallDark: 0x7b3d2e,
      roof: CREAM_LIGHT,
      accent: 0xe8cf94,
      height: 94,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 70 },
    focusHallId: "nadeem-tarin-hall",
    amenities: ["Startup circle", "Common room"],
    actions: [
      action("Nadeem Tarin members", "/directory?hall=nadeem-tarin-hall", "☰"),
      action("Founder circle", "/jobs?category=referral", "✦"),
    ],
  },
  {
    id: "sarojini-naidu-hall",
    name: "Sarojini Naidu Hall",
    shortLabel: "SN Hall",
    kind: "halls",
    blurb:
      "Home to orators, editors and organisers, with a strong tradition of women-led campus initiatives.",
    position: at(27.89920, 78.07980),
    footprint: { w: 2.6, h: 1.8 },
    style: {
      wall: 0xa95d8e,
      wallDark: 0x80436b,
      roof: CREAM_LIGHT,
      accent: 0xe8cf94,
      height: 92,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 70 },
    focusHallId: "sarojini-naidu-hall",
    amenities: ["Debating society", "Common room"],
    actions: [
      action("SN Hall members", "/directory?hall=sarojini-naidu-hall", "☰"),
      action("Women's campus events", "/events?tag=womens-campus", "✦"),
    ],
  },

  // ── Landmarks around the old core ──────────────────────────────────────
  {
    id: "admin-block",
    name: "Administrative Block",
    shortLabel: "Admin Block",
    kind: "academic",
    blurb:
      "Admissions, examinations and the verification desk, midway along the walk from Bab-e-Syed to the NRSC — the first stop after the gate. The building where a virtual Alig becomes a verified Alig.",
    // Centred on the Bab-e-Syed ↔ NRSC line, not tucked beside the gate.
    position: at(27.905375, 78.076515),
    footprint: { w: 2.4, h: 1.6 },
    style: {
      wall: 0x8f4e3c,
      wallDark: 0x66352a,
      roof: CREAM,
      accent: 0xc39b45,
      height: 96,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    amenities: ["Verification desk", "Admissions", "Examinations"],
    actions: [
      action("Verify your Alig ID", "/onboarding?verify=1", "◎"),
      action("Contact the university", "/directory?role=faculty", "▤"),
      action("Rishta Board", "/matrimonials", "♡"),
    ],
  },
  {
    id: "vc-lodge",
    name: "Vice Chancellor's Lodge (VC Lounge)",
    shortLabel: "VC Lounge",
    kind: "social",
    blurb:
      "The Vice Chancellor's official residence and reception lounge, set among the lawns between the Maulana Azad Library and Bab-e-Syed. University delegations, faculty receptions and formal dinners are hosted here.",
    position: at(27.91068, 78.07572),
    footprint: { w: 1.6, h: 1.15 },
    style: {
      wall: 0xe0d3bf,
      wallDark: 0xb5a28a,
      roof: 0xcdbb9f,
      accent: 0x9c4a33,
      height: 88,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 40 },
    amenities: ["Reception lounge", "Formal lawn", "Delegation visits"],
    actions: [
      action("University receptions", "/events?tag=reception", "◉"),
      action("Contact the VC office", "/directory?role=faculty", "▤"),
    ],
  },
  {
    id: "dsw-office",
    name: "Dean Students' Welfare (DSW)",
    shortLabel: "DSW",
    kind: "social",
    blurb:
      "The students' welfare office in the Kennedy House complex. Scholarships, hostel coordination, health services, grievance redress and the committees that keep campus life running.",
    position: at(27.90934, 78.07505),
    footprint: { w: 1.45, h: 1.05 },
    style: {
      wall: 0xd9cbb6,
      wallDark: 0xac9a80,
      roof: 0xc9b79b,
      accent: 0x8c4a36,
      height: 82,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 60 },
    amenities: ["Scholarship desk", "Hostel coordination", "Grievance redress", "Student health"],
    actions: [
      action("Student welfare", "/directory?landmark=dsw-office", "☰"),
      action("Scholarships", "/jobs?category=scholarship", "▤"),
      action("Grievance desk", "/thoughts?place=dsw-office", "✎"),
    ],
  },
  {
    id: "students-union-hall",
    name: "Students' Union Hall (Siddons Union)",
    shortLabel: "Union Hall",
    kind: "event",
    blurb:
      "Built in 1884 as the Siddons Club, this is one of India's oldest students' unions. Its stage has hosted generations of debates, elections, poets and freedom-movement speakers — the room where Aligs learned to argue in public.",
    position: at(27.90722, 78.07493),
    footprint: { w: 1.7, h: 1.2 },
    style: {
      wall: 0x9a5541,
      wallDark: 0x6d382b,
      roof: CREAM,
      accent: 0xc39b45,
      height: 98,
      arches: true,
    },
    phase: 1,
    room: { type: "stage", capacity: 300 },
    amenities: ["Union stage", "Debating society", "Portrait gallery", "Election history"],
    actions: [
      action("Union debates", "/events?tag=debate", "◎"),
      action("Heritage walk", "/events?tag=heritage", "✦"),
      action("Add a memory", "/thoughts?place=students-union-hall", "✎"),
    ],
  },
  {
    id: "teaching-staff-club",
    name: "Teaching Staff Club",
    shortLabel: "Staff Club",
    kind: "social",
    blurb:
      "The faculty clubhouse on University Road, on the walk between the Maulana Azad Library and Bab-e-Syed. Lunch tables, retirement send-offs and the quieter side of campus conversation.",
    position: at(27.90900, 78.07620),
    footprint: { w: 1.8, h: 1.2 },
    style: {
      wall: 0xcdbfa8,
      wallDark: 0xa39075,
      roof: 0xbfae91,
      accent: 0x7d4a35,
      height: 84,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "chat", capacity: 80 },
    amenities: ["Faculty dining", "Lawn", "Guest rooms", "Retirement gatherings"],
    actions: [
      action("Faculty gatherings", "/events?tag=faculty", "◉"),
      action("Meet colleagues", "/directory?role=faculty", "◎"),
    ],
  },
  {
    id: "sir-syed-house",
    name: "Sir Syed House",
    shortLabel: "Sir Syed House",
    kind: "social",
    blurb:
      "The founder's residence, now a heritage stop on every campus walk, on the eastern side of the academic core.",
    position: at(27.91009, 78.08082),
    footprint: { w: 2.4, h: 1.6 },
    style: {
      wall: 0x9d5a44,
      wallDark: 0x713b2c,
      roof: CREAM_LIGHT,
      accent: 0xe8cf94,
      height: 102,
      dome: true,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "events", capacity: 120 },
    amenities: ["Heritage tour", "Founder's archive", "Lawn"],
    actions: [
      action("Heritage walk", "/events?tag=heritage", "✦"),
      action("Founder's Day", "/events?tag=founders-day", "◉"),
    ],
  },
  {
    id: "jama-masjid",
    name: "Jama Masjid, AMU",
    shortLabel: "Jama Masjid",
    kind: "social",
    blurb:
      "The university mosque beside Strachey Hall. A quiet courtyard in the middle of the busiest part of campus.",
    position: at(27.90745, 78.07203),
    footprint: { w: 2.2, h: 1.6 },
    style: {
      wall: 0x9a5a44,
      wallDark: 0x713b2c,
      roof: CREAM,
      accent: 0xc39b45,
      height: 112,
      dome: true,
      minaret: true,
      arches: true,
    },
    phase: 1,
    room: { type: "events", capacity: 200 },
    amenities: ["Prayer hall", "Courtyard", "Heritage stop"],
    actions: [
      action("Heritage walk", "/events?tag=heritage", "✦"),
      action("Friday circle", "/directory?q=Jama%20Masjid", "◎"),
    ],
  },
  {
    id: "minto-circle",
    name: "Minto Circle & STS School",
    shortLabel: "Minto Circle",
    kind: "academic",
    blurb:
      "The school campus at the northern heart of AMU, where many Aligs took their first lessons before university.",
    position: at(27.91913, 78.07612),
    footprint: { w: 3.0, h: 2.0 },
    style: {
      wall: 0x95503f,
      wallDark: 0x6d372a,
      roof: GREEN_ROOF,
      accent: 0xc39b45,
      height: 88,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 100 },
    amenities: ["School alumni", "Sports ground", "Minto Circle"],
    actions: [
      action("School alumni", "/directory?q=Minto%20Circle", "☰"),
      action("School memories", "/events#memory-wall", "✦"),
    ],
  },
  {
    id: "dental-college",
    name: "Dr. Ziauddin Ahmad Dental College",
    shortLabel: "Dental College",
    kind: "academic",
    blurb:
      "Dentistry, oral health camps and the teaching hospital cluster on the eastern side of campus.",
    position: at(27.91720, 78.08447),
    footprint: { w: 2.4, h: 1.8 },
    style: {
      wall: 0x9b5a44,
      wallDark: 0x713b2c,
      roof: CREAM_LIGHT,
      accent: 0xc39b45,
      height: 94,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    amenities: ["Dental hospital", "Health camps"],
    actions: [
      action("Dental alumni", "/directory?q=Dental", "☰"),
      action("Health camps", "/events?tag=health", "✦"),
    ],
  },
  {
    id: "university-polytechnic",
    name: "University Polytechnic",
    shortLabel: "Polytechnic",
    kind: "academic",
    blurb:
      "Diploma engineers, workshop floors and the practical backbone of the engineering campus.",
    position: at(27.91900, 78.08000),
    footprint: { w: 2.4, h: 1.8 },
    style: {
      wall: 0x8a4a38,
      wallDark: 0x66342a,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 88,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    amenities: ["Workshops", "Diploma alumni"],
    actions: [
      action("Polytechnic alumni", "/directory?q=Polytechnic", "☰"),
      action("Technician jobs", "/jobs?q=technician", "▤"),
    ],
  },
  {
    id: "centenary-gate",
    name: "Centenary Gate",
    shortLabel: "Centenary Gate",
    kind: "gate",
    blurb:
      "AMU's centenary gateway, opened in 2020 on the northern edge of campus. Once known as Chungi Gate, it looks down the tree-lined road to Shamshad Market and Duck Point.",
    position: at(27.91633, 78.07274),
    footprint: { w: 1.8, h: 0.9 },
    style: {
      wall: 0x8c4436,
      wallDark: 0x632f25,
      roof: CREAM,
      accent: 0xc39b45,
      height: 88,
      arches: true,
      tower: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 20 },
    amenities: ["Centenary arch", "Ramghat Road", "Auto stand"],
    actions: [
      action("City meetups", "/events?tag=city-meet", "✦"),
      action("Shamshad Market", "/campus?zone=shamshad-market", "◎"),
    ],
  },

  // ── Halls from `config/halls.json` at their real addresses ─────────────
  {
    id: "hadi-hasan-hall",
    name: "Hadi Hasan Hall",
    shortLabel: "Hadi Hasan",
    kind: "halls",
    blurb:
      "A north-campus hall beside the medical quarter, named for the scholar of Persian and Urdu. Its courtyards catch the evening light from JNMCH.",
    position: at(27.92067, 78.08642),
    footprint: { w: 2.2, h: 1.6 },
    style: {
      wall: 0x8a4a38,
      wallDark: 0x633226,
      roof: CREAM,
      accent: 0xc39b45,
      height: 94,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    focusHallId: "hadi-hasan-hall",
    amenities: ["Hall library", "Common room", "Medical-quarter mess"],
    actions: [
      action("Hadi Hasan members", "/directory?hall=hadi-hasan-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    id: "mohammad-habib-hall",
    name: "Mohammad Habib Hall",
    shortLabel: "Mohammad Habib",
    kind: "halls",
    blurb:
      "Named for the historian whose work shaped medieval Indian studies. A quieter north-west hall with a strong reading-room culture.",
    position: at(27.92189, 78.07346),
    footprint: { w: 2.2, h: 1.6 },
    style: {
      wall: 0x7f4638,
      wallDark: 0x5b3027,
      roof: CREAM,
      accent: 0xc39b45,
      height: 92,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    focusHallId: "mohammad-habib-hall",
    amenities: ["Reading room", "Hall library", "Courtyard"],
    actions: [
      action("Mohammad Habib members", "/directory?hall=mohammad-habib-hall", "☰"),
      action("History circles", "/directory?q=History", "◎"),
    ],
  },
  {
    id: "begum-sultan-jahan-hall",
    name: "Begum Sultan Jahan Hall",
    shortLabel: "Begum Sultan Jahan",
    kind: "halls",
    blurb:
      "A women's hall on the western edge near Ramghat Road, named for the reformer and educationist Begum Sultan Jahan of Bhopal.",
    position: at(27.91917, 78.06834),
    footprint: { w: 2.0, h: 1.5 },
    style: {
      wall: 0x9a5a4a,
      wallDark: 0x6f3c2f,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 90,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 70 },
    focusHallId: "begum-sultan-jahan-hall",
    amenities: ["Hall library", "Common room", "West-campus garden"],
    actions: [
      action("Begum Sultan Jahan members", "/directory?hall=begum-sultan-jahan-hall", "☰"),
      action("Women's alumni circle", "/directory?hall=begum-sultan-jahan-hall", "◎"),
    ],
  },
  {
    id: "bibi-fatima-hall",
    name: "Bibi Fatima Hall",
    shortLabel: "Bibi Fatima",
    kind: "halls",
    blurb:
      "A women's hall near Minto Circle, named for Bibi Fatima, whose legacy of learning is woven into AMU's women's education story.",
    position: at(27.91810, 78.07788),
    footprint: { w: 1.8, h: 1.3 },
    style: {
      wall: 0xa0614d,
      wallDark: 0x734235,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 86,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 60 },
    focusHallId: "bibi-fatima-hall",
    amenities: ["Common room", "Study circle", "Minto Circle walk"],
    actions: [
      action("Bibi Fatima members", "/directory?hall=bibi-fatima-hall", "☰"),
      action("Women's alumni circle", "/directory?hall=bibi-fatima-hall", "◎"),
    ],
  },
  {
    id: "begum-azeezun-nisa-hall",
    name: "Begum Azeezun Nisa Hall",
    shortLabel: "Begum Azeezun Nisa",
    kind: "halls",
    blurb:
      "A north-east women's hall with a long association with teacher education and community outreach at AMU.",
    position: at(27.92277, 78.08401),
    footprint: { w: 2.0, h: 1.5 },
    style: {
      wall: 0x955747,
      wallDark: 0x6b3a2e,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 88,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 70 },
    focusHallId: "begum-azeezun-nisa-hall",
    amenities: ["Hall library", "Outreach desk", "Common room"],
    actions: [
      action("Begum Azeezun Nisa members", "/directory?hall=begum-azeezun-nisa-hall", "☰"),
      action("Outreach projects", "/events?tag=community", "✦"),
    ],
  },

  // ── Faculties & schools from `config/academics.json` ──────────────────
  {
    id: "faculty-life-sciences",
    name: "Faculty of Life Sciences",
    shortLabel: "Life Sciences",
    kind: "academic",
    blurb:
      "Botany, zoology and the life-science labs between the athletics ground and the academic core.",
    position: at(27.91647, 78.07489),
    footprint: { w: 2.2, h: 1.7 },
    style: {
      wall: 0x8f5a3f,
      wallDark: 0x673c2a,
      roof: CREAM,
      accent: 0xc39b45,
      height: 98,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 120 },
    departmentIds: ["life-sciences"],
    amenities: ["Life-science labs", "Botany garden", "Research desks"],
    actions: [
      action("Life Sciences directory", "/directory?q=Life%20Sciences", "☰"),
      action("Research circles", "/events?tag=research", "✦"),
    ],
  },
  {
    id: "faculty-agricultural-sciences",
    name: "Faculty of Agricultural Sciences",
    shortLabel: "Agricultural Sciences",
    kind: "academic",
    blurb:
      "The northern agriculture campus: field trials, soil labs and a growing alumni network in agri-tech.",
    position: at(27.92316, 78.07445),
    footprint: { w: 2.4, h: 1.8 },
    style: {
      wall: 0x7d6a3c,
      wallDark: 0x5b4b2a,
      roof: CREAM,
      accent: 0xc9b45f,
      height: 92,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 120 },
    departmentIds: ["agricultural-sciences"],
    amenities: ["Field trials", "Soil lab", "Agri-tech desk"],
    actions: [
      action("Agriculture directory", "/directory?q=Agricultural", "☰"),
      action("Agri-tech jobs", "/jobs?q=agri", "▤"),
    ],
  },
  {
    id: "ajmal-khan-tibbiya",
    name: "Ajmal Khan Tibbiya College",
    shortLabel: "Tibbiya College",
    kind: "academic",
    blurb:
      "AMU's Unani medicine college in the southern campus, carrying forward Hakim Ajmal Khan's tradition of integrative care.",
    position: at(27.89882, 78.07251),
    footprint: { w: 2.4, h: 1.8 },
    style: {
      wall: 0x8c5a44,
      wallDark: 0x633d2e,
      roof: CREAM,
      accent: 0xc9a35a,
      height: 96,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 140 },
    departmentIds: ["unani-medicine"],
    amenities: ["Unani hospital", "Herbal garden", "Clinical training"],
    actions: [
      action("Tibbiya directory", "/directory?q=Tibbiya", "☰"),
      action("Health camps", "/events?tag=health", "✦"),
    ],
  },
  {
    id: "syed-hamid-senior-secondary",
    name: "Saiyyid Hamid Senior Secondary School",
    shortLabel: "Saiyyid Hamid School",
    kind: "academic",
    blurb:
      "The boys' senior secondary school in the northern campus, feeding generations of Aligs into the university.",
    position: at(27.92062, 78.07892),
    footprint: { w: 2.0, h: 1.6 },
    style: {
      wall: 0x9a6a44,
      wallDark: 0x6d4a30,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 84,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 120 },
    amenities: ["School alumni", "Assembly hall", "Sports ground"],
    actions: [
      action("School alumni", "/directory?q=Saiyyid%20Hamid", "☰"),
      action("School events", "/events?tag=school", "✦"),
    ],
  },
  {
    id: "senior-secondary-girls",
    name: "Senior Secondary School (Girls)",
    shortLabel: "Girls' Senior Secondary",
    kind: "academic",
    blurb:
      "The girls' senior secondary school in the southern campus, part of AMU's long commitment to women's education.",
    position: at(27.89862, 78.07785),
    footprint: { w: 2.0, h: 1.6 },
    style: {
      wall: 0x9c6b4c,
      wallDark: 0x704a35,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 84,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 120 },
    amenities: ["School alumni", "Assembly hall", "Library"],
    actions: [
      action("School alumni", "/directory?q=Senior%20Secondary%20Girls", "☰"),
      action("School events", "/events?tag=school", "✦"),
    ],
  },
  {
    id: "amu-girls-school",
    name: "AMU Girls' School",
    shortLabel: "AMU Girls' School",
    kind: "academic",
    blurb:
      "The girls' school beside the women's campus, where many Alig families begin their AMU story.",
    position: at(27.89842, 78.08492),
    footprint: { w: 1.8, h: 1.4 },
    style: {
      wall: 0xa06a4e,
      wallDark: 0x744a36,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 80,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 100 },
    amenities: ["School alumni", "Playground", "Library"],
    actions: [
      action("School alumni", "/directory?q=AMU%20Girls%20School", "☰"),
      action("School events", "/events?tag=school", "✦"),
    ],
  },
  {
    id: "abdullah-school",
    name: "Abdullah School",
    shortLabel: "Abdullah School",
    kind: "academic",
    blurb:
      "A school of the women's campus, named for Sheikh Abdullah, the founder of women's education at Aligarh.",
    position: at(27.89608, 78.08381),
    footprint: { w: 1.8, h: 1.4 },
    style: {
      wall: 0x966348,
      wallDark: 0x6c4532,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 80,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 100 },
    amenities: ["School alumni", "Courtyard", "Library"],
    actions: [
      action("School alumni", "/directory?q=Abdullah%20School", "☰"),
      action("Women's education", "/events?tag=women", "✦"),
    ],
  },
  {
    // Real address (27.9188, 78.0648) is a few hundred metres west of the
    // mapped campus edge, so the hall is pinned to the western boundary.
    id: "dr-br-ambedkar-hall",
    name: "Dr. B. R. Ambedkar Hall",
    shortLabel: "Ambedkar Hall",
    kind: "halls",
    blurb:
      "A north-west hall just beyond the western campus edge, across the Ramghat Road side of the wall.",
    position: at(27.91880, 78.06700),
    footprint: { w: 1.8, h: 1.4 },
    style: {
      wall: 0x7d5a42,
      wallDark: 0x5a3f2e,
      roof: CREAM,
      accent: 0xc39b45,
      height: 88,
      arches: true,
      lawn: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 80 },
    focusHallId: "dr-br-ambedkar-hall",
    amenities: ["Common room", "Reading room", "West-campus gate"],
    actions: [
      action("Ambedkar Hall members", "/directory?hall=dr-br-ambedkar-hall", "☰"),
      action("Hall stories", "/events?tag=hall-stories", "✦"),
    ],
  },
  {
    // Real address (27.8945, 78.0626) sits just outside the south-west corner
    // of the mapped campus; shown on the southern city edge.
    id: "amu-city-school",
    name: "AMU City School",
    shortLabel: "City School",
    kind: "academic",
    blurb:
      "The university's city school on the south-western edge, where many Alig families begin their AMU story.",
    position: at(27.89600, 78.06720),
    footprint: { w: 1.6, h: 1.3 },
    style: {
      wall: 0x9a6a4e,
      wallDark: 0x6f4a36,
      roof: CREAM,
      accent: 0xd9b96b,
      height: 78,
      arches: true,
    },
    phase: 1,
    room: { type: "directory", capacity: 100 },
    amenities: ["School alumni", "Assembly hall", "Playground"],
    actions: [
      action("City School alumni", "/directory?q=City%20School", "☰"),
      action("School events", "/events?tag=school", "✦"),
    ],
  },
];

export const LANDMARKS_BY_ID: Record<string, Landmark> = Object.fromEntries(
  LANDMARKS.map((landmark) => [landmark.id, landmark]),
);

export function getLandmark(id?: string | null): Landmark | undefined {
  return id ? LANDMARKS_BY_ID[id] : undefined;
}

/** Top-level buildings only (satellites are rendered but grouped in the UI). */
export const PRIMARY_LANDMARKS = LANDMARKS.filter((l) => !l.parentId);

export function landmarksForHall(hallId: string): Landmark[] {
  return LANDMARKS.filter(
    (landmark) =>
      landmark.focusHallId === hallId || landmark.hallIds?.includes(hallId),
  );
}

export function landmarksForDepartment(departmentId: string): Landmark[] {
  return LANDMARKS.filter(
    (landmark) =>
      landmark.focusDepartmentId === departmentId ||
      landmark.departmentIds?.includes(departmentId),
  );
}

/**
 * Which zone is a grid point in? Used by both the Phaser scene (to label the
 * HUD) and the realtime service (to decide who can hear whom).
 * Footprints are padded slightly so walking "up to the door" counts.
 */
export function zoneAt(point: GridPoint, radius = 1.4): Landmark | null {
  // Footprints can overlap on the compressed grid (e.g. Sir Ziauddin Hall's
  // door sits inside the padded edge of Computer Science). When more than one
  // contains the point, the nearest centre wins so the HUD names the building
  // actually being entered rather than whichever was declared first.
  let containing: Landmark | null = null;
  let containingDistance = Infinity;
  for (const landmark of LANDMARKS) {
    const { x, y } = landmark.position;
    const halfW = landmark.footprint.w / 2;
    const halfH = landmark.footprint.h / 2;
    if (
      point.x >= x - halfW - 0.6 &&
      point.x <= x + halfW + 0.6 &&
      point.y >= y - halfH - 0.6 &&
      point.y <= y + halfH + 0.6
    ) {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (distance < containingDistance) {
        containing = landmark;
        containingDistance = distance;
      }
    }
  }
  if (containing) return containing;

  let nearest: Landmark | null = null;
  let best = radius;
  for (const landmark of LANDMARKS) {
    const distance = Math.hypot(point.x - landmark.position.x, point.y - landmark.position.y);
    if (distance < best) {
      best = distance;
      nearest = landmark;
    }
  }
  return nearest;
}

/** Convenience for building per-building activity counts in the HUD. */
export function landmarksByKind(kind: ZoneKind): Landmark[] {
  return LANDMARKS.filter((landmark) => landmark.kind === kind);
}
