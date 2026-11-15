/**
 * The Rishta Board — matrimonial proposals from the Alig community.
 *
 * Deliberately privacy-first: no photographs, no phone numbers, no public
 * direct messaging. Every introduction is routed through the Alumni Office,
 * and only consented, reviewed posts appear on the board.
 */

export interface MatrimonialProposal {
  id: string;
  /** First name and initial only — full profiles go to the Alumni Office. */
  postedByName: string;
  batchYear: number;
  hall?: string;
  department?: string;
  city: string;
  country: string;
  profession: string;
  /** Broad field for filtering, e.g. Medicine, Engineering, Academia. */
  field: string;
  about: string;
  seeking: string;
  values: string[];
  verified: boolean;
  postedAt: string;
  /** Locally submitted posts wait here until reviewed. */
  status?: "live" | "pending";
  local?: boolean;
}

export const MATRIMONIAL_GUIDELINES = [
  "Every proposal is reviewed by the Alumni Office before it appears on the board.",
  "Use first names and initials only. Full profiles, family details and photographs are shared privately after a mutual introduction.",
  "No phone numbers, social handles or direct-contact requests in the public text.",
  "The Alumni Office arranges the first introduction, with both families in the loop.",
  "Any post can be withdrawn at any time by writing to the office.",
];

export const MATRIMONIALS: MatrimonialProposal[] = [
  {
    id: "rishta-1",
    postedByName: "Ayesha S.",
    batchYear: 2017,
    hall: "Abdullah Hall",
    department: "Economics",
    city: "Dubai",
    country: "UAE",
    profession: "Financial analyst",
    field: "Finance",
    about:
      "Alig through and through — three years in Abdullah Hall, a lifetime of arguing about chai. Currently building a career in Islamic finance and missing the campus winters.",
    seeking:
      "A fellow Alig who values curiosity, kindness and family, and who is happy to build a life between India and the Gulf.",
    values: ["Family", "Books", "Travel", "Faith"],
    verified: true,
    postedAt: "2026-11-12T10:15:00+05:30",
  },
  {
    id: "rishta-2",
    postedByName: "Imran H.",
    batchYear: 2013,
    hall: "Sulaiman Hall",
    department: "Mechanical Engineering",
    city: "Toronto",
    country: "Canada",
    profession: "Product engineer",
    field: "Engineering",
    about:
      "ZHCET graduate, weekend cyclist, patient listener. Moved to Canada in 2018 and still keeps a packet of Aligarh namkeen in the pantry for important occasions.",
    seeking:
      "A partner who is independent, warm with family, and open to a quiet life of books, road trips and good tea.",
    values: ["Family", "Outdoors", "Music", "Community"],
    verified: true,
    postedAt: "2026-11-10T19:30:00+05:30",
  },
  {
    id: "rishta-3",
    postedByName: "Zoya R.",
    batchYear: 2009,
    hall: "Indira Gandhi Hall",
    department: "Medicine",
    city: "Aligarh",
    country: "India",
    profession: "Consultant physician",
    field: "Medicine",
    about:
      "JNMCH alumna, now practising in the city I grew up in. Close to family, fond of mushairas, and happiest with a full house on Eid.",
    seeking:
      "A kind, settled Alig professional who respects a demanding medical career and wants family at the centre of things.",
    values: ["Family", "Service", "Poetry", "Faith"],
    verified: true,
    postedAt: "2026-11-08T11:05:00+05:30",
  },
  {
    id: "rishta-4",
    postedByName: "Faiz A.",
    batchYear: 2016,
    hall: "Nadeem Tarin Hall",
    department: "Computer Science",
    city: "Bengaluru",
    country: "India",
    profession: "Software architect",
    field: "Engineering",
    about:
      "Built my first start-up at a canteen table. Now a calmer engineer in Bengaluru. I cook a mean biryani and still call my hall friends first.",
    seeking:
      "Someone thoughtful and ambitious, who wants a partnership of equals and does not mind a household full of visitors.",
    values: ["Family", "Curiosity", "Food", "Travel"],
    verified: true,
    postedAt: "2026-11-06T16:40:00+05:30",
  },
  {
    id: "rishta-5",
    postedByName: "Nida K.",
    batchYear: 2012,
    hall: "Sarojini Naidu Hall",
    department: "English Literature",
    city: "London",
    country: "United Kingdom",
    profession: "Lecturer",
    field: "Academia",
    about:
      "Teaching postcolonial literature in London. I collect second-hand books, host a small mushaira every winter, and go home to Aligarh as often as I can.",
    seeking:
      "A fellow reader and conversationalist — someone patient, principled, and at ease with an academic's odd hours.",
    values: ["Books", "Poetry", "Family", "Travel"],
    verified: true,
    postedAt: "2026-11-04T09:20:00+05:30",
  },
  {
    id: "rishta-6",
    postedByName: "Tariq M.",
    batchYear: 2008,
    hall: "Mohsin-ul-Mulk Hall",
    department: "Civil Services",
    city: "New Delhi",
    country: "India",
    profession: "Civil servant",
    field: "Civil services",
    about:
      "A long-time Delhi resident with a soft spot for the old campus. I read history, walk more than I drive, and believe a good home is built on ordinary evenings.",
    seeking:
      "A partner who is grounded, fond of family, and willing to build a life of shared routines and mutual respect.",
    values: ["Family", "History", "Service", "Simplicity"],
    verified: true,
    postedAt: "2026-11-01T20:10:00+05:30",
  },
];

export const MATRIMONIAL_FIELDS = Array.from(
  new Set(MATRIMONIALS.map((proposal) => proposal.field)),
).sort();
