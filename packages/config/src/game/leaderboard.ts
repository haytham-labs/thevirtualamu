import { HALLS } from "../university/halls";

/**
 * Seed performance for the inter-hall leaderboard. Deterministic, so the demo
 * looks alive before a single XP ledger row exists. Phase 2 replaces these
 * numbers with aggregates over `XpLedger`.
 */
export interface HallStanding {
  hallId: string;
  xp: number;
  mentorshipHours: number;
  referrals: number;
  fundraisingInr: number;
  members: number;
}

const RAW: Record<string, [number, number, number, number, number]> = {
  "sir-syed-hall": [18420, 212, 34, 480000, 1180],
  "abdullah-hall": [17110, 246, 29, 520000, 940],
  "sulaiman-hall": [15260, 168, 41, 310000, 870],
  "aftab-hall": [13980, 154, 22, 260000, 760],
  "viqar-ul-mulk-hall": [12840, 141, 19, 220000, 690],
  "indira-gandhi-hall": [12600, 189, 24, 340000, 710],
  "mohsin-ul-mulk-hall": [11020, 118, 17, 180000, 640],
  "sarojini-naidu-hall": [10480, 152, 21, 290000, 580],
  "mumtaz-hall": [9310, 96, 12, 140000, 520],
  "ross-masood-hall": [8760, 88, 15, 210000, 490],
  "nadeem-tarin-hall": [8220, 104, 26, 390000, 460],
  "allama-iqbal-hall": [7640, 79, 11, 120000, 430],
  nrsc: [6980, 132, 18, 150000, 1250],
};

export const HALL_STANDINGS: HallStanding[] = HALLS.map((hall) => {
  const [xp, mentorshipHours, referrals, fundraisingInr, members] =
    RAW[hall.id] ?? [4000, 40, 6, 80000, 300];
  return { hallId: hall.id, xp, mentorshipHours, referrals, fundraisingInr, members };
});

export type LeaderboardMetric = "xp" | "mentorship" | "referrals" | "fundraising";

export const METRIC_META: Record<
  LeaderboardMetric,
  { label: string; unit: string; format: (value: number) => string }
> = {
  xp: { label: "XP", unit: "XP", format: (value) => value.toLocaleString("en-IN") },
  mentorship: { label: "Mentorship", unit: "hrs", format: (value) => `${value} hrs` },
  referrals: { label: "Referrals", unit: "posted", format: (value) => `${value}` },
  fundraising: {
    label: "Fundraising",
    unit: "INR",
    format: (value) => `₹${(value / 100000).toFixed(1)}L`,
  },
};

export function rankHalls(metric: LeaderboardMetric): HallStanding[] {
  return [...HALL_STANDINGS].sort((a, b) => {
    if (metric === "mentorship") return b.mentorshipHours - a.mentorshipHours;
    if (metric === "referrals") return b.referrals - a.referrals;
    if (metric === "fundraising") return b.fundraisingInr - a.fundraisingInr;
    return b.xp - a.xp;
  });
}

/** Batch standings for the "graduating batch" tab. */
export interface BatchStanding {
  batch: number;
  xp: number;
  members: number;
  mentorshipHours: number;
}

export const BATCH_STANDINGS: BatchStanding[] = [
  { batch: 1998, xp: 12400, members: 320, mentorshipHours: 186 },
  { batch: 2004, xp: 14800, members: 410, mentorshipHours: 224 },
  { batch: 2009, xp: 16200, members: 480, mentorshipHours: 268 },
  { batch: 2014, xp: 18900, members: 560, mentorshipHours: 312 },
  { batch: 2019, xp: 17100, members: 620, mentorshipHours: 241 },
  { batch: 2024, xp: 13200, members: 690, mentorshipHours: 158 },
  { batch: 2026, xp: 8600, members: 740, mentorshipHours: 74 },
];
