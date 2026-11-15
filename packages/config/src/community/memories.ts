export interface MemoryPost {
  id: string;
  authorName: string;
  hall: string;
  year: number;
  title: string;
  caption: string;
  medium: "photo" | "story" | "tribute";
  landmarkId: string;
  tone: "sand" | "lawn" | "gold" | "plum";
}

/** Curated seed for the Strachey Hall Memory Archive (Phase 2 surface). */
export const MEMORIES: MemoryPost[] = [
  {
    id: "mem-1",
    authorName: "Ayesha Siddiqui",
    hall: "Abdullah Hall",
    year: 1998,
    title: "The last light in the reading room",
    caption:
      "Four of us shared one table in the Azad Library through finals week. Thirty years later, we still call it 'our table'.",
    medium: "story",
    landmarkId: "maulana-azad-library",
    tone: "sand",
  },
  {
    id: "mem-2",
    authorName: "Faizan Ahmad",
    hall: "Sulaiman Hall",
    year: 2011,
    title: "Courtyard cricket, 2 a.m.",
    caption:
      "A bat, a tennis ball, and a warden who pretended not to hear the noise. Best test match never played.",
    medium: "photo",
    landmarkId: "sulaiman-hall",
    tone: "lawn",
  },
  {
    id: "mem-3",
    authorName: "Prof. Naseem Akhtar",
    hall: "Faculty",
    year: 1987,
    title: "My first lecture at Strachey Hall",
    caption:
      "I was more nervous than the students. The arches made my voice sound braver than I felt.",
    medium: "tribute",
    landmarkId: "strachey-hall",
    tone: "gold",
  },
  {
    id: "mem-4",
    authorName: "Dr. Zoya Rahman",
    hall: "Indira Gandhi Hall",
    year: 2004,
    title: "Anatomy notes and shared chai",
    caption:
      "Someone always had extra notes, and someone always had extra chai. JNMCH ran on both.",
    medium: "story",
    landmarkId: "jnmch",
    tone: "plum",
  },
  {
    id: "mem-5",
    authorName: "Sara Khan",
    hall: "Sarojini Naidu Hall",
    year: 2016,
    title: "Mushaira under the winter sky",
    caption:
      "I read my first ghazal at the Strachey Hall steps. My hands shook. The applause did not stop.",
    medium: "photo",
    landmarkId: "strachey-hall",
    tone: "sand",
  },
  {
    id: "mem-6",
    authorName: "Hamza Iqbal",
    hall: "Nadeem Tarin Hall",
    year: 2019,
    title: "The chai table that became a company",
    caption:
      "Two founders, one canteen table, and a napkin sketch that turned into our first product.",
    medium: "photo",
    landmarkId: "central-canteen",
    tone: "gold",
  },
];
