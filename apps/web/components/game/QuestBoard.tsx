"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FACULTY_LABEL,
  JOB_POSTINGS,
  LANDMARKS_BY_ID,
  QUESTS,
  QUEST_CATEGORIES,
  SECRET_NODES,
  getDepartment,
  type FacultyKind,
  type Quest,
} from "@amu/config";
import { levelForXp } from "@amu/shared";
import { Badge, EmptyState, ProgressBar, Stat } from "@amu/ui";
import { usePlayer } from "@/game-mechanics/usePlayer";
import { formatShortDate, formatXp } from "@/lib/format";

type Tab = "quests" | "jobs" | "treasures";

const FACULTY_FILTERS: (FacultyKind | "all")[] = [
  "all",
  "engineering",
  "medicine",
  "arts",
  "social-sciences",
  "commerce",
  "law",
  "management",
  "science",
];

function statusOf(
  questId: string,
  accepted: string[],
  submitted: string[],
  completed: string[],
): "open" | "accepted" | "review" | "done" {
  if (completed.includes(questId)) return "done";
  if (submitted.includes(questId)) return "review";
  if (accepted.includes(questId)) return "accepted";
  return "open";
}

export function QuestBoard({ initialTab = "quests" }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [category, setCategory] = useState<(typeof QUEST_CATEGORIES)[number]["id"]>("all");
  const [faculty, setFaculty] = useState<FacultyKind | "all">("all");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const {
    profile,
    xp,
    acceptedQuests,
    submittedQuests,
    completedQuests,
    foundTreasures,
    treasureFlairs,
    xpLog,
    actions,
  } = usePlayer();
  const level = levelForXp(xp);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 3200);
  }

  function selectTab(next: Tab) {
    setTab(next);
    const url =
      next === "quests"
        ? "/jobs?tab=quests"
        : next === "treasures"
          ? "/jobs?tab=treasures"
          : "/jobs";
    window.history.replaceState(null, "", url);
  }

  const quests = useMemo(
    () =>
      QUESTS.filter((quest) => category === "all" || quest.category === category),
    [category],
  );

  const jobs = useMemo(() => {
    const term = query.trim().toLowerCase();
    return JOB_POSTINGS.filter((job) => {
      if (faculty !== "all" && job.faculty !== faculty) return false;
      if (!term) return true;
      return [job.title, job.company, job.location, job.blurb, ...job.tags]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [faculty, query]);

  function acceptQuest(quest: Quest) {
    if (statusOf(quest.id, acceptedQuests, submittedQuests, completedQuests) !== "open") {
      return;
    }
    actions.acceptQuest(quest.id);
    actions.awardXp(5, `Accepted bounty: ${quest.title}`);
    flash(`Bounty accepted — +5 XP. ${quest.title} is now on your board.`);
  }

  function finishQuest(quest: Quest) {
    if (quest.verification === "review") {
      actions.submitQuest(quest.id);
      flash(`Submitted for review. ${quest.xp} XP lands after the Alumni Office checks it.`);
      return;
    }
    actions.completeQuest(quest.id, quest.xp, `Completed bounty: ${quest.title}`);
    flash(`Bounty complete — +${quest.xp} XP added to your Alig ledger.`);
  }

  function postReferral(jobTitle: string, xpReward: number) {
    const label = `Referral posted: ${jobTitle}`;
    if (xpLog.some((entry) => entry.label === label)) return;
    actions.awardXp(xpReward, label);
    flash(`Referral posted — +${xpReward} XP. Your hall just moved.`);
  }

  const openQuests = QUESTS.length - completedQuests.length - submittedQuests.length;
  const referrable = JOB_POSTINGS.filter((job) => job.referral).length;

  return (
    <div className="stack gap-5">
      {notice ? (
        <div
          role="status"
          className="rounded-2xl border border-lawn-500/30 bg-lawn-100 px-4 py-3 text-sm text-lawn-700"
        >
          <span aria-hidden className="mr-2">
            ✦
          </span>
          {notice}
        </div>
      ) : null}

      {/* ── Personal board ─────────────────────────────────── */}
      <div className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-sand-100 font-display text-xl text-sand-700">
            {profile ? profile.name.slice(0, 1) : "✦"}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.14em] text-ink-400">
              {profile ? "Your bounty ledger" : "Demo bounty ledger"}
            </p>
            <p className="font-display text-lg leading-tight">
              {profile ? profile.name : "Sign in to save your progress"}
            </p>
            <p className="text-xs text-ink-500">
              {xp.toLocaleString("en-IN")} XP · Level {level.level} · {level.title}
            </p>
          </div>
        </div>
        <div className="grid flex-1 gap-3 sm:max-w-md">
          <ProgressBar
            value={level.current}
            max={500}
            tone="gold"
            label={`${level.remaining} XP to level ${level.level + 1}`}
          />
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="gold">{openQuests} bounties open</Badge>
            <Badge tone="neutral">{completedQuests.length} completed</Badge>
            <Badge tone="neutral">
              {foundTreasures.length}/{SECRET_NODES.length} treasures
            </Badge>
            {submittedQuests.length > 0 ? (
              <Badge tone="verified">{submittedQuests.length} in review</Badge>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── Tabs ───────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="chip"
          data-active={tab === "quests"}
          onClick={() => selectTab("quests")}
          aria-pressed={tab === "quests"}
        >
          <span aria-hidden className="mr-1">
            ✦
          </span>
          Bounty board
          <span className="ml-1 text-[10px] opacity-70">{QUESTS.length}</span>
        </button>
        <button
          type="button"
          className="chip"
          data-active={tab === "jobs"}
          onClick={() => selectTab("jobs")}
          aria-pressed={tab === "jobs"}
        >
          <span aria-hidden className="mr-1">
            ▤
          </span>
          Jobs &amp; referrals
          <span className="ml-1 text-[10px] opacity-70">{JOB_POSTINGS.length}</span>
        </button>
        <button
          type="button"
          className="chip"
          data-active={tab === "treasures"}
          onClick={() => selectTab("treasures")}
          aria-pressed={tab === "treasures"}
        >
          <span aria-hidden className="mr-1">
            ✧
          </span>
          Treasures
          <span className="ml-1 text-[10px] opacity-70">
            {foundTreasures.length}/{SECRET_NODES.length}
          </span>
        </button>
        <span className="ml-auto hidden text-[11px] text-ink-400 sm:block">
          XP flows into your hall and department ledger
        </span>
      </div>

      {tab === "quests" ? (
        <>
          <div className="flex flex-wrap gap-1.5">
            {QUEST_CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="chip"
                data-active={category === item.id}
                onClick={() => setCategory(item.id)}
                aria-pressed={category === item.id}
              >
                <span aria-hidden className="mr-1">
                  {item.glyph}
                </span>
                {item.label}
              </button>
            ))}
          </div>

          {quests.length === 0 ? (
            <EmptyState
              glyph="✦"
              title="No bounties in this lane yet"
              description="New mentorship, referral and archive quests are added by the Alumni Office every season."
            />
          ) : (
            <ul className="grid-cards list-none p-0">
              {quests.map((quest) => {
                const status = statusOf(
                  quest.id,
                  acceptedQuests,
                  submittedQuests,
                  completedQuests,
                );
                const landmark = LANDMARKS_BY_ID[quest.landmarkId];
                return (
                  <li key={quest.id}>
                    <article className="card flex h-full flex-col gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-sand-100 text-lg text-sand-700">
                            {quest.glyph}
                          </span>
                          <div>
                            <p className="eyebrow capitalize">{quest.category}</p>
                            <h3 className="mt-0.5 font-display text-lg leading-snug">
                              {quest.title}
                            </h3>
                          </div>
                        </div>
                        <Badge tone="gold">+{quest.xp} XP</Badge>
                      </div>

                      <p className="text-sm text-ink-500">{quest.blurb}</p>

                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <span className="badge badge-neutral">{quest.effortMinutes} min</span>
                        <span className="badge badge-neutral capitalize">{quest.cadence}</span>
                        <span className="badge badge-neutral">
                          {quest.verification === "auto" ? "Instant XP" : "Reviewed"}
                        </span>
                        {status === "done" ? <Badge tone="verified">Completed</Badge> : null}
                        {status === "review" ? <Badge tone="gold">In review</Badge> : null}
                        {status === "accepted" ? <Badge tone="live">On your board</Badge> : null}
                      </div>

                      <div className="mt-auto flex flex-col gap-2">
                        {landmark ? (
                          <Link
                            href={`/campus?zone=${landmark.id}`}
                            className="text-[11px] text-ink-500 hover:text-sand-700"
                          >
                            <span aria-hidden className="mr-1">
                              ▤
                            </span>
                            Hosted at {landmark.name}
                          </Link>
                        ) : null}

                        {status === "done" ? (
                          <button type="button" className="btn btn-ghost btn-sm" disabled>
                            Bounty cleared ✓
                          </button>
                        ) : status === "review" ? (
                          <button type="button" className="btn btn-ghost btn-sm" disabled>
                            Awaiting Alumni Office review
                          </button>
                        ) : status === "accepted" ? (
                          <button
                            type="button"
                            className="btn btn-gold btn-sm"
                            onClick={() => finishQuest(quest)}
                          >
                            {quest.verification === "auto"
                              ? `Mark complete · +${quest.xp} XP`
                              : "Submit proof for review"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => acceptQuest(quest)}
                          >
                            {quest.cta}
                          </button>
                        )}
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="panel-dark flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="hud-sub">How XP works</p>
              <p className="mt-1 max-w-xl text-sm text-sand-300">
                Accepting a bounty is +5 XP. Auto-verified bounties pay out instantly;
                review-gated bounties (referrals, memories, city meets) are approved by
                the Alumni Office. XP is written to an append-only ledger and rolls up
                into your hall&apos;s standing.
              </p>
            </div>
            <Link href="/leaderboard" className="btn btn-gold btn-sm flex-none">
              See the hall board →
            </Link>
          </div>
        </>
      ) : tab === "jobs" ? (
        <>
          <div className="card">
            <div className="grid gap-3 md:grid-cols-[1.5fr_1fr]">
              <label className="field">
                <span className="field-label">Search roles</span>
                <input
                  type="search"
                  className="input"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Role, company, city, skill…"
                />
              </label>
              <div className="flex items-end">
                <p className="text-xs text-ink-500">
                  <strong className="text-ink-800">{jobs.length}</strong> of{" "}
                  {JOB_POSTINGS.length} roles · {referrable} with a warm referral
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {FACULTY_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip"
                  data-active={faculty === item}
                  onClick={() => setFaculty(item)}
                  aria-pressed={faculty === item}
                >
                  {item === "all" ? "All faculties" : FACULTY_LABEL[item]}
                </button>
              ))}
            </div>
          </div>

          {jobs.length === 0 ? (
            <EmptyState
              glyph="▤"
              title="No roles match that search"
              description="Try a different faculty or clear the search. New referrals are posted by alumni every week."
              action={
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setQuery("");
                    setFaculty("all");
                  }}
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <ul className="stack list-none gap-3 p-0">
              {jobs.map((job) => {
                const department = getDepartment(job.departmentId);
                const landmark = department
                  ? LANDMARKS_BY_ID[department.landmarkId]
                  : undefined;
                const referralLabel = `Referral posted: ${job.title}`;
                const alreadyPosted = xpLog.some(
                  (entry) => entry.label === referralLabel,
                );
                return (
                  <li key={job.id}>
                    <article className="card">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg leading-snug">{job.title}</h3>
                            {job.referral ? <Badge tone="gold">Alumni referral</Badge> : null}
                            <Badge tone="neutral">{job.type}</Badge>
                          </div>
                          <p className="mt-0.5 text-sm text-ink-600">
                            {job.company} · {job.location}
                          </p>
                          <p className="mt-2 max-w-2xl text-sm text-ink-500">{job.blurb}</p>
                        </div>
                        <div className="flex flex-none flex-col items-start gap-1 sm:items-end">
                          <span className="text-[11px] text-ink-400">
                            Posted {formatShortDate(`${job.postedAt}T09:00:00+05:30`)}
                          </span>
                          <Badge tone="verified">+{job.xpReward} XP referral</Badge>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.tags.map((tag) => (
                          <span key={tag} className="badge badge-neutral">
                            {tag}
                          </span>
                        ))}
                        <span className="badge badge-neutral">
                          {job.postedBy} · {job.postedByHall}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {landmark ? (
                          <Link
                            href={`/campus?zone=${landmark.id}`}
                            className="btn btn-ghost btn-sm"
                          >
                            Visit {department?.shortName ?? "the faculty"}
                          </Link>
                        ) : null}
                        <Link
                          href={`/directory?q=${encodeURIComponent(job.postedBy)}`}
                          className="btn btn-ghost btn-sm"
                        >
                          Find the referrer
                        </Link>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm sm:ml-auto"
                          onClick={() => postReferral(job.title, job.xpReward)}
                          disabled={alreadyPosted}
                        >
                          {alreadyPosted
                            ? "Referral posted ✓"
                            : `I can refer someone · +${job.xpReward} XP`}
                        </button>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="panel-dark flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="hud-sub">Hiring an Alig?</p>
              <p className="mt-1 max-w-xl text-sm text-sand-300">
                Every posted role is a referral bounty. Add the opening, name a hall or
                department, and the board routes it to students and graduates who fit.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-gold btn-sm flex-none"
              onClick={() => selectTab("quests")}
            >
              Post a referral bounty →
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="panel-dark flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="hud-sub">
                Secret hunt · {foundTreasures.length} of {SECRET_NODES.length} found
              </p>
              <p className="mt-1 max-w-xl text-sm text-sand-300">
                Treasures are defined in <code>config/quests.json</code> and anchored to
                real campus landmarks. Walk close to a glowing marker on the map, then
                report the find. Flairs and XP are saved on this device in the demo.
              </p>
            </div>
            <Link href="/campus" className="btn btn-gold btn-sm flex-none">
              Open the campus map →
            </Link>
          </div>

          {treasureFlairs.length > 0 ? (
            <div className="card">
              <p className="eyebrow mb-2">Your flairs</p>
              <div className="flex flex-wrap gap-1.5">
                {treasureFlairs.map((flair) => (
                  <Badge key={flair} tone="gold">
                    {flair}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          <ul className="grid-cards list-none p-0">
            {SECRET_NODES.map((node) => {
              const host = LANDMARKS_BY_ID[node.landmarkId];
              const found = foundTreasures.includes(node.id);
              return (
                <li key={node.id}>
                  <article className="card flex h-full flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-sand-100 text-lg text-sand-700">
                          {found ? "✓" : node.active ? "✦" : "◇"}
                        </span>
                        <div>
                          <p className="eyebrow">
                            {node.active ? "Secret node" : "Seasonal placeholder"}
                          </p>
                          <h3 className="mt-0.5 font-display text-lg leading-snug">
                            {node.title.replace(/^\[ADMIN CONFIGURABLE\]\s*/i, "")}
                          </h3>
                        </div>
                      </div>
                      <Badge tone="gold">+{node.xp} XP</Badge>
                    </div>

                    <p className="text-sm text-ink-500">{node.hint}</p>

                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className="badge badge-neutral text-left leading-snug"
                        style={{ whiteSpace: "normal" }}
                      >
                        {node.flair}
                      </span>
                      {found ? (
                        <Badge tone="verified">Found</Badge>
                      ) : node.active ? (
                        <Badge tone="gold">Still hidden</Badge>
                      ) : (
                        <Badge tone="neutral">Sealed</Badge>
                      )}
                    </div>

                    <div className="mt-auto flex flex-wrap items-center gap-2">
                      {host ? (
                        <Link
                          href={`/campus?zone=${host.id}`}
                          className="text-[11px] text-ink-500 hover:text-sand-700"
                        >
                          <span aria-hidden className="mr-1">
                            ⌖
                          </span>
                          Near {host.name}
                        </Link>
                      ) : null}
                      {found ? null : (
                        <Link
                          href={node.active ? "/campus" : "/events"}
                          className="btn btn-ghost btn-sm sm:ml-auto"
                        >
                          {node.active ? "Hunt on the map" : "Watch events"}
                        </Link>
                      )}
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="grid grid-cols-2 gap-4 border-t border-sand-700/15 pt-5 sm:grid-cols-4">
        <Stat value={`${QUESTS.length}`} label="Live bounties" />
        <Stat value={`${JOB_POSTINGS.length}`} label="Open roles" hint={`${referrable} referrals`} />
        <Stat
          value={formatXp(QUESTS.reduce((sum, quest) => sum + quest.xp, 0))}
          label="XP on the table"
        />
        <Stat value={`${submittedQuests.length}`} label="Your reviews pending" />
      </div>
    </div>
  );
}
