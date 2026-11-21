import type { HallKind } from "@amu/shared";

/** A residential hall or the Non-Resident Students' Centre. */
export interface Hall {
  id: string;
  name: string;
  shortName: string;
  kind: HallKind;
  /** Hex accent used for badges, leaderboard bars and map pennants. */
  color: string;
  /** One line of nostalgia, shown on directory cards and hall profiles. */
  vibe: string;
  blurb: string;
}

export const HALLS: Hall[] = [
  {
    id: "sir-syed-hall",
    name: "Sir Syed Hall (North & South)",
    shortName: "Sir Syed",
    kind: "men",
    color: "#8c4436",
    vibe: "Where the first Aligs learned to argue, organise and serve.",
    blurb:
      "The oldest residential cluster on campus and the spiritual centre of student life. Home to debating societies, late-night chai arguments and generations of hall spirit.",
  },
  {
    id: "aftab-hall",
    name: "Aftab Hall",
    shortName: "Aftab",
    kind: "men",
    color: "#a9644c",
    vibe: "Balconies full of debate, courtyards full of cricket.",
    blurb:
      "Known across campus for its courtyard matches, its poets and an unshakeable loyalty to the hall pennant.",
  },
  {
    id: "sulaiman-hall",
    name: "Sulaiman Hall",
    shortName: "Sulaiman",
    kind: "men",
    color: "#6f3329",
    vibe: "Quiet corridors, loud achievements.",
    blurb:
      "A hall of engineers, medics and midnight readers. If a lamp is on at 3 a.m., it is probably someone from Sulaiman preparing for a viva.",
  },
  {
    id: "mohsin-ul-mulk-hall",
    name: "Mohsin-ul-Mulk Hall",
    shortName: "Mohsin",
    kind: "men",
    color: "#c4876a",
    vibe: "Old sandstone, older friendships.",
    blurb:
      "A classic Aligarh hall where the mess menu is debated with the seriousness of a parliamentary bill.",
  },
  {
    id: "viqar-ul-mulk-hall",
    name: "Viqar-ul-Mulk Hall",
    shortName: "VM Hall",
    kind: "men",
    color: "#b0714f",
    vibe: "The hall that never misses a mushaira.",
    blurb:
      "Poetry, politics and a legendary sherwani collection. VM Hall turns every ordinary evening into an occasion.",
  },
  {
    id: "mumtaz-hall",
    name: "Mumtaz Hall",
    shortName: "Mumtaz",
    kind: "men",
    color: "#9d6a3f",
    vibe: "Small hall, large personality.",
    blurb:
      "Compact, warm and impossible to walk through without being pulled into a conversation.",
  },
  {
    id: "ross-masood-hall",
    name: "Ross Masood Hall",
    shortName: "Ross Masood",
    kind: "men",
    color: "#7c4a3a",
    vibe: "Architecture that makes you stand up straighter.",
    blurb:
      "Its arches and corridors are a favourite backdrop for graduation photographs and reunion walks.",
  },
  {
    id: "nadeem-tarin-hall",
    name: "Nadeem Tarin Hall",
    shortName: "Nadeem Tarin",
    kind: "men",
    color: "#a8563f",
    vibe: "New energy with an old Aligarh heart.",
    blurb:
      "A newer hall with a fast-growing alumni network and a reputation for startup founders.",
  },
  {
    id: "allama-iqbal-hall",
    name: "Allama Iqbal Hall",
    shortName: "Iqbal Hall",
    kind: "men",
    color: "#8a5a44",
    vibe: "Words live here.",
    blurb:
      "Named for the poet-philosopher whose verse still echoes through AMU's literary circles.",
  },
  {
    id: "abdullah-hall",
    name: "Abdullah Hall",
    shortName: "Abdullah",
    kind: "women",
    color: "#b3607a",
    vibe: "The hall that raised a generation of leaders.",
    blurb:
      "One of AMU's most storied women's halls, with a fierce record in academics, debating and student welfare.",
  },
  {
    id: "indira-gandhi-hall",
    name: "Indira Gandhi Hall",
    shortName: "IG Hall",
    kind: "women",
    color: "#c06a86",
    vibe: "Grace, grit and late-night study circles.",
    blurb:
      "A vibrant women's hall known for cultural performances, community kitchens and exam-season camaraderie.",
  },
  {
    id: "sarojini-naidu-hall",
    name: "Sarojini Naidu Hall",
    shortName: "SN Hall",
    kind: "women",
    color: "#a95d8e",
    vibe: "Where the campus finds its voice.",
    blurb:
      "Home to orators, editors and organisers, with a strong tradition of women-led campus initiatives.",
  },
  {
    id: "hadi-hasan-hall",
    name: "Hadi Hasan Hall",
    shortName: "Hadi Hasan",
    kind: "men",
    color: "#8f5a44",
    vibe: "Persian verse, evening courtyards and the medical quarter next door.",
    blurb:
      "A north-campus hall beside JNMCH, named for the scholar of Persian and Urdu. Its reading room and courtyards are a short walk from the medical colony.",
  },
  {
    id: "mohammad-habib-hall",
    name: "Mohammad Habib Hall",
    shortName: "Mohammad Habib",
    kind: "men",
    color: "#7f5138",
    vibe: "History on the walls, arguments in the corridors.",
    blurb:
      "Named for the historian whose work shaped medieval Indian studies. A quieter north-west hall with a strong reading-room culture and a long line of teachers and archivists.",
  },
  {
    id: "dr-br-ambedkar-hall",
    name: "Dr. B. R. Ambedkar Hall",
    shortName: "Ambedkar Hall",
    kind: "men",
    color: "#6f5a46",
    vibe: "A newer hall with an old Alig welcome.",
    blurb:
      "A north-west hall on the city side of campus, home to a growing community of students from across Uttar Pradesh and beyond.",
  },
  {
    id: "begum-sultan-jahan-hall",
    name: "Begum Sultan Jahan Hall",
    shortName: "Begum Sultan Jahan",
    kind: "women",
    color: "#a9635c",
    vibe: "A reformer's name, a garden of one's own.",
    blurb:
      "A women's hall near the western edge, named for the educationist Begum Sultan Jahan of Bhopal. Known for its garden, its study circles and its outreach work.",
  },
  {
    id: "bibi-fatima-hall",
    name: "Bibi Fatima Hall",
    shortName: "Bibi Fatima",
    kind: "women",
    color: "#b06a6d",
    vibe: "Quiet corridors, loud results.",
    blurb:
      "A women's hall by Minto Circle, carrying a long association with women's education at AMU and a fierce exam-season study culture.",
  },
  {
    id: "begum-azeezun-nisa-hall",
    name: "Begum Azeezun Nisa Hall",
    shortName: "Begum Azeezun Nisa",
    kind: "women",
    color: "#a4667f",
    vibe: "Teacher-scholars in the making.",
    blurb:
      "A north-east women's hall with a strong link to teacher education and community outreach, a short walk from the medical quarter.",
  },
  {
    id: "sir-ziauddin-hall",
    name: "Sir Ziauddin Hall",
    shortName: "Sir Ziauddin",
    kind: "men",
    color: "#94513d",
    vibe: "Four hostels, one gate, an endless supply of hall pride.",
    blurb:
      "A north-campus hall named after Sir Ziauddin Ahmad, the mathematician and vice-chancellor who shaped modern AMU. Its hostels sit just inside Centenary Gate, within walking distance of the science faculty.",
  },
  {
    id: "nrsc",
    name: "Non-Resident Students' Centre (NRSC)",
    shortName: "NRSC",
    kind: "nrsc",
    color: "#c39b45",
    vibe: "Day scholars, same Aligarh soul.",
    blurb:
      "The hub for day scholars who commute in from Aligarh city and nearby towns. Lockers, quiet rooms, and a community that refuses to be left out of hall life.",
  },
];

export const HALLS_BY_ID: Record<string, Hall> = Object.fromEntries(
  HALLS.map((hall) => [hall.id, hall]),
);

export function getHall(id?: string | null): Hall | undefined {
  return id ? HALLS_BY_ID[id] : undefined;
}

export const HALL_GROUPS: { kind: HallKind; label: string; halls: Hall[] }[] = [
  { kind: "men", label: "Men's Halls", halls: HALLS.filter((h) => h.kind === "men") },
  { kind: "women", label: "Women's Halls", halls: HALLS.filter((h) => h.kind === "women") },
  { kind: "nrsc", label: "NRSC", halls: HALLS.filter((h) => h.kind === "nrsc") },
];
