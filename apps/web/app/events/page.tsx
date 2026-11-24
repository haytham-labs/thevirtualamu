import type { Metadata } from "next";
import Link from "next/link";
import {
  EVENT_KIND_LABEL,
  EVENTS,
  LANDMARKS_BY_ID,
  MEMORIES,
  nextLiveEvents,
  type CampusEvent,
  type EventKind,
} from "@amu/config";
import { Badge, EmptyState, SectionHeading, Stat } from "@amu/ui";
import { formatEventWhen, googleCalendarUrl } from "@/lib/format";

export const metadata: Metadata = {
  title: "Events & Memory Wall",
  description:
    "Mushairas, town halls, hackathons, heritage walks and hall homecomings — live from campus or streamed to wherever you are. Plus the Strachey Hall Memory Archive.",
};

const KIND_GLYPH: Record<EventKind, string> = {
  "town-hall": "◉",
  mushaira: "✒",
  fest: "✦",
  lecture: "▤",
  reunion: "▲",
  sports: "◆",
  "city-meet": "◈",
  heritage: "◫",
};

const MEDIUM_LABEL = {
  photo: "Photograph",
  story: "Hall story",
  tribute: "Tribute",
} as const;

const KINDS = Object.keys(EVENT_KIND_LABEL) as EventKind[];

function EventCard({ event, featured = false }: { event: CampusEvent; featured?: boolean }) {
  const landmark = LANDMARKS_BY_ID[event.landmarkId];
  return (
    <article className={`card flex h-full flex-col gap-3 ${featured ? "border-gold-500/40 bg-gold-200/20" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="neutral">
            {KIND_GLYPH[event.kind]} {EVENT_KIND_LABEL[event.kind]}
          </Badge>
          {event.streaming ? <Badge tone="live">Streaming</Badge> : null}
          {featured ? <Badge tone="gold">Featured stream</Badge> : null}
        </div>
        <span className="text-[11px] text-ink-400">{event.capacity} seats</span>
      </div>

      <div>
        <h3 className="font-display text-lg leading-snug">{event.title}</h3>
        <p className="mt-1 text-xs font-medium text-sand-600">
          {formatEventWhen(event.startsAt, event.endsAt)}
        </p>
      </div>

      <p className="text-sm text-ink-500">{event.description}</p>

      <div className="mt-auto flex flex-wrap items-center gap-1.5 text-[11px] text-ink-400">
        <span>
          Hosted by <span className="text-ink-600">{event.host}</span>
        </span>
        {landmark ? (
          <>
            <span aria-hidden>·</span>
            <span>{landmark.name}</span>
          </>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {event.tags.map((tag) => (
          <span key={tag} className="badge badge-neutral">
            #{tag}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {landmark ? (
          <Link href={`/campus?zone=${landmark.id}`} className="btn btn-primary btn-sm">
            {event.streaming ? "Join the room" : "Walk to the venue"}
          </Link>
        ) : null}
        <a
          href={googleCalendarUrl({
            title: event.title,
            description: event.description,
            location: landmark?.name ?? "Aligarh Muslim University",
            startsAt: event.startsAt,
            endsAt: event.endsAt,
          })}
          target="_blank"
          rel="noreferrer"
          className="btn btn-ghost btn-sm"
        >
          Add to calendar
        </a>
      </div>
    </article>
  );
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.kind) ? params.kind[0] : params.kind;
  const kind: EventKind | "all" =
    raw && KINDS.includes(raw as EventKind) ? (raw as EventKind) : "all";

  const events = EVENTS.filter((event) => kind === "all" || event.kind === kind).sort(
    (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
  );

  const streaming = EVENTS.filter((event) => event.streaming).length;
  const venues = new Set(EVENTS.map((event) => event.landmarkId)).size;
  const featured = nextLiveEvents(2).filter(
    (event) => kind === "all" || event.kind === kind,
  );

  return (
    <main className="container-page py-8">
      <div className="two-col items-end">
        <div>
          <p className="eyebrow">Campus calendar · Phase 3 ready</p>
          <h1 className="mt-1 display-title text-4xl sm:text-5xl">
            The campus, still buzzing.
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            Town halls from Strachey Hall, mushairas under the arches, hackathons at
            ZHCET and reunions in the hall courtyards. Streamed events open a virtual
            room; in-person events add the walk to your calendar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/campus?zone=kennedy-auditorium" className="chip">
            <span aria-hidden>◉</span> Kennedy stage
          </Link>
          <Link href="/jobs?tab=quests" className="chip">
            <span aria-hidden>✦</span> Volunteer bounty
          </Link>
          <Link href="#memory-wall" className="chip">
            <span aria-hidden>▤</span> Memory Wall
          </Link>
        </div>
      </div>

      <div className="my-6 grid grid-cols-2 gap-4 border-y border-sand-700/15 py-5 sm:grid-cols-4">
        <Stat value={`${EVENTS.length}`} label="Events this season" />
        <Stat value={`${streaming}`} label="Streamed live" hint="Kennedy + Strachey rooms" />
        <Stat value={`${venues}`} label="Campus venues" />
        <Stat value={`${MEMORIES.length}`} label="Memory Wall posts" hint="Curated preview" />
      </div>

      {featured.length > 0 ? (
        <section className="panel-dark mb-6 overflow-hidden p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="live-dot" aria-hidden />
            <p className="hud-sub">Next live from campus</p>
            <span className="badge badge-gold">Virtual seating opens</span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {featured.map((event) => {
              const landmark = LANDMARKS_BY_ID[event.landmarkId];
              return (
                <div
                  key={event.id}
                  className="rounded-2xl border border-gold-300/20 bg-white/5 p-4"
                >
                  <p className="text-[10px] uppercase tracking-[0.16em] text-gold-300">
                    {EVENT_KIND_LABEL[event.kind]} · {landmark?.name}
                  </p>
                  <p className="mt-1 font-display text-lg text-sand-50">{event.title}</p>
                  <p className="mt-1 text-xs text-sand-300">
                    {formatEventWhen(event.startsAt, event.endsAt)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/campus?zone=${event.landmarkId}`}
                      className="btn btn-gold btn-sm"
                    >
                      Take a seat
                    </Link>
                    <a
                      href={googleCalendarUrl({
                        title: event.title,
                        description: event.description,
                        location: landmark?.name,
                        startsAt: event.startsAt,
                        endsAt: event.endsAt,
                      })}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-dark btn-sm"
                    >
                      Remind me
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href="/events"
          className="chip"
          data-active={kind === "all"}
          aria-current={kind === "all" ? "page" : undefined}
        >
          All events
        </Link>
        {KINDS.map((item) => (
          <Link
            key={item}
            href={`/events?kind=${item}`}
            className="chip"
            data-active={kind === item}
            aria-current={kind === item ? "page" : undefined}
          >
            <span aria-hidden className="mr-1">
              {KIND_GLYPH[item]}
            </span>
            {EVENT_KIND_LABEL[item]}
          </Link>
        ))}
      </div>

      {events.length === 0 ? (
        <EmptyState
          glyph="◉"
          title="Nothing on this stage yet"
          description="No events of this kind are scheduled this season. Check the full calendar or propose one from the bounty board."
          action={
            <Link href="/events" className="btn btn-ghost btn-sm">
              See all events
            </Link>
          }
        />
      ) : (
        <ul className="grid-cards mt-3 list-none p-0">
          {events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} featured={featured.some((live) => live.id === event.id)} />
            </li>
          ))}
        </ul>
      )}

      <section id="memory-wall" className="page-section scroll-mt-24">
        <SectionHeading
          eyebrow="Strachey Hall Memory Archive · Phase 2"
          title="The stories the campus keeps."
          description="Photographs, hall stories and faculty tributes, pinned to the landmark where they happened. Every published memory earns XP and joins the archive."
          action={
            <Link href="/jobs?tab=quests" className="btn btn-ghost btn-sm">
              Add your memory →
            </Link>
          }
        />

        <div className="memory-wall">
          {MEMORIES.map((memory) => {
            const landmark = LANDMARKS_BY_ID[memory.landmarkId];
            return (
              <article
                key={memory.id}
                className="memory-card"
                data-tone={memory.tone}
              >
                <div className="memory-mark" aria-hidden>
                  {memory.medium === "photo" ? "▤" : memory.medium === "tribute" ? "✦" : "◫"}
                </div>
                <p className="memory-year">{memory.year}</p>
                <h3 className="memory-title">{memory.title}</h3>
                <p className="memory-caption">“{memory.caption}”</p>
                <div className="memory-meta">
                  <span>{memory.authorName}</span>
                  <span aria-hidden>·</span>
                  <span>{memory.hall}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="badge badge-neutral">{MEDIUM_LABEL[memory.medium]}</span>
                  {landmark ? (
                    <Link
                      href={`/campus?zone=${landmark.id}`}
                      className="text-[10px] font-medium text-ink-500 underline-offset-2 hover:underline"
                    >
                      {landmark.name}
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}

          <Link
            href="/jobs?tab=quests"
            className="memory-card memory-card-add"
            aria-label="Add a memory to the archive"
          >
            <div className="memory-mark" aria-hidden>
              ＋
            </div>
            <h3 className="memory-title">Add a memory</h3>
            <p className="memory-caption">
              A photograph, a hostel story, a tribute to a teacher. Reviewed by the
              archive desk, published with your batch and hall.
            </p>
            <span className="mt-3 inline-flex text-[11px] font-semibold text-sand-600">
              Share yours · +75 XP →
            </span>
          </Link>
        </div>
      </section>

      <div className="panel-dark flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="hud-sub">Kennedy Auditorium · virtual seating</p>
          <p className="mt-1 max-w-2xl text-sm text-sand-300">
            Phase 3 adds spatial audio and proximity video to streamed events. Until
            then, every streaming event opens its campus room with zone chat and a live
            stage panel.
          </p>
        </div>
        <Link href="/campus?zone=kennedy-auditorium" className="btn btn-gold btn-sm flex-none">
          Open the auditorium →
        </Link>
      </div>
    </main>
  );
}
