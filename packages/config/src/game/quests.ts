import type { QuestCategory } from "@amu/shared";

/**
 * Quests are the bridge between the game and real value. Each one maps to a
 * concrete action (a call, a referral, a photo) and mints XP into the hall and
 * department ledgers. Add a quest here — no engine change required.
 */
export interface Quest {
  id: string;
  title: string;
  blurb: string;
  category: QuestCategory;
  xp: number;
  /** Minutes of real effort expected. Shown as "15 min · 1 call". */
  effortMinutes: number;
  repeatable: boolean;
  cadence: "once" | "weekly" | "monthly" | "seasonal";
  /** Where completion is confirmed. "review" routes to a human queue. */
  verification: "auto" | "review";
  /** Landmark that hosts the quest, used to pin it on the map. */
  landmarkId: string;
  glyph: string;
  cta: string;
}

export const QUESTS: Quest[] = [
  {
    id: "mentorship-chai",
    title: "Mentorship Chai",
    blurb:
      "Host a 15-minute career guidance call with a current student. One chai, one honest conversation.",
    category: "mentorship",
    xp: 150,
    effortMinutes: 15,
    repeatable: true,
    cadence: "weekly",
    verification: "auto",
    landmarkId: "central-canteen",
    glyph: "☕",
    cta: "Offer a call",
  },
  {
    id: "referral-bounty",
    title: "Referral Bounty",
    blurb:
      "Post an internship or job opening open to AMU graduates. Help one Alig get their first break.",
    category: "referral",
    xp: 200,
    effortMinutes: 10,
    repeatable: true,
    cadence: "monthly",
    verification: "review",
    landmarkId: "faculty-management",
    glyph: "✦",
    cta: "Post a role",
  },
  {
    id: "memory-wall",
    title: "Memory Wall",
    blurb:
      "Upload a vintage campus photo, a hostel story or a faculty tribute to the Strachey Hall archive.",
    category: "memory",
    xp: 75,
    effortMinutes: 12,
    repeatable: true,
    cadence: "monthly",
    verification: "review",
    landmarkId: "strachey-hall",
    glyph: "▤",
    cta: "Add a memory",
  },
  {
    id: "study-circle",
    title: "Answer a Doubt",
    blurb:
      "Drop into a library study circle and answer one question in your subject. Five minutes, real impact.",
    category: "study",
    xp: 50,
    effortMinutes: 5,
    repeatable: true,
    cadence: "weekly",
    verification: "auto",
    landmarkId: "maulana-azad-library",
    glyph: "◎",
    cta: "Open study circles",
  },
  {
    id: "town-hall",
    title: "Attend a Town Hall",
    blurb:
      "Join a live Strachey Hall town hall or Founder's Day broadcast and add your voice to the room.",
    category: "event",
    xp: 40,
    effortMinutes: 30,
    repeatable: true,
    cadence: "seasonal",
    verification: "auto",
    landmarkId: "strachey-hall",
    glyph: "◉",
    cta: "See what's live",
  },
  {
    id: "faculty-publication",
    title: "Signal a Publication",
    blurb:
      "Refer a faculty paper or a student research project to the library archive so others can build on it.",
    category: "study",
    xp: 100,
    effortMinutes: 8,
    repeatable: true,
    cadence: "monthly",
    verification: "review",
    landmarkId: "maulana-azad-library",
    glyph: "▤",
    cta: "Submit a paper",
  },
  {
    id: "city-meet",
    title: "Host a City Meet",
    blurb:
      "Bring Aligs together in your city. Chai, introductions, and a photo for the Milestone Globe.",
    category: "event",
    xp: 250,
    effortMinutes: 120,
    repeatable: true,
    cadence: "seasonal",
    verification: "review",
    landmarkId: "shamshad-market",
    glyph: "◈",
    cta: "Host a meet",
  },
  {
    id: "reunion-volunteer",
    title: "Reunion Volunteer",
    blurb:
      "Help organise your batch reunion or a hall homecoming. The people who show up make the campus.",
    category: "event",
    xp: 300,
    effortMinutes: 180,
    repeatable: false,
    cadence: "seasonal",
    verification: "review",
    landmarkId: "sulaiman-hall",
    glyph: "▲",
    cta: "Volunteer",
  },
];

export const QUEST_CATEGORIES: {
  id: QuestCategory | "all";
  label: string;
  glyph: string;
}[] = [
  { id: "all", label: "All bounties", glyph: "✦" },
  { id: "mentorship", label: "Mentorship", glyph: "☕" },
  { id: "referral", label: "Referrals", glyph: "▤" },
  { id: "memory", label: "Nostalgia", glyph: "◎" },
  { id: "study", label: "Knowledge", glyph: "◈" },
  { id: "event", label: "Events", glyph: "◉" },
];

export function getQuest(id?: string | null): Quest | undefined {
  return id ? QUESTS.find((quest) => quest.id === id) : undefined;
}
