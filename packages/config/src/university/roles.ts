import type { Role } from "@amu/shared";

export interface RoleMeta {
  id: Role;
  label: string;
  blurb: string;
  /** What this role can do once verified. Drives permission checks later. */
  can: string[];
  /** Semantic badge tone consumed by the UI package. */
  tone: "student" | "alumni" | "faculty" | "staff" | "affiliate";
  glyph: string;
}

export const ROLES: RoleMeta[] = [
  {
    id: "student",
    label: "Current Student",
    blurb: "Enrolled at AMU — school, college or research scholar.",
    can: ["Find mentors", "Post to memory wall", "Earn hall XP"],
    tone: "student",
    glyph: "S",
  },
  {
    id: "alumni",
    label: "Alumni",
    blurb: "Graduated from any AMU faculty, college or school.",
    can: ["Mentor students", "Post referrals", "Host city meets"],
    tone: "alumni",
    glyph: "A",
  },
  {
    id: "faculty",
    label: "Faculty",
    blurb: "Teaching or research staff at the university.",
    can: ["Publish research", "Moderate forums", "Open office hours"],
    tone: "faculty",
    glyph: "F",
  },
  {
    id: "staff",
    label: "Non-Teaching Staff",
    blurb: "Administration, library, labs and campus operations.",
    can: ["Share notices", "Support events", "Earn staff XP"],
    tone: "staff",
    glyph: "T",
  },
  {
    id: "affiliate",
    label: "Honorary Affiliate",
    blurb: "Well-wishers, visiting fellows and partner organisations.",
    can: ["Browse directory", "Attend events", "Sponsor bounties"],
    tone: "affiliate",
    glyph: "H",
  },
];

export const ROLES_BY_ID: Record<Role, RoleMeta> = Object.fromEntries(
  ROLES.map((role) => [role.id, role]),
) as Record<Role, RoleMeta>;
