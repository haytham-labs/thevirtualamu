export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  glyph: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/campus", label: "Campus map", shortLabel: "Map", glyph: "◈" },
  { href: "/directory", label: "Directory", shortLabel: "Directory", glyph: "☰" },
  { href: "/thoughts", label: "Chowk", shortLabel: "Chowk", glyph: "✎" },
  { href: "/matrimonials", label: "Rishtas", shortLabel: "Rishtas", glyph: "♡" },
  { href: "/jobs", label: "Quests", shortLabel: "Quests", glyph: "✦" },
  { href: "/events", label: "Events", shortLabel: "Events", glyph: "◉" },
  { href: "/leaderboard", label: "Ranks", shortLabel: "Ranks", glyph: "▲" },
  { href: "/globe", label: "Globe", shortLabel: "Globe", glyph: "◎" },
];

export const QUICK_JUMP = [
  { href: "/directory", label: "Find an Alig", glyph: "☰" },
  { href: "/jobs", label: "Job board", glyph: "▤" },
  { href: "/jobs?tab=quests", label: "Bounties", glyph: "✦" },
  { href: "/events", label: "Events", glyph: "◉" },
  { href: "/thoughts", label: "The Chowk", glyph: "✎" },
  { href: "/matrimonials", label: "Rishtas", glyph: "♡" },
  { href: "/leaderboard", label: "Halls", glyph: "▲" },
  { href: "/globe", label: "Globe", glyph: "◎" },
];
