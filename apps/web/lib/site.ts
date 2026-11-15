/**
 * Site-wide constants: who runs this, where the source lives, and the one
 * sentence that describes the project.
 *
 * Everything user-visible that changes rarely lives here rather than being
 * copy-pasted into components — the same rule as campus content in
 * `@amu/config`, just for the shell around it.
 */

export const SITE = {
  name: "The Virtual AMU",
  tagline: "Aligs, everywhere.",
  description:
    "A 2D game-based campus and alumni community for Aligarh Muslim University. Walk the map, find your hall, mentor a student, and keep the Alig spirit alive from anywhere in the world.",
  disclaimer:
    "An independent community project — not an official Aligarh Muslim University product.",

  /** The organisation that maintains this repository. */
  org: {
    name: "Haytham Labs",
    url: "https://github.com/haytham-labs",
  },
  repo: "https://github.com/haytham-labs/thevirtualamu",
  issues: "https://github.com/haytham-labs/thevirtualamu/issues",

  osmCopyright: "https://www.openstreetmap.org/copyright",
} as const;

export interface FooterLink {
  href: string;
  label: string;
  /** Renders with an outward arrow and opens in a new tab. */
  external?: boolean;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

/**
 * Footer navigation. Deliberately shorter than the header: this is a map of the
 * product, not a second menu. Only routes that actually exist are listed.
 */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Explore",
    links: [
      { href: "/campus", label: "Campus map" },
      { href: "/directory", label: "Alig directory" },
      { href: "/globe", label: "Milestone Globe" },
      { href: "/leaderboard", label: "Hall standings" },
    ],
  },
  {
    heading: "Community",
    links: [
      { href: "/thoughts", label: "The Chowk" },
      { href: "/matrimonials", label: "Rishta Board" },
      { href: "/jobs", label: "Quests & jobs" },
      { href: "/events", label: "Events" },
    ],
  },
  {
    heading: "The project",
    links: [
      { href: "/onboarding", label: "Join & verify" },
      { href: "/sign-in", label: "Sign in" },
      { href: SITE.repo, label: "Source on GitHub", external: true },
      { href: SITE.issues, label: "Report an issue", external: true },
    ],
  },
];
