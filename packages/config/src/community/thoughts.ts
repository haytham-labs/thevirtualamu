/**
 * The Chowk — short thoughts pinned to places on campus.
 *
 * Like the notice boards and steps where Aligs actually pause to think, every
 * post belongs to a real landmark. Seed posts are curated; new posts live in
 * the visitor's local browser store until Phase 3 adds accounts.
 */

export type ThoughtMood =
  | "reflective"
  | "nostalgic"
  | "hopeful"
  | "funny"
  | "grateful";

export const THOUGHT_MOOD_LABEL: Record<ThoughtMood, string> = {
  reflective: "Reflective",
  nostalgic: "Nostalgic",
  hopeful: "Hopeful",
  funny: "Light-hearted",
  grateful: "Grateful",
};

export const THOUGHT_MOOD_GLYPH: Record<ThoughtMood, string> = {
  reflective: "◌",
  nostalgic: "◫",
  hopeful: "✦",
  funny: "☺",
  grateful: "◆",
};

export interface ThoughtPost {
  id: string;
  authorName: string;
  /** Short context line, e.g. "Alumni · 2014" or "Final-year student". */
  authorMeta: string;
  hall?: string;
  /** The place this thought is pinned to. */
  landmarkId: string;
  mood: ThoughtMood;
  body: string;
  postedAt: string;
  hearts: number;
  replies: number;
  /** Locally created posts are marked so the UI can label them "You". */
  local?: boolean;
}

/**
 * Places where Aligs tend to stop and think. Each one doubles as a prompt for
 * the composer, and links back to the live map.
 */
export interface ThoughtSpot {
  landmarkId: string;
  prompt: string;
}

export const THOUGHT_SPOTS: ThoughtSpot[] = [
  {
    landmarkId: "duck-point",
    prompt: "What is the campus arguing about today?",
  },
  {
    landmarkId: "strachey-hall",
    prompt: "A line you remember from these steps.",
  },
  {
    landmarkId: "sheru-tea-stall",
    prompt: "One cup, one conversation, one memory.",
  },
  {
    landmarkId: "maulana-azad-library",
    prompt: "What are you reading, or avoiding?",
  },
  {
    landmarkId: "central-canteen",
    prompt: "Chai pe charcha — what's on your mind?",
  },
  {
    landmarkId: "athletics-club",
    prompt: "The morning thought from the old track.",
  },
  {
    landmarkId: "kennedy-auditorium",
    prompt: "Something the stage taught you.",
  },
  {
    landmarkId: "admin-block",
    prompt: "Paperwork, deadlines, or a quiet win?",
  },
];

export const THOUGHTS: ThoughtPost[] = [
  {
    id: "thought-1",
    authorName: "Ayesha Siddiqui",
    authorMeta: "Alumni · 2014",
    hall: "Abdullah Hall",
    landmarkId: "duck-point",
    mood: "reflective",
    body:
      "Duck Point has watched more debates than any debating society. Someone is always certain, someone is always late, and the ducks never take sides.",
    postedAt: "2026-11-13T08:20:00+05:30",
    hearts: 64,
    replies: 9,
  },
  {
    id: "thought-2",
    authorName: "Faizan Ahmad",
    authorMeta: "Alumni · 2009",
    hall: "Sulaiman Hall",
    landmarkId: "sheru-tea-stall",
    mood: "nostalgic",
    body:
      "One cup at Sheru's and suddenly it's 2007 again. Same kettle, same bench, slightly more grey in the beard.",
    postedAt: "2026-11-13T07:05:00+05:30",
    hearts: 91,
    replies: 14,
  },
  {
    id: "thought-3",
    authorName: "Sara Khan",
    authorMeta: "Final-year student",
    hall: "Sarojini Naidu Hall",
    landmarkId: "maulana-azad-library",
    mood: "hopeful",
    body:
      "The reading room at 2 a.m. is the most honest place on campus. Everyone is tired, nobody is pretending, and somehow the work gets done.",
    postedAt: "2026-11-12T23:40:00+05:30",
    hearts: 78,
    replies: 6,
  },
  {
    id: "thought-4",
    authorName: "Prof. Naseem Akhtar",
    authorMeta: "Faculty",
    landmarkId: "strachey-hall",
    mood: "grateful",
    body:
      "I still pause under the arches before a lecture. Thirty years in, the building has not raised its voice once.",
    postedAt: "2026-11-12T18:15:00+05:30",
    hearts: 120,
    replies: 11,
  },
  {
    id: "thought-5",
    authorName: "Hamza Iqbal",
    authorMeta: "Alumni · 2019",
    hall: "Nadeem Tarin Hall",
    landmarkId: "central-canteen",
    mood: "funny",
    body:
      "Two founders, one canteen table, and a napkin sketch. The company failed. The friendship has a better balance sheet.",
    postedAt: "2026-11-12T14:02:00+05:30",
    hearts: 54,
    replies: 4,
  },
  {
    id: "thought-6",
    authorName: "Zoya Rahman",
    authorMeta: "Alumni · 2004",
    hall: "Indira Gandhi Hall",
    landmarkId: "athletics-club",
    mood: "reflective",
    body:
      "Ran the old track this morning. The track has not changed length, but it feels a lot shorter than it did at twenty.",
    postedAt: "2026-11-11T06:30:00+05:30",
    hearts: 39,
    replies: 3,
  },
  {
    id: "thought-7",
    authorName: "Bilal Iyer",
    authorMeta: "Alumni · 2016",
    landmarkId: "kennedy-auditorium",
    mood: "hopeful",
    body:
      "First time I read my own ghazal on the Kennedy stage, my hands shook. The microphone had never been kinder.",
    postedAt: "2026-11-10T21:10:00+05:30",
    hearts: 72,
    replies: 8,
  },
  {
    id: "thought-8",
    authorName: "Sana Alvi",
    authorMeta: "Student · Women's College",
    landmarkId: "admin-block",
    mood: "hopeful",
    body:
      "Submitted the last form of the semester today. The Admin Block did not applaud, but the peon smiled. I'll take it.",
    postedAt: "2026-11-10T13:45:00+05:30",
    hearts: 45,
    replies: 5,
  },
  {
    id: "thought-9",
    authorName: "Aman Rahman",
    authorMeta: "Alumni · 2012",
    hall: "Aftab Hall",
    landmarkId: "aftab-hall",
    mood: "nostalgic",
    body:
      "The hall corridor at midnight: a bucket of chai, a borrowed charger, and an argument about whether the 2 a.m. match was worth it. It was.",
    postedAt: "2026-11-09T23:55:00+05:30",
    hearts: 83,
    replies: 12,
  },
];
