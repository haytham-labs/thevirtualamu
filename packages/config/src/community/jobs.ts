import type { FacultyKind } from "../university/departments";

export type JobType = "Internship" | "Full-time" | "Part-time" | "Contract";

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  type: JobType;
  faculty?: FacultyKind;
  departmentId?: string;
  blurb: string;
  postedBy: string;
  postedByHall: string;
  postedAt: string;
  referral: boolean;
  xpReward: number;
  tags: string[];
}

/** Demo bounty board. Phase 2 swaps this for the Prisma-backed `JobPosting` model. */
export const JOB_POSTINGS: JobPosting[] = [
  {
    id: "job-1",
    title: "Frontend Engineer (React / TypeScript)",
    company: "Zetwerk",
    location: "Bengaluru · Hybrid",
    type: "Full-time",
    faculty: "engineering",
    departmentId: "computer-engineering",
    blurb:
      "Building supply-chain tooling at scale. AMU alums on the team; referrals fast-tracked.",
    postedBy: "Ayesha Siddiqui",
    postedByHall: "Abdullah Hall",
    postedAt: "2026-11-08",
    referral: true,
    xpReward: 200,
    tags: ["react", "typescript", "frontend"],
  },
  {
    id: "job-2",
    title: "Summer Internship — Product Analytics",
    company: "Flipkart",
    location: "Remote · India",
    type: "Internship",
    faculty: "commerce",
    departmentId: "commerce",
    blurb:
      "10-week internship for penultimate-year students. SQL, experimentation and a lot of curiosity.",
    postedBy: "Faizan Ahmad",
    postedByHall: "Sulaiman Hall",
    postedAt: "2026-11-05",
    referral: true,
    xpReward: 150,
    tags: ["analytics", "internship", "sql"],
  },
  {
    id: "job-3",
    title: "Resident Medical Officer",
    company: "Apollo Hospitals",
    location: "Hyderabad · On-site",
    type: "Full-time",
    faculty: "medicine",
    departmentId: "medicine",
    blurb:
      "JNMCH graduates preferred. Structured mentorship in the first six months, with alumni on call.",
    postedBy: "Dr. Zoya Rahman",
    postedByHall: "Indira Gandhi Hall",
    postedAt: "2026-11-02",
    referral: false,
    xpReward: 250,
    tags: ["medicine", "clinical", "residency"],
  },
  {
    id: "job-4",
    title: "Legal Associate — Corporate & Tech",
    company: "Trilegal",
    location: "Mumbai · Hybrid",
    type: "Full-time",
    faculty: "law",
    departmentId: "law",
    blurb:
      "Tech transactions and data protection. Open to final-year law students and recent graduates.",
    postedBy: "Sara Khan",
    postedByHall: "Sarojini Naidu Hall",
    postedAt: "2026-10-29",
    referral: true,
    xpReward: 200,
    tags: ["law", "corporate", "privacy"],
  },
  {
    id: "job-5",
    title: "Founding Engineer — Climate Tech",
    company: "Sahyadri Labs",
    location: "Pune · On-site",
    type: "Full-time",
    faculty: "engineering",
    departmentId: "electrical-engineering",
    blurb:
      "Early-stage team building grid-scale storage software. Equity-heavy, impact-heavy.",
    postedBy: "Hamza Iqbal",
    postedByHall: "Nadeem Tarin Hall",
    postedAt: "2026-10-25",
    referral: true,
    xpReward: 300,
    tags: ["startup", "climate", "hardware"],
  },
  {
    id: "job-6",
    title: "Brand & Content Strategist",
    company: "Nykaa",
    location: "Gurugram · Hybrid",
    type: "Full-time",
    faculty: "arts",
    departmentId: "english",
    blurb:
      "For the people who wrote for the campus magazine and never stopped. Portfolio over pedigree.",
    postedBy: "Mariam Husain",
    postedByHall: "Abdullah Hall",
    postedAt: "2026-10-21",
    referral: false,
    xpReward: 150,
    tags: ["content", "marketing", "writing"],
  },
  {
    id: "job-7",
    title: "Business Analyst — Supply Chain",
    company: "Unilever",
    location: "Mumbai · On-site",
    type: "Full-time",
    faculty: "management",
    departmentId: "management",
    blurb:
      "MBA hires with a bias for operations. Structured rotations and a strong AMU alumni cohort.",
    postedBy: "Arjun Mehta",
    postedByHall: "Ross Masood Hall",
    postedAt: "2026-10-18",
    referral: true,
    xpReward: 200,
    tags: ["operations", "mba", "supply-chain"],
  },
  {
    id: "job-8",
    title: "Research Fellowship — Digital Archives",
    company: "Maulana Azad Library",
    location: "Aligarh · On-site",
    type: "Contract",
    faculty: "arts",
    departmentId: "library-science",
    blurb:
      "Digitise, describe and publish rare manuscripts. Ideal for library-science and history graduates.",
    postedBy: "Prof. Naseem Akhtar",
    postedByHall: "Faculty",
    postedAt: "2026-10-12",
    referral: false,
    xpReward: 120,
    tags: ["research", "archives", "library"],
  },
];
