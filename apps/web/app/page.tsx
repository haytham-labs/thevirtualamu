import Link from "next/link";
import {
  ALUMNI_CITIES,
  DEPARTMENTS,
  HALLS,
  LANDMARKS_BY_ID,
  MATRIMONIALS,
  QUESTS,
  ROLES,
  THOUGHTS,
  TOTAL_ALIGS,
} from "@amu/config";
import { Badge, Card, SectionHeading, Stat } from "@amu/ui";

const FEATURED_IDS = [
  "bab-e-syed",
  "strachey-hall",
  "maulana-azad-library",
  "sulaiman-hall",
  "zhcet",
  "kennedy-auditorium",
  "central-canteen",
  "athletics-club",
];

const FEATURED = FEATURED_IDS.map((id) => LANDMARKS_BY_ID[id]).filter(Boolean);

const aligTotal = Math.round(TOTAL_ALIGS / 1000);

export default function HomePage() {
  return (
    <main>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="hero">
        <div className="container-page grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="stack gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">Aligarh Muslim University · est. 1920</Badge>
              <Badge tone="verified">For students, alumni, faculty &amp; NRSC</Badge>
            </div>

            <h1 className="display-title">
              Walk back into Aligarh.
              <span className="block text-sand-600">From anywhere in the world.</span>
            </h1>

            <p className="max-w-xl text-lg text-ink-600">
              The Virtual AMU is a living 2D campus for every Alig. Stroll from
              Bab-e-Syed to Strachey Hall, find your old hall, mentor a student
              over chai, and put your city on the Milestone Globe.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/campus" className="btn btn-primary">
                <span aria-hidden>◈</span>
                Enter the campus
              </Link>
              <Link href="/directory" className="btn btn-ghost">
                Find an Alig
              </Link>
              <Link href="/onboarding" className="btn btn-ghost">
                Join in 60 seconds
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-sand-700/15 pt-5 sm:grid-cols-4">
              <Stat value={`${HALLS.length}`} label="Halls & NRSC" />
              <Stat value={`${DEPARTMENTS.length}`} label="Departments" />
              <Stat value={`${ALUMNI_CITIES.length}`} label="Cities" />
              <Stat value={`${aligTotal}k+`} label="Aligs mapped" />
            </div>
          </div>

          <div className="relative">
            <div className="hero-map-frame" aria-hidden>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(111,148,85,0.28),transparent_65%)]" />
              <div className="hero-map-grid" />
              <div
                className="hero-building"
                style={{ left: "22%", top: "30%", width: "17%", height: "12%" }}
              />
              <div
                className="hero-building"
                style={{
                  left: "44%",
                  top: "44%",
                  width: "24%",
                  height: "18%",
                  background: "linear-gradient(180deg,#c99572,#8c4436)",
                }}
              />
              <div
                className="hero-building"
                style={{ left: "70%", top: "26%", width: "13%", height: "14%" }}
              />
              <div
                className="hero-building"
                style={{ left: "33%", top: "68%", width: "14%", height: "9%" }}
              />
              <div
                className="hero-building"
                style={{ left: "63%", top: "66%", width: "12%", height: "8%" }}
              />
              <span className="absolute left-[24%] top-[43%] text-[10px] uppercase tracking-[0.16em] text-sand-200/80">
                ZHCET
              </span>
              <span className="absolute left-[47%] top-[63%] text-[10px] uppercase tracking-[0.16em] text-sand-100/90">
                Strachey Hall
              </span>
              <span className="absolute left-[68%] top-[41%] text-[10px] uppercase tracking-[0.16em] text-sand-200/80">
                Maulana Azad Library
              </span>
              <span className="absolute left-[30%] top-[79%] text-[10px] uppercase tracking-[0.16em] text-sand-200/70">
                Bab-e-Syed
              </span>
              <div className="absolute bottom-3 left-3 right-3 rounded-xl border border-gold-300/25 bg-ink-900/70 px-3 py-2 backdrop-blur">
                <p className="text-[10px] uppercase tracking-[0.18em] text-gold-300">
                  You are here
                </p>
                <p className="font-display text-sm text-sand-100">
                  Bab-e-Syed · the main gate
                </p>
              </div>
            </div>
            <div className="absolute -bottom-4 -right-2 hidden rounded-2xl border border-sand-700/15 bg-sand-50 px-4 py-3 shadow-xl sm:block">
              <p className="text-[10px] uppercase tracking-[0.14em] text-sand-600">
                Tonight on campus
              </p>
              <p className="font-display text-base text-ink-900">Winter Mushaira</p>
              <p className="text-xs text-ink-500">Strachey Hall · 7:30 PM IST</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Landmarks ──────────────────────────────────────── */}
      <section className="page-section">
        <div className="container-page">
          <SectionHeading
            eyebrow="The campus is the product"
            title="Every landmark is a room you can walk into"
            description="Buildings are not decoration. Each one opens a real community: a hall roster, a department job board, a study circle, a live stage."
            action={
              <Link href="/campus" className="btn btn-ghost btn-sm">
                Open the map →
              </Link>
            }
          />

          <div className="grid-cards">
            {FEATURED.map((landmark) => (
              <Link key={landmark.id} href={`/campus?zone=${landmark.id}`}>
                <Card className="card-hover h-full">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">{landmark.kind}</p>
                      <h3 className="mt-1 font-display text-lg leading-snug">
                        {landmark.name}
                      </h3>
                    </div>
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-sand-100 text-sand-700">
                      {landmark.kind === "library"
                        ? "▤"
                        : landmark.kind === "event"
                          ? "◉"
                          : landmark.kind === "halls"
                            ? "▲"
                            : landmark.kind === "market"
                              ? "☕"
                              : "◈"}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm text-ink-500">{landmark.blurb}</p>
                  <p className="mt-3 flex flex-wrap gap-1.5">
                    {(landmark.amenities ?? []).slice(0, 2).map((amenity) => (
                      <span key={amenity} className="badge badge-neutral">
                        {amenity}
                      </span>
                    ))}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Personas ───────────────────────────────────────── */}
      <section className="border-y border-sand-700/12 bg-sand-100/50 page-section">
        <div className="container-page">
          <SectionHeading
            eyebrow="One campus, five ways in"
            title="The badges are different. The corridors are shared."
            description="Students, alumni, faculty, staff and honorary affiliates each get a tailored experience — and a common room."
          />
          <div className="grid-cards">
            {ROLES.map((role) => (
              <Card key={role.id} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Badge tone={role.tone}>{role.label}</Badge>
                  <span className="font-display text-2xl text-sand-300" aria-hidden>
                    {role.glyph}
                  </span>
                </div>
                <p className="text-sm text-ink-500">{role.blurb}</p>
                <ul className="mt-1 space-y-1 text-sm text-ink-700">
                  {role.can.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1 text-gold-500" aria-hidden>
                        ✦
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── Game loops ─────────────────────────────────────── */}
      <section className="page-section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Nostalgia with a purpose"
            title="Quests that turn memory into mentorship"
            description="XP is earned by doing something useful: a 15-minute call, a referral, a photograph with a story attached."
            action={
              <Link href="/jobs?tab=quests" className="btn btn-ghost btn-sm">
                See all bounties →
              </Link>
            }
          />

          <div className="two-col">
            <div className="flex flex-col gap-3">
              {QUESTS.slice(0, 4).map((quest) => (
                <div
                  key={quest.id}
                  className="flex items-start gap-3 rounded-2xl border border-sand-700/12 bg-white/60 p-4"
                >
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-sand-100 text-lg text-sand-700">
                    {quest.glyph}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-base">{quest.title}</p>
                      <Badge tone="gold">+{quest.xp} XP</Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-500">{quest.blurb}</p>
                    <p className="mt-1 text-xs text-ink-400">
                      {quest.effortMinutes} min · {quest.cadence} ·{" "}
                      {quest.verification === "auto" ? "instant XP" : "reviewed"}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="panel-dark flex flex-col gap-4 p-6">
              <div>
                <p className="hud-sub">Inter-hall leaderboard</p>
                <h3 className="mt-1 font-display text-xl text-sand-100">
                  Your hall needs you
                </h3>
                <p className="mt-1 text-sm text-sand-300">
                  XP flows into a hall and department ledger. Every mentorship hour
                  moves your hall up the board.
                </p>
              </div>
              <div className="stack gap-2">
                {[
                  ["Sir Syed Hall", "18,420", "212 mentorship hrs"],
                  ["Abdullah Hall", "17,110", "246 mentorship hrs"],
                  ["Sulaiman Hall", "15,260", "168 mentorship hrs"],
                ].map(([hall, xp, meta], index) => (
                  <div
                    key={hall}
                    className="flex items-center gap-3 rounded-xl border border-gold-300/15 bg-white/5 px-3 py-2"
                  >
                    <span className="font-display text-lg text-gold-300">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-sand-100">{hall}</p>
                      <p className="text-[11px] text-sand-300">{meta}</p>
                    </div>
                    <span className="text-xs font-bold text-gold-300">{xp}</span>
                  </div>
                ))}
              </div>
              <Link href="/leaderboard" className="btn btn-gold btn-sm">
                Full leaderboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Community boards ───────────────────────────────── */}
      <section className="border-t border-sand-700/12 page-section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Two new boards"
            title="Beyond mentorship — the parts of campus life that never fit a resume."
            description="A wall for the thoughts that surface between lectures, and a private, consent-first board for Alig families looking for a rishta."
          />
          <div className="two-col">
            <Link href="/thoughts">
              <Card className="card-hover flex h-full flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">The Chowk · {THOUGHTS.length} seed thoughts</p>
                    <h3 className="mt-1 font-display text-xl">What&apos;s on your mind, Alig?</h3>
                  </div>
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-sand-100 text-lg text-sand-700" aria-hidden>
                    ✎
                  </span>
                </div>
                <p className="text-sm text-ink-500">
                  Pin a line to Duck Point, the library at 2 a.m., or the bench outside
                  Sheru&apos;s. Read what the campus is thinking, leave a heart, and add
                  your own thought in under a minute.
                </p>
                <p className="mt-auto flex flex-wrap gap-1.5">
                  <span className="badge badge-neutral">Duck Point</span>
                  <span className="badge badge-neutral">Sheru Tea Stall</span>
                  <span className="badge badge-neutral">Strachey Hall</span>
                  <span className="badge badge-gold">+10 XP</span>
                </p>
              </Card>
            </Link>

            <Link href="/matrimonials">
              <Card className="card-hover flex h-full flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">The Rishta Board · {MATRIMONIALS.length} reviewed proposals</p>
                    <h3 className="mt-1 font-display text-xl">Let the Alumni Office introduce you.</h3>
                  </div>
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-sand-100 text-lg text-sand-700" aria-hidden>
                    ♡
                  </span>
                </div>
                <p className="text-sm text-ink-500">
                  Matrimonial proposals from Aligs and their families — reviewed, private
                  and free of public phone numbers. Share what matters; the office arranges
                  the first introduction.
                </p>
                <p className="mt-auto flex flex-wrap gap-1.5">
                  <span className="badge badge-verified">✓ Verified Aligs</span>
                  <span className="badge badge-neutral">Consent-first</span>
                  <span className="badge badge-gold">+25 XP</span>
                </p>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Roadmap ────────────────────────────────────────── */}
      <section className="border-t border-sand-700/12 bg-sand-100/40 page-section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Built to grow"
            title="Three phases, one campus"
            description="The engine, overlays, game mechanics, directory services and realtime layer are isolated modules. Each phase ships without rewriting the last."
          />
          <div className="three-col">
            {[
              {
                phase: "Phase 1 · MVP",
                title: "Map & directory",
                items: ["Navigable campus", "Hall & department tags", "Avatar presets", "Zone chat"],
              },
              {
                phase: "Phase 2 · Nostalgia engine",
                title: "XP & competition",
                items: ["Quests & bounties", "Inter-hall boards", "Memory archive", "Unlockables"],
              },
              {
                phase: "Phase 3 · Live campus",
                title: "Spatial events",
                items: ["Multiplayer avatars", "Proximity audio/video", "Kennedy stage streams", "Reunion hunts"],
              },
            ].map((phase) => (
              <Card key={phase.phase} className="flex flex-col gap-2">
                <p className="eyebrow">{phase.phase}</p>
                <h3 className="font-display text-xl">{phase.title}</h3>
                <ul className="mt-1 space-y-1 text-sm text-ink-600">
                  {phase.items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-gold-500" aria-hidden>
                        ·
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────── */}
      <section className="page-section">
        <div className="container-page">
          <div className="panel-dark relative overflow-hidden p-8 sm:p-12">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-gold-500/20 blur-3xl"
            />
            <p className="hud-sub">Your hall is waiting</p>
            <h2 className="mt-2 max-w-2xl font-display text-3xl text-sand-50 sm:text-4xl">
              The arches are the same. The conversations are new.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-sand-300">
              Pick a role, claim your hall, design your sherwani, and take the walk
              from Bab-e-Syed to Strachey Hall. It takes less than a minute.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/onboarding" className="btn btn-gold">
                Create your Alig profile
              </Link>
              <Link href="/campus" className="btn btn-dark">
                Just look around
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
