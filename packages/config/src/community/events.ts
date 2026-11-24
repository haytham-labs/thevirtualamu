export type EventKind =
  | "town-hall"
  | "mushaira"
  | "fest"
  | "lecture"
  | "reunion"
  | "sports"
  | "city-meet"
  | "heritage";

export interface CampusEvent {
  id: string;
  title: string;
  kind: EventKind;
  landmarkId: string;
  /** ISO strings — the events page formats them for the viewer's locale. */
  startsAt: string;
  endsAt: string;
  description: string;
  host: string;
  capacity: number;
  streaming: boolean;
  tags: string[];
}

export const EVENTS: CampusEvent[] = [
  {
    id: "founders-day-broadcast",
    title: "Founder's Day Broadcast from Strachey Hall",
    kind: "town-hall",
    landmarkId: "strachey-hall",
    startsAt: "2026-11-20T18:00:00+05:30",
    endsAt: "2026-11-20T20:00:00+05:30",
    description:
      "A live town hall from the plaza: the Vice-Chancellor's address, alumni awards, and an open floor for questions from Aligs worldwide.",
    host: "Alumni Office",
    capacity: 800,
    streaming: true,
    tags: ["town-hall", "founders-day", "live"],
  },
  {
    id: "mushaira-evening",
    title: "Winter Mushaira: Ghalib, Iqbal & You",
    kind: "mushaira",
    landmarkId: "strachey-hall",
    startsAt: "2026-11-24T19:30:00+05:30",
    endsAt: "2026-11-24T22:00:00+05:30",
    description:
      "An evening of ghazals and nazms under the sandstone arches. Student poets open; alumni poets close.",
    host: "Department of English",
    capacity: 320,
    streaming: true,
    tags: ["mushaira", "cultural", "poetry"],
  },
  {
    id: "zhcet-hackathon",
    title: "ZHCET Alumni Hackathon: Build for Bharat",
    kind: "fest",
    landmarkId: "zhcet",
    startsAt: "2026-12-05T09:00:00+05:30",
    endsAt: "2026-12-06T18:00:00+05:30",
    description:
      "36 hours, 40 teams, alumni mentors on every floor. Themes: civic tech, health, and campus life.",
    host: "Computer Engineering Alumni Chapter",
    capacity: 240,
    streaming: false,
    tags: ["engineering", "hackathon", "mentorship"],
  },
  {
    id: "library-research-seminar",
    title: "Open Archive: Research Sharing Seminar",
    kind: "lecture",
    landmarkId: "maulana-azad-library",
    startsAt: "2026-11-27T16:00:00+05:30",
    endsAt: "2026-11-27T17:30:00+05:30",
    description:
      "Faculty and research scholars present recent work; the library demonstrates its digitised manuscript pipeline.",
    host: "Maulana Azad Library",
    capacity: 150,
    streaming: true,
    tags: ["research", "archive", "library"],
  },
  {
    id: "kennedy-cultural-finals",
    title: "Cultural Finals: Kennedy Auditorium",
    kind: "fest",
    landmarkId: "kennedy-auditorium",
    startsAt: "2026-12-12T17:00:00+05:30",
    endsAt: "2026-12-12T21:00:00+05:30",
    description:
      "The annual finals — drama, music and the prize-giving. Virtual seating with spatial audio for remote Aligs.",
    host: "Cultural Education Centre",
    capacity: 600,
    streaming: true,
    tags: ["cultural", "live", "stage"],
  },
  {
    id: "jnmch-health-camp",
    title: "Community Health Camp & Alumni Mentorship",
    kind: "lecture",
    landmarkId: "jnmch",
    startsAt: "2026-12-02T10:00:00+05:30",
    endsAt: "2026-12-02T15:00:00+05:30",
    description:
      "Alumni clinicians join students for a campus health camp, followed by residency and career mentoring.",
    host: "JNMCH Alumni Association",
    capacity: 120,
    streaming: false,
    tags: ["medicine", "mentorship", "health"],
  },
  {
    id: "hall-homecoming-sir-syed",
    title: "Sir Syed Hall Homecoming",
    kind: "reunion",
    landmarkId: "sir-syed-hall",
    startsAt: "2026-12-19T11:00:00+05:30",
    endsAt: "2026-12-19T18:00:00+05:30",
    description:
      "Batch reunions, a courtyard lunch, and the annual hall vs hall cricket final. Bring your old room number.",
    host: "Sir Syed Hall Alumni",
    capacity: 400,
    streaming: false,
    tags: ["reunion", "hall-stories", "sports"],
  },
  {
    id: "aligarh-heritage-walk",
    title: "Aligarh Heritage Walk: Bab-e-Syed to Victoria Gate",
    kind: "heritage",
    landmarkId: "bab-e-syed",
    startsAt: "2026-11-29T08:00:00+05:30",
    endsAt: "2026-11-29T10:00:00+05:30",
    description:
      "A guided walk through the Indo-Saracenic core of campus, with archival photographs at each stop.",
    host: "Department of History",
    capacity: 60,
    streaming: false,
    tags: ["heritage", "archive", "walk"],
  },
];

/**
 * The next live streams, judged against the viewer's clock.
 *
 * The old `LIVE_NOW` was the first two streaming events in file order, which
 * meant the homepage kept advertising a broadcast from four days ago. Events
 * are content, so "next" has to be computed, not assumed.
 */
export function nextLiveEvents(limit = 2, now = Date.now()): CampusEvent[] {
  return EVENTS.filter(
    (event) => event.streaming && Date.parse(event.endsAt) >= now,
  )
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .slice(0, limit);
}

/** The next thing happening on campus, streamed or in person. */
export function nextCampusEvent(now = Date.now()): CampusEvent | undefined {
  return EVENTS.filter((event) => Date.parse(event.endsAt) >= now).sort(
    (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
  )[0];
}

export function getEvent(id?: string | null): CampusEvent | undefined {
  return id ? EVENTS.find((event) => event.id === id) : undefined;
}

export const EVENT_KIND_LABEL: Record<EventKind, string> = {
  "town-hall": "Town Hall",
  mushaira: "Mushaira",
  fest: "Festival",
  lecture: "Lecture",
  reunion: "Reunion",
  sports: "Sports",
  "city-meet": "City Meet",
  heritage: "Heritage",
};
