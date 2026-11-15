import { LANDMARKS_BY_ID } from "@amu/config";
import type { ChatMessage } from "@amu/shared";

/** Fixed epoch so server-rendered and client-rendered bubbles match exactly. */
const BASE = 1_763_500_000_000;

const POOLS: Record<string, Array<[string, string, "student" | "alumni" | "faculty"]>> = {
  halls: [
    ["Faizan Ahmad", "Anyone else from Sulaiman around? The courtyard lights are back on.", "alumni"],
    ["Ayesha Siddiqui", "Abdullah Hall represent. Who is coming to the reunion in December?", "alumni"],
    ["Nida Ansari", "First-year here — any advice on which society to join?", "student"],
  ],
  library: [
    ["Prof. Naseem Akhtar", "The digitised manuscript index is live. Ask me anything about the archive.", "faculty"],
    ["Sana Qureshi", "Study circle for stats at 7pm, third table from the window.", "student"],
    ["Hamza Iqbal", "Dropped a paper on grid storage in the research board. Feedback welcome.", "alumni"],
  ],
  market: [
    ["Sara Khan", "Chai at the corner table. First person to arrive picks the topic.", "alumni"],
    ["Rehan Mirza", "Shamshad market book stall has old AMU yearbooks today.", "student"],
    ["Mariam Husain", "Hosting a Delhi meet next month — DM me if you are in town.", "alumni"],
  ],
  social: [
    ["Viqar-ul-Mulk Hall", "Mushaira sign-ups are open. Bring one ghazal, leave with ten friends.", "student"],
    ["Dr. Zoya Rahman", "Founder's Day broadcast starts at 6. Virtual seats are filling up.", "faculty"],
    ["Arjun Mehta", "Any Aligs in Toronto for the city meet? We have a table booked.", "alumni"],
  ],
  academic: [
    ["Adnan Farooqui", "Referral: two frontend roles open, AMU grads fast-tracked.", "alumni"],
    ["Iqra Zaidi", "Final-year CSE — happy to swap mock interviews this week.", "student"],
    ["Prof. Alina Suhail", "Office hours moved to Thursday. Research proposals welcome.", "faculty"],
  ],
  events: [
    ["Cultural Education Centre", "Rehearsal running late — the arches have excellent acoustics.", "student"],
    ["Zoya Rahman", "Kennedy Auditorium stream is up. Spatial audio is genuinely lovely.", "faculty"],
  ],
  default: [
    ["Campus desk", "Salaam! Walk up to a building to join its room.", "staff" as "student"],
    ["Ayesha Siddiqui", "New here? Start at Bab-e-Syed, then follow the main path north.", "alumni"],
    ["Hamza Iqbal", "If you are a founder, post a referral bounty — it actually works.", "alumni"],
  ],
};

const AUTHORS: Record<string, string> = {
  "Faizan Ahmad": "person-faizan",
  "Ayesha Siddiqui": "person-ayesha",
  "Prof. Naseem Akhtar": "person-naseem",
  "Dr. Zoya Rahman": "person-zoya",
  "Sara Khan": "person-sara",
  "Hamza Iqbal": "person-hamza",
};

/** Offline/demo transcript so an empty room never looks broken. */
export function seedMessages(zoneId: string): ChatMessage[] {
  const landmark = LANDMARKS_BY_ID[zoneId];
  const pool = POOLS[landmark?.kind ?? "default"] ?? POOLS.default;

  return pool.map(([authorName, body, role], index) => ({
    id: `seed-${zoneId}-${index}`,
    zoneId,
    authorId: AUTHORS[authorName] ?? `seed-${index}`,
    authorName,
    authorRole: role,
    body,
    createdAt: BASE + index * 60_000,
  }));
}
