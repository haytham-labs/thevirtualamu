"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BATCH_STANDINGS,
  HALLS_BY_ID,
  METRIC_META,
  rankHalls,
  type HallStanding,
  type LeaderboardMetric,
} from "@amu/config";
import type { HallKind } from "@amu/shared";
import { Badge, Stat } from "@amu/ui";
import { usePlayer } from "@/game-mechanics/usePlayer";
import { formatNumber } from "@/lib/format";

type View = "halls" | "batches";
type HallFilter = "all" | HallKind;

const METRICS: LeaderboardMetric[] = ["xp", "mentorship", "referrals", "fundraising"];

const HALL_FILTERS: { id: HallFilter; label: string }[] = [
  { id: "all", label: "All halls" },
  { id: "men", label: "Men's halls" },
  { id: "women", label: "Women's halls" },
  { id: "nrsc", label: "NRSC" },
];

function metricValue(standing: HallStanding, metric: LeaderboardMetric): number {
  if (metric === "mentorship") return standing.mentorshipHours;
  if (metric === "referrals") return standing.referrals;
  if (metric === "fundraising") return standing.fundraisingInr;
  return standing.xp;
}

export function LeaderboardBoard() {
  const [view, setView] = useState<View>("halls");
  const [metric, setMetric] = useState<LeaderboardMetric>("xp");
  const [hallFilter, setHallFilter] = useState<HallFilter>("all");

  const { profile } = usePlayer();
  const meta = METRIC_META[metric];

  const ranked = useMemo(() => {
    const all = rankHalls(metric);
    if (hallFilter === "all") return all;
    return all.filter((standing) => HALLS_BY_ID[standing.hallId]?.kind === hallFilter);
  }, [metric, hallFilter]);

  const batches = useMemo(
    () => [...BATCH_STANDINGS].sort((a, b) => b.xp - a.xp),
    [],
  );

  const top = ranked[0];
  const topValue = top ? metricValue(top, metric) : 0;
  const topBatch = batches[0];

  const myIndex = profile?.hallId
    ? ranked.findIndex((standing) => standing.hallId === profile.hallId)
    : -1;
  const myStanding = myIndex >= 0 ? ranked[myIndex] : undefined;
  const myHall = myStanding ? HALLS_BY_ID[myStanding.hallId] : undefined;

  return (
    <div className="stack gap-5">
      <div className="grid grid-cols-2 gap-4 border-y border-sand-700/15 py-5 sm:grid-cols-4">
        <Stat
          value={top ? HALLS_BY_ID[top.hallId]?.shortName ?? "—" : "—"}
          label={`Top hall · ${meta.label}`}
          hint={top ? `${formatNumber(top.mentorshipHours)} mentorship hrs` : undefined}
        />
        <Stat
          value={top ? meta.format(topValue) : "—"}
          label={`Leading ${meta.unit}`}
          hint="Season 1 · Founder's Day Cup"
        />
        <Stat
          value={topBatch ? String(topBatch.batch) : "—"}
          label="Leading batch"
          hint={topBatch ? `${formatNumber(topBatch.xp)} XP` : undefined}
        />
        <Stat
          value={`${ranked.length}`}
          label="Halls on the board"
          hint="Including NRSC day scholars"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="chip"
          data-active={view === "halls"}
          onClick={() => setView("halls")}
          aria-pressed={view === "halls"}
        >
          <span aria-hidden className="mr-1">
            ▲
          </span>
          Halls
        </button>
        <button
          type="button"
          className="chip"
          data-active={view === "batches"}
          onClick={() => setView("batches")}
          aria-pressed={view === "batches"}
        >
          <span aria-hidden className="mr-1">
            ◈
          </span>
          Batches
        </button>
        <span className="mx-1 hidden h-5 w-px bg-sand-700/15 sm:block" aria-hidden />
        {view === "halls"
          ? METRICS.map((item) => (
              <button
                key={item}
                type="button"
                className="chip"
                data-active={metric === item}
                onClick={() => setMetric(item)}
                aria-pressed={metric === item}
              >
                {METRIC_META[item].label}
              </button>
            ))
          : (
              <span className="text-[11px] text-ink-400">
                Batches are ranked by total XP this season
              </span>
            )}
      </div>

      {view === "halls" ? (
        <>
          <div className="flex flex-wrap gap-1.5">
            {HALL_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="chip"
                data-active={hallFilter === item.id}
                onClick={() => setHallFilter(item.id)}
                aria-pressed={hallFilter === item.id}
              >
                {item.label}
              </button>
            ))}
          </div>

          {myStanding ? (
            <div className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Your hall</p>
                <p className="mt-1 font-display text-lg">
                  {myHall?.name} · #{myIndex + 1} of {ranked.length}
                </p>
                <p className="text-xs text-ink-500">
                  {meta.format(metricValue(myStanding, metric))} this season ·{" "}
                  {formatNumber(myStanding.members)} members
                </p>
              </div>
              <Link
                href={`/directory?hall=${myStanding.hallId}`}
                className="btn btn-primary btn-sm"
              >
                Rally your hall →
              </Link>
            </div>
          ) : (
            <div className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Not on the board yet</p>
                <p className="mt-1 font-display text-lg">Claim your hall to compete</p>
                <p className="text-xs text-ink-500">
                  Hall and NRSC standings are seeded for the preview; your XP joins the
                  live ledger once identity verification lands.
                </p>
              </div>
              <Link href="/onboarding" className="btn btn-gold btn-sm">
                Join your hall →
              </Link>
            </div>
          )}

          <ul className="stack list-none gap-2 p-0">
            {ranked.map((standing, index) => {
              const hall = HALLS_BY_ID[standing.hallId];
              const value = metricValue(standing, metric);
              const ratio = topValue > 0 ? value / topValue : 0;
              const isMine = profile?.hallId === standing.hallId;
              return (
                <li key={standing.hallId}>
                  <Link
                    href={`/directory?hall=${standing.hallId}`}
                    className="rank-row"
                    data-top={index === 0}
                  >
                    <span className="rank-index">{index + 1}</span>
                    <span className="min-w-0">
                      <span className="rank-name flex flex-wrap items-center gap-2">
                        {hall?.name ?? standing.hallId}
                        {isMine ? <Badge tone="gold">Your hall</Badge> : null}
                        {index === 0 ? <Badge tone="verified">Leads</Badge> : null}
                      </span>
                      <span className="rank-meta">
                        {formatNumber(standing.members)} members ·{" "}
                        {formatNumber(standing.mentorshipHours)} mentorship hrs ·{" "}
                        {standing.referrals} referrals
                      </span>
                      <span
                        className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-sand-700/10"
                        aria-hidden
                      >
                        <span
                          className="block h-full rounded-full"
                          style={{
                            width: `${Math.max(4, Math.round(ratio * 100))}%`,
                            background: hall?.color ?? "var(--color-sand-600)",
                          }}
                        />
                      </span>
                    </span>
                    <span className="rank-value">{meta.format(value)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <ul className="stack list-none gap-2 p-0">
          {batches.map((batch, index) => {
            const ratio = topBatch && topBatch.xp > 0 ? batch.xp / topBatch.xp : 0;
            return (
              <li key={batch.batch}>
                <Link
                  href={`/directory?batch=${batch.batch}`}
                  className="rank-row"
                  data-top={index === 0}
                >
                  <span className="rank-index">{index + 1}</span>
                  <span className="min-w-0">
                    <span className="rank-name flex flex-wrap items-center gap-2">
                      Batch of {batch.batch}
                      {profile?.batchYear === batch.batch ? (
                        <Badge tone="gold">Your batch</Badge>
                      ) : null}
                    </span>
                    <span className="rank-meta">
                      {formatNumber(batch.members)} Aligs ·{" "}
                      {formatNumber(batch.mentorshipHours)} mentorship hrs
                    </span>
                    <span
                      className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-sand-700/10"
                      aria-hidden
                    >
                      <span
                        className="block h-full rounded-full bg-lawn-500"
                        style={{ width: `${Math.max(4, Math.round(ratio * 100))}%` }}
                      />
                    </span>
                  </span>
                  <span className="rank-value">{formatNumber(batch.xp)} XP</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="panel-dark flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="hud-sub">How the board is scored</p>
          <p className="mt-1 max-w-2xl text-sm text-sand-300">
            Every entry is an aggregate over the append-only XP ledger, tagged with the
            member&apos;s hall and department at the moment the quest was completed. The
            season resets at Founder&apos;s Day; all-time totals stay on the Hall of
            Records.
          </p>
        </div>
        <Link href="/jobs?tab=quests" className="btn btn-gold btn-sm flex-none">
          Earn XP for your hall →
        </Link>
      </div>
    </div>
  );
}
