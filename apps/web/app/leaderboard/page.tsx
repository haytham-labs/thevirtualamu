import type { Metadata } from "next";
import Link from "next/link";
import {
  BATCH_STANDINGS,
  HALL_STANDINGS,
  HALLS_BY_ID,
  METRIC_META,
  rankHalls,
} from "@amu/config";
import { LeaderboardBoard } from "@/components/game/LeaderboardBoard";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "Inter-hall and batch standings for the Founder's Day Cup — XP, mentorship hours, referrals and fundraising, updated from the campus XP ledger.",
};

export default function LeaderboardPage() {
  const leaders = rankHalls("xp");

  return (
    <main className="container-page py-8">
      <div className="two-col items-end">
        <div>
          <p className="eyebrow">Inter-hall competition · Phase 2</p>
          <h1 className="mt-1 display-title text-4xl sm:text-5xl">
            The Founder&apos;s Day Cup.
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            Hall pride, measured in usefulness. Mentorship hours, referrals posted and
            funds raised all count alongside raw XP. Day scholars compete through NRSC;
            every batch has its own board.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/jobs?tab=quests" className="chip">
            <span aria-hidden>✦</span> Earn XP
          </Link>
          <Link href="/directory?mentor=1" className="chip">
            <span aria-hidden>☕</span> Find a mentor
          </Link>
          <Link href="/globe" className="chip">
            <span aria-hidden>◎</span> Global momentum
          </Link>
        </div>
      </div>

      <div className="my-6 flex flex-wrap items-center gap-2 rounded-2xl border border-gold-500/30 bg-gold-200/30 px-4 py-3">
        <span className="badge badge-gold">Season 1</span>
        <p className="text-sm text-ink-700">
          <strong>
            {leaders[0] ? HALLS_BY_ID[leaders[0].hallId]?.name ?? "—" : "—"}
          </strong>{" "}
          leads on XP. The cup is
          decided at the Founder&apos;s Day town hall on 20 November.
        </p>
        <span className="ml-auto text-[11px] text-ink-500">
          {HALL_STANDINGS.length} halls · {BATCH_STANDINGS.length} batches · 4 metrics
        </span>
      </div>

      <LeaderboardBoard />

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(METRIC_META) as (keyof typeof METRIC_META)[]).map((metric) => (
          <div
            key={metric}
            className="rounded-2xl border border-sand-700/12 bg-white/60 p-4"
          >
            <p className="eyebrow">{METRIC_META[metric].label}</p>
            <p className="mt-1 text-sm text-ink-500">
              {metric === "xp"
                ? "Every completed bounty, chat milestone and verified action."
                : metric === "mentorship"
                  ? "Hours of career guidance logged by mentors across the network."
                  : metric === "referrals"
                    ? "Roles posted and intros made for students and graduates."
                    : "Scholarships and hall funds raised through the alumni network."}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
