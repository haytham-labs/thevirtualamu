import type { Metadata } from "next";
import Link from "next/link";
import { ALUMNI_CITIES, REGION_ORDER, TOTAL_ALIGS } from "@amu/config";
import { MilestoneGlobe } from "@/components/globe/MilestoneGlobe";
import { WorldMap } from "@/components/globe/WorldMap";

export const metadata: Metadata = {
  title: "Milestone Globe",
  description:
    "Every Alig, on one map. See where AMU graduates live and work, read the latest promotions, startups, publications and city meets, and put your own city on the ticker.",
};

export default function GlobePage() {
  const milestoneCount = ALUMNI_CITIES.filter((city) => city.milestone).length;

  return (
    <main className="container-page py-8">
      <div className="two-col items-end">
        <div>
          <p className="eyebrow">World directory · Phase 2</p>
          <h1 className="mt-1 display-title text-4xl sm:text-5xl">
            One campus. {REGION_ORDER.length} regions.
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600">
            The Milestone Globe is the alumni network seen from above:{" "}
            {ALUMNI_CITIES.length} city chapters and{" "}
            {Math.round(TOTAL_ALIGS / 1000)}k mapped Aligs. Promotions, startups,
            publications and city meets appear on the ticker as they happen.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/directory" className="chip">
            <span aria-hidden>☰</span> Browse the directory
          </Link>
          <Link href="/jobs?tab=quests" className="chip">
            <span aria-hidden>◈</span> Host a city meet
          </Link>
          <Link href="/leaderboard" className="chip">
            <span aria-hidden>▲</span> Hall standings
          </Link>
        </div>
      </div>

      <div className="my-6 flex flex-wrap items-center gap-2 rounded-2xl border border-gold-500/30 bg-gold-200/30 px-4 py-3">
        <span className="badge badge-gold">{milestoneCount} milestones</span>
        <p className="text-sm text-ink-700">
          <strong>Aligarh</strong> still holds the largest network — the campus keeps its
          centre while the chapters grow.
        </p>
        <Link
          href="/directory?q=Aligarh"
          className="ml-auto text-xs font-semibold text-sand-700 hover:underline"
        >
          Find Aligs in Aligarh →
        </Link>
      </div>

      <MilestoneGlobe land={<WorldMap />} />
    </main>
  );
}
