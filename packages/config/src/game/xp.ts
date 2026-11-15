/** XP values used by both the client ledger and the server audit trail. */
export const XP_RULES = {
  onboardingComplete: 25,
  identitySubmitted: 40,
  identityVerified: 75,
  avatarCreated: 15,
  firstChat: 10,
  questAccepted: 5,
  memoryPublished: 75,
  mentorshipCompleted: 150,
  referralHired: 200,
  eventAttended: 40,
  cityMeetHosted: 250,
} as const;

export type XpSource = keyof typeof XP_RULES;

export const XP_SOURCES: { source: XpSource; label: string; xp: number }[] = [
  { source: "onboardingComplete", label: "Complete onboarding", xp: XP_RULES.onboardingComplete },
  { source: "identityVerified", label: "Verify your AMU identity", xp: XP_RULES.identityVerified },
  { source: "avatarCreated", label: "Create your Alig avatar", xp: XP_RULES.avatarCreated },
  { source: "firstChat", label: "Say salaam in a room", xp: XP_RULES.firstChat },
  { source: "memoryPublished", label: "Publish a Memory Wall post", xp: XP_RULES.memoryPublished },
  { source: "mentorshipCompleted", label: "Complete a Mentorship Chai", xp: XP_RULES.mentorshipCompleted },
  { source: "referralHired", label: "A referral gets hired", xp: XP_RULES.referralHired },
  { source: "eventAttended", label: "Attend a campus event", xp: XP_RULES.eventAttended },
  { source: "cityMeetHosted", label: "Host a city meet", xp: XP_RULES.cityMeetHosted },
];

export interface Unlockable {
  id: string;
  label: string;
  description: string;
  minXp: number;
  glyph: string;
}

/** Cosmetic + status unlocks. Phase 2 wires these to avatar parts. */
export const UNLOCKABLES: Unlockable[] = [
  { id: "hall-pennant", label: "Hall Pennant", description: "Pin your hall colours to your profile.", minXp: 0, glyph: "▲" },
  { id: "library-card", label: "Archive Card", description: "Access the digitised manuscript collection.", minXp: 100, glyph: "▤" },
  { id: "chai-table", label: "Chai Table Host", description: "Reserve a proximity table at the Central Canteen.", minXp: 250, glyph: "☕" },
  { id: "gold-stole", label: "Gold Stole", description: "Wear the alumni stole on graduation day.", minXp: 500, glyph: "✦" },
  { id: "minaret-badge", label: "Minaret Badge", description: "A rare profile badge for consistent mentorship.", minXp: 1000, glyph: "◈" },
  { id: "founders-circle", label: "Founder's Circle", description: "Invitation to the annual Strachey Hall dinner.", minXp: 2000, glyph: "◎" },
];
