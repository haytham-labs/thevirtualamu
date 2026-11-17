import {
  AVATAR_FACES,
  AVATAR_PRESETS,
  DEPARTMENTS,
  DEPARTMENTS_BY_ID,
  HALLS,
  HALLS_BY_ID,
  getLandmark,
  withFace,
} from "@amu/config";
import type { AvatarConfig, FaceId, Landmark } from "@amu/config";
import type { Role } from "@amu/shared";
import { hashUnit, mulberry32 } from "@amu/shared";

export interface Person {
  id: string;
  name: string;
  role: Role;
  hallId?: string;
  departmentId?: string;
  batchYear: number;
  city: string;
  country: string;
  headline: string;
  company?: string;
  avatar: AvatarConfig;
  verified: boolean;
  openToMentor: boolean;
  xp: number;
  /** Where this person tends to hang out on the map. */
  spotId: string;
  joinedLabel: string;
}

const FIRST_NAMES = [
  "Ayesha", "Zoya", "Sara", "Mariam", "Fatima", "Alina", "Nida", "Sana", "Rukhsar", "Iqra",
  "Faizan", "Hamza", "Zaid", "Amaan", "Rehan", "Sahil", "Umar", "Bilal", "Arjun", "Kabir",
  "Areeba", "Mehreen", "Hiba", "Anam", "Sadia", "Tanya", "Rohit", "Imran", "Shayaan", "Adnan",
  "Nashrah", "Yusra", "Aiman", "Kashish", "Shreya", "Omar", "Talha", "Ayaan", "Danish", "Faisal",
  "Noor", "Sabah", "Junaid", "Sufyan", "Haris", "Maha", "Rida", "Adeel", "Zainab", "Tariq",
];

const LAST_NAMES = [
  "Khan", "Siddiqui", "Ahmad", "Rahman", "Husain", "Ansari", "Qureshi", "Farooqui",
  "Akhtar", "Zaidi", "Mirza", "Sheikh", "Hashmi", "Naqvi", "Basit", "Nizami",
  "Alvi", "Chishti", "Suhail", "Parvez", "Mehta", "Sharma", "Verma", "Iyer",
];

/**
 * The demo directory is generated, so give each person a head style that
 * matches their first name. Curated profiles are assigned by hand.
 */
const FEMININE_NAMES = new Set([
  "Ayesha", "Zoya", "Sara", "Mariam", "Fatima", "Alina", "Nida", "Sana", "Rukhsar",
  "Iqra", "Areeba", "Mehreen", "Hiba", "Anam", "Sadia", "Tanya", "Nashrah", "Yusra",
  "Aiman", "Kashish", "Shreya", "Noor", "Sabah", "Maha", "Rida", "Zainab",
]);

const WOMEN_FACE_IDS: FaceId[] = AVATAR_FACES.filter((face) => face.group === "women").map(
  (face) => face.id,
);
const MEN_FACE_IDS: FaceId[] = AVATAR_FACES.filter((face) => face.group === "men").map(
  (face) => face.id,
);

function faceForName(name: string): FaceId {
  const pool = FEMININE_NAMES.has(name.split(" ")[0] ?? "") ? WOMEN_FACE_IDS : MEN_FACE_IDS;
  return pool[Math.floor(hashUnit(`face:${name}`) * pool.length) % pool.length];
}

const CITIES: { city: string; country: string }[] = [
  { city: "Aligarh", country: "India" },
  { city: "Delhi", country: "India" },
  { city: "Mumbai", country: "India" },
  { city: "Bengaluru", country: "India" },
  { city: "Hyderabad", country: "India" },
  { city: "Lucknow", country: "India" },
  { city: "Pune", country: "India" },
  { city: "Dubai", country: "UAE" },
  { city: "Riyadh", country: "Saudi Arabia" },
  { city: "London", country: "United Kingdom" },
  { city: "Toronto", country: "Canada" },
  { city: "New York", country: "United States" },
  { city: "Singapore", country: "Singapore" },
  { city: "Sydney", country: "Australia" },
];

const COMPANIES = [
  "Google", "Microsoft", "Zetwerk", "Flipkart", "Apollo Hospitals", "Trilegal",
  "Unilever", "Deloitte", "TCS", "Infosys", "Sahyadri Labs", "AMU",
  "AIIMS", "Independent", "Nykaa", "Razorpay", "Wipro", "Campus Foundry",
];

const HEADLINES: Record<Role, string[]> = {
  alumni: [
    "Product engineer · mentoring the next batch",
    "Founder · building in climate and health",
    "Corporate lawyer ·moot court coach",
    "Consultant · ex-ZHCET, now in strategy",
    "Doctor · community health and residency mentoring",
    "Design lead · hiring from the campus",
  ],
  student: [
    "Final-year CSE · looking for an internship",
    "Research scholar · digital archives",
    "Debating society secretary",
    "MBBS intern · curious about public health",
    "Placement coordinator · Commerce",
    "Second-year law · moot court enthusiast",
  ],
  faculty: [
    "Professor · history of the Aligarh Movement",
    "Associate professor · computer systems",
    "Faculty · economics and public policy",
    "Librarian · digitised manuscripts",
    "Faculty · community medicine",
  ],
  staff: [
    "Alumni Office · verifications and events",
    "Library desk · archives and access",
    "Hostel administration · hall welfare",
    "Placement cell · employer relations",
  ],
  affiliate: [
    "Visiting fellow · campus heritage",
    "Partner · student scholarships",
    "Friend of AMU · city chapter",
  ],
};

const MENTOR_ROLES: Role[] = ["alumni", "faculty"];

function pick<T>(rand: () => number, list: T[]): T {
  return list[Math.floor(rand() * list.length) % list.length];
}

function makePeople(count: number): Person[] {
  const rand = mulberry32(1920_1875);
  const people: Person[] = [];

  for (let index = 0; index < count; index += 1) {
    const roleRoll = rand();
    const role: Role =
      roleRoll < 0.62 ? "alumni" : roleRoll < 0.84 ? "student" : roleRoll < 0.93 ? "faculty" : roleRoll < 0.98 ? "staff" : "affiliate";

    const hallPool = role === "alumni" || role === "student" ? HALLS : [];
    const hall = hallPool.length ? pick(rand, hallPool) : undefined;
    const department = pick(rand, DEPARTMENTS);
    const place = pick(rand, CITIES);
    const first = pick(rand, FIRST_NAMES);
    const last = pick(rand, LAST_NAMES);
    const batchYear = 1978 + Math.floor(rand() * 47);
    const company = role === "student" ? undefined : pick(rand, COMPANIES);
    const preset = withFace(
      AVATAR_PRESETS[index % AVATAR_PRESETS.length],
      faceForName(`${first} ${last}`),
    );

    // Most people are near their department; a third float around social spots.
    const socialSpots = ["strachey-hall", "central-canteen", "maulana-azad-library", "shamshad-market"];
    const spotId =
      rand() < 0.34 ? pick(rand, socialSpots) : department.landmarkId;

    people.push({
      id: `person-${index + 1}`,
      name: `${first} ${last}`,
      role,
      hallId: hall?.id,
      departmentId: department.id,
      batchYear,
      city: place.city,
      country: place.country,
      headline: pick(rand, HEADLINES[role]),
      company,
      avatar: preset,
      verified: role !== "student" ? rand() > 0.1 : rand() > 0.35,
      openToMentor: MENTOR_ROLES.includes(role) ? rand() > 0.2 : rand() > 0.72,
      xp: Math.floor(rand() * 2400) + 40,
      spotId,
      joinedLabel: role === "student" ? "Class of " + (2026 + Math.floor(rand() * 3)) : `${company ?? "AMU"}`,
    });
  }

  return people;
}

/** Hand-authored profiles for narrative continuity with memories/events. */
const CURATED: Person[] = [
  {
    id: "person-ayesha",
    name: "Ayesha Siddiqui",
    role: "alumni",
    hallId: "abdullah-hall",
    departmentId: "computer-engineering",
    batchYear: 2019,
    city: "Bengaluru",
    country: "India",
    headline: "Product engineer · mentoring women in tech",
    company: "Google",
    avatar: AVATAR_PRESETS[2],
    verified: true,
    openToMentor: true,
    xp: 2140,
    spotId: "maulana-azad-library",
    joinedLabel: "Google",
  },
  {
    id: "person-faizan",
    name: "Faizan Ahmad",
    role: "alumni",
    hallId: "sulaiman-hall",
    departmentId: "mechanical-engineering",
    batchYear: 2011,
    city: "Mumbai",
    country: "India",
    headline: "Operations lead · still plays courtyard cricket",
    company: "Unilever",
    avatar: AVATAR_PRESETS[0],
    verified: true,
    openToMentor: true,
    xp: 1880,
    spotId: "central-canteen",
    joinedLabel: "Unilever",
  },
  {
    id: "person-zoya",
    name: "Dr. Zoya Rahman",
    role: "faculty",
    hallId: "indira-gandhi-hall",
    departmentId: "medicine",
    batchYear: 2004,
    city: "Aligarh",
    country: "India",
    headline: "Community medicine · JNMCH",
    company: "AMU",
    avatar: AVATAR_PRESETS[4],
    verified: true,
    openToMentor: true,
    xp: 3260,
    spotId: "jnmch",
    joinedLabel: "JNMCH",
  },
  {
    id: "person-sara",
    name: "Sara Khan",
    role: "alumni",
    hallId: "sarojini-naidu-hall",
    departmentId: "law",
    batchYear: 2016,
    city: "Delhi",
    country: "India",
    headline: "Tech lawyer · moot court coach",
    company: "Trilegal",
    avatar: AVATAR_PRESETS[7],
    verified: true,
    openToMentor: true,
    xp: 2410,
    spotId: "strachey-hall",
    joinedLabel: "Trilegal",
  },
  {
    id: "person-hamza",
    name: "Hamza Iqbal",
    role: "alumni",
    hallId: "nadeem-tarin-hall",
    departmentId: "electrical-engineering",
    batchYear: 2020,
    city: "Pune",
    country: "India",
    headline: "Founder · climate tech, hiring two engineers",
    company: "Sahyadri Labs",
    avatar: AVATAR_PRESETS[1],
    verified: true,
    openToMentor: true,
    xp: 1980,
    spotId: "central-canteen",
    joinedLabel: "Sahyadri Labs",
  },
  {
    id: "person-naseem",
    name: "Prof. Naseem Akhtar",
    role: "faculty",
    departmentId: "history",
    batchYear: 1987,
    city: "Aligarh",
    country: "India",
    headline: "Historian of the Aligarh Movement · archive lead",
    company: "AMU",
    avatar: AVATAR_PRESETS[4],
    verified: true,
    openToMentor: true,
    xp: 4120,
    spotId: "maulana-azad-library",
    joinedLabel: "AMU",
  },
];

export const PEOPLE: Person[] = [...CURATED, ...makePeople(54)];

export const PEOPLE_BY_ID: Record<string, Person> = Object.fromEntries(
  PEOPLE.map((person) => [person.id, person]),
);

export function getPerson(id?: string | null): Person | undefined {
  return id ? PEOPLE_BY_ID[id] : undefined;
}

export interface DirectoryFilters {
  q?: string;
  role?: Role | "all";
  hallId?: string;
  departmentId?: string;
  batchYear?: number | string;
  mentorOnly?: boolean;
  facultyKind?: string;
  limit?: number;
}

export function filterPeople(filters: DirectoryFilters): Person[] {
  const query = filters.q?.trim().toLowerCase() ?? "";
  const batch = filters.batchYear ? Number(filters.batchYear) : undefined;

  const results = PEOPLE.filter((person) => {
    if (filters.role && filters.role !== "all" && person.role !== filters.role) return false;
    if (filters.hallId && person.hallId !== filters.hallId) return false;
    if (filters.departmentId && person.departmentId !== filters.departmentId) return false;
    if (batch && person.batchYear !== batch) return false;
    if (filters.mentorOnly && !person.openToMentor) return false;

    if (filters.facultyKind) {
      const department = DEPARTMENTS_BY_ID[person.departmentId ?? ""];
      const landmark = getLandmark(department?.landmarkId);
      if (department?.facultyKind !== filters.facultyKind && landmark?.kind !== filters.facultyKind) {
        return false;
      }
    }

    if (query) {
      const haystack = [
        person.name,
        person.headline,
        person.company,
        person.city,
        HALLS_BY_ID[person.hallId ?? ""]?.name,
        DEPARTMENTS_BY_ID[person.departmentId ?? ""]?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  return filters.limit ? results.slice(0, filters.limit) : results;
}

/** Who is "in" a building — used by the zone panel and presence labels. */
export function peopleForLandmark(landmark: Landmark): Person[] {
  const hallIds =
    landmark.hallIds ?? (landmark.focusHallId ? [landmark.focusHallId] : []);
  const departmentIds =
    landmark.departmentIds ??
    (landmark.focusDepartmentId ? [landmark.focusDepartmentId] : []);

  const matched = PEOPLE.filter(
    (person) =>
      (person.hallId && hallIds.includes(person.hallId)) ||
      (person.departmentId && departmentIds.includes(person.departmentId)) ||
      person.spotId === landmark.id,
  );

  if (matched.length > 0) return matched;

  // Sports venues, gates and markets: show a rotating cast of regulars.
  const seed = Math.floor(hashUnit(landmark.id) * (PEOPLE.length - 8));
  return PEOPLE.slice(seed, seed + 6);
}

export function mockPresence(landmarkId: string): number {
  return 6 + Math.floor(hashUnit(`presence:${landmarkId}`) * 54);
}

export function batchYears(): number[] {
  return [...new Set(PEOPLE.map((person) => person.batchYear))].sort((a, b) => b - a);
}
