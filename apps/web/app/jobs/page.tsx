import type { Metadata } from "next";
import Link from "next/link";
import {
  HALLS,
  JOB_POSTINGS,
  QUESTS,
  XP_RULES,
} from "@amu/config";
import { Stat } from "@amu/ui";
import { QuestBoard } from "@/components/game/QuestBoard";

export const metadata: Metadata = {
  title: "Quests, jobs & treasures",
  description:
    "Take a Mentorship Chai bounty, post a referral, add a memory to the archive, find an AMU-friendly role, or hunt the campus secret treasures. Every completed quest earns XP for you and your hall.",
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const initialTab =
    raw === "quests" ? "quests" : raw === "treasures" ? "treasures" : "jobs";

  return (
    <main className="container-page py-8">
      <div className="two-col items-end">
        <div>
          <p className="eyebrow">Game mechanics · Phase 2</p>
          <h1 className="mt-1 display-title text-4xl sm:text-5xl">
            Turn nostalgia into mentorship.
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            Bounties are real actions with a score attached: a 15-minute call, a
            referral, a photograph with a story. XP lands in an append-only ledger
            and rolls up into your hall, department and batch standing.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/jobs?tab=quests" className="chip">
            <span aria-hidden>✦</span> Bounties
          </Link>
          <Link href="/jobs?tab=jobs" className="chip">
            <span aria-hidden>▤</span> Job board
          </Link>
          <Link href="/leaderboard" className="chip">
            <span aria-hidden>▲</span> Hall standings
          </Link>
        </div>
      </div>

      <div className="my-6 grid grid-cols-2 gap-4 border-y border-sand-700/15 py-5 sm:grid-cols-4">
        <Stat value={`${QUESTS.length}`} label="Bounties this season" />
        <Stat
          value={`${JOB_POSTINGS.length}`}
          label="Open roles"
          hint="Posted by verified Aligs"
        />
        <Stat
          value={`${HALLS.length}`}
          label="Halls competing"
          hint="Including NRSC"
        />
        <Stat
          value={`+${XP_RULES.mentorshipCompleted}`}
          label="XP per mentorship"
          hint="Highest-value weekly bounty"
        />
      </div>

      <QuestBoard initialTab={initialTab} />
    </main>
  );
}
