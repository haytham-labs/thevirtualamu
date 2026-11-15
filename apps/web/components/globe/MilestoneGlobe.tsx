"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ALUMNI_CITIES,
  REGION_ORDER,
  TOTAL_ALIGS,
  milestoneLabel,
  type AlumniCity,
  type CityRegion,
} from "@amu/config";
import { Badge, EmptyState, Stat } from "@amu/ui";
import { formatNumber, formatShortDate } from "@/lib/format";
import { projectX, projectY, VIEW_HEIGHT, VIEW_WIDTH } from "./projection";

type RegionFilter = CityRegion | "all";

/* ── Pin clustering ───────────────────────────────────────────
 * Aligarh and Delhi are 0.24% apart on this projection — about one pixel at
 * mobile width. Moving them apart would lie about geography, which is what the
 * previous version did (Delhi drifted ~11° east). Instead nearby cities share one
 * marker that sits exactly on the largest of them, and clicking it cycles
 * through the cities it contains.
 *
 * Anchoring at the biggest city rather than a weighted centroid matters: a
 * centroid puts "New York +1" in upstate New York and "Riyadh +1" in empty
 * desert. The anchor is always a real place, and because a cluster is only
 * created when no existing anchor is within the radius, every marker is at least
 * CLUSTER_RADIUS degrees from its neighbours.
 */
const CLUSTER_RADIUS = 5.5;

interface Cluster {
  key: string;
  /** Largest first — `cities[0]` is the anchor the marker sits on. */
  cities: AlumniCity[];
  aligs: number;
  x: number;
  y: number;
  milestoneCount: number;
}

function clusterCities(cities: AlumniCity[]): Cluster[] {
  const sorted = [...cities].sort((a, b) => b.aligs - a.aligs);
  const clusters: Cluster[] = [];

  for (const city of sorted) {
    const x = projectX(city.lon);
    const y = projectY(city.lat);
    const host = clusters.find(
      (cluster) =>
        Math.abs(cluster.x - x) < CLUSTER_RADIUS && Math.abs(cluster.y - y) < CLUSTER_RADIUS,
    );

    if (host) {
      host.cities.push(city);
      host.aligs += city.aligs;
      if (city.milestone) host.milestoneCount += 1;
    } else {
      clusters.push({
        key: city.id,
        cities: [city],
        aligs: city.aligs,
        x,
        y,
        milestoneCount: city.milestone ? 1 : 0,
      });
    }
  }

  return clusters;
}

/**
 * @param land Server-rendered map layers (`<WorldMap />`), passed in from the
 *   page. Client components cannot import a server component, so the coastline
 *   data is composed on the server and arrives here as a finished node — which
 *   keeps ~105 KiB of coordinates out of the browser bundle.
 */
export function MilestoneGlobe({ land }: { land: React.ReactNode }) {
  const [region, setRegion] = useState<RegionFilter>("all");
  const [milestonesOnly, setMilestonesOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>("aligarh");

  const cities = useMemo(
    () =>
      ALUMNI_CITIES.filter((city) => {
        if (region !== "all" && city.region !== region) return false;
        if (milestonesOnly && !city.milestone) return false;
        return true;
      }),
    [region, milestonesOnly],
  );

  const milestones = useMemo(
    () =>
      ALUMNI_CITIES.filter((city) => city.milestone).sort(
        (a, b) => Date.parse(b.milestone!.date) - Date.parse(a.milestone!.date),
      ),
    [],
  );

  const selected = ALUMNI_CITIES.find((city) => city.id === selectedId) ?? null;
  const clusters = useMemo(() => clusterCities(cities), [cities]);

  const maxAligs = useMemo(
    () => Math.max(...ALUMNI_CITIES.map((city) => city.aligs)),
    [],
  );
  const minAligs = useMemo(
    () => Math.min(...ALUMNI_CITIES.map((city) => city.aligs)),
    [],
  );

  function dotSize(aligs: number): number {
    const t =
      (Math.log(aligs) - Math.log(minAligs)) /
      Math.max(1, Math.log(maxAligs) - Math.log(minAligs));
    return Math.round(6 + t * 6);
  }

  function pickCluster(cluster: Cluster) {
    if (cluster.cities.length === 1) {
      setSelectedId(cluster.cities[0].id);
      return;
    }
    const index = cluster.cities.findIndex((city) => city.id === selectedId);
    setSelectedId(cluster.cities[(index + 1) % cluster.cities.length].id);
  }

  const topCities = useMemo(
    () => [...ALUMNI_CITIES].sort((a, b) => b.aligs - a.aligs).slice(0, 6),
    [],
  );

  const regionCounts = useMemo(
    () =>
      REGION_ORDER.map((item) => ({
        region: item,
        cities: ALUMNI_CITIES.filter((city) => city.region === item).length,
        aligs: ALUMNI_CITIES.filter((city) => city.region === item).reduce(
          (sum, city) => sum + city.aligs,
          0,
        ),
      })),
    [],
  );


  return (
    <div className="stack gap-5">
      <div className="grid grid-cols-2 gap-4 border-y border-sand-700/15 py-5 sm:grid-cols-4">
        <Stat value={`${formatNumber(TOTAL_ALIGS)}`} label="Aligs on the globe" />
        <Stat value={`${ALUMNI_CITIES.length}`} label="Cities mapped" hint={`${REGION_ORDER.length} regions`} />
        <Stat value={`${milestones.length}`} label="Milestones logged" hint="Founder's Day season" />
        <Stat
          value={`${Math.round((ALUMNI_CITIES[0].aligs / TOTAL_ALIGS) * 100)}%`}
          label="Still in Aligarh"
          hint="The campus keeps its centre"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className="chip"
          data-active={region === "all"}
          onClick={() => setRegion("all")}
          aria-pressed={region === "all"}
        >
          All regions
        </button>
        {REGION_ORDER.map((item) => (
          <button
            key={item}
            type="button"
            className="chip"
            data-active={region === item}
            onClick={() => setRegion(item)}
            aria-pressed={region === item}
          >
            {item}
          </button>
        ))}
        <span className="mx-1 hidden h-5 w-px bg-sand-700/15 sm:block" aria-hidden />
        <button
          type="button"
          className="chip"
          data-active={milestonesOnly}
          onClick={() => setMilestonesOnly((value) => !value)}
          aria-pressed={milestonesOnly}
        >
          ✦ Milestones only
        </button>
      </div>

      <div className="two-col">
        <div className="stack gap-3">
          <div className="globe-stage">
            <svg
              className="globe-map absolute inset-0 h-full w-full"
              viewBox="0 0 360 180"
              preserveAspectRatio="none"
              role="img"
              aria-label="World map with AMU alumni city chapters"
            >
              {land}
            </svg>

            {clusters.map((cluster) => {
              const isSelected = cluster.cities.some((city) => city.id === selectedId);
              // The marker sits on `cities[0]`, so the label names it. The badge
              // to its right says how many other cities share the marker.
              const anchor = cluster.cities[0];
              const size = dotSize(cluster.aligs);
              const left = (cluster.x / VIEW_WIDTH) * 100;
              const top = (cluster.y / VIEW_HEIGHT) * 100;
              const names = cluster.cities.map((city) => city.city).join(", ");

              return (
                <button
                  key={cluster.key}
                  type="button"
                  className="globe-pin"
                  style={{ left: `${left}%`, top: `${top}%` }}
                  onClick={() => pickCluster(cluster)}
                  aria-pressed={isSelected}
                  aria-label={`${names}, ${formatNumber(cluster.aligs)} Aligs${
                    cluster.cities.length > 1 ? `, ${cluster.cities.length} cities` : ""
                  }`}
                  title={`${names} · ${formatNumber(cluster.aligs)} Aligs${
                    cluster.cities.length > 1
                      ? " · click to cycle through these cities"
                      : ""
                  }`}
                  data-cluster={cluster.cities.length > 1}
                >
                  <span
                    className="globe-dot"
                    data-milestone={cluster.milestoneCount > 0 ? "true" : "false"}
                    style={{ width: `${size}px`, height: `${size}px` }}
                  />
                  {cluster.cities.length > 1 ? (
                    <span className="globe-count" aria-hidden>
                      {cluster.cities.length}
                    </span>
                  ) : null}
                  <span
                    className="globe-name"
                    data-selected={isSelected}
                    data-side={left > 72 ? "left" : "right"}
                    aria-hidden
                  >
                    {anchor.city}
                  </span>
                </button>
              );
            })}

            <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl border border-gold-300/25 bg-ink-900/70 px-3 py-1.5 backdrop-blur">
              <p className="text-[9px] uppercase tracking-[0.18em] text-gold-300">
                Milestone Globe
              </p>
              <p className="text-[11px] text-sand-200">
                {cities.length} cities · {clusters.length} markers · dot size = Aligs
              </p>
            </div>

            <p className="pointer-events-none absolute right-3 bottom-3 text-[9px] text-sand-200/50">
              Natural Earth · equirectangular
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">Where Aligs are</p>
              <span className="text-[11px] text-ink-400">Top city networks</span>
            </div>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {topCities.map((city) => {
                const ratio = city.aligs / topCities[0].aligs;
                return (
                  <li key={city.id}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left hover:bg-sand-100/70"
                      onClick={() => {
                        setSelectedId(city.id);
                        setRegion("all");
                        setMilestonesOnly(false);
                      }}
                    >
                      <span className="w-20 flex-none text-xs font-medium text-ink-700">
                        {city.city}
                      </span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand-700/10">
                        <span
                          className="block h-full rounded-full bg-lawn-400"
                          style={{ width: `${Math.max(5, Math.round(ratio * 100))}%` }}
                        />
                      </span>
                      <span className="w-14 flex-none text-right text-[11px] tabular-nums text-ink-500">
                        {formatNumber(city.aligs)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="stack gap-3">
          {selected ? (
            <div className="card flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="eyebrow">{selected.region}</p>
                  <h2 className="mt-1 font-display text-2xl leading-tight">
                    {selected.city}
                  </h2>
                  <p className="text-sm text-ink-500">{selected.country}</p>
                </div>
                <Badge tone="gold">{formatNumber(selected.aligs)} Aligs</Badge>
              </div>

              <div className="rounded-2xl border border-sand-700/12 bg-sand-100/50 p-3">
                <p className="text-[10px] uppercase tracking-[0.14em] text-ink-400">
                  Share of the network
                </p>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand-700/10">
                  <span
                    className="block h-full rounded-full bg-gold-500"
                    style={{
                      width: `${Math.max(3, Math.round((selected.aligs / TOTAL_ALIGS) * 100))}%`,
                    }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-ink-500">
                  {((selected.aligs / TOTAL_ALIGS) * 100).toFixed(1)}% of mapped Aligs ·{" "}
                  {selected.lat.toFixed(2)}°{selected.lat >= 0 ? "N" : "S"},{" "}
                  {Math.abs(selected.lon).toFixed(2)}°{selected.lon >= 0 ? "E" : "W"}
                </p>
              </div>

              {selected.milestone ? (
                <div className="rounded-2xl border border-gold-500/30 bg-gold-200/25 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="gold">{milestoneLabel(selected.milestone.kind)}</Badge>
                    <span className="text-[11px] text-ink-500">
                      {formatShortDate(`${selected.milestone.date}T09:00:00+05:30`)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink-700">{selected.milestone.text}</p>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-sand-700/25 p-3">
                  <p className="text-sm text-ink-600">
                    No milestone logged for {selected.city} yet.
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-400">
                    Host a meet or share a promotion to put your city on the ticker.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Link
                  href={`/directory?q=${encodeURIComponent(selected.city)}`}
                  className="btn btn-primary btn-block"
                >
                  Find Aligs in {selected.city}
                </Link>
                <Link href="/jobs?tab=quests" className="btn btn-gold btn-block">
                  Host a city meet · +250 XP
                </Link>
              </div>
            </div>
          ) : (
            <EmptyState
              glyph="◎"
              title="Pick a pin"
              description="Click any city to see its Alig network, latest milestone and the fastest way to organise a meet there."
              action={
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedId("aligarh")}
                >
                  Back to Aligarh
                </button>
              }
            />
          )}

          <div className="card">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">Milestone ticker</p>
              <span className="text-[11px] text-ink-400">{milestones.length} logged</span>
            </div>
            <ul className="mt-2 stack gap-2">
              {milestones.slice(0, 5).map((city) => (
                <li key={city.id}>
                  <button
                    type="button"
                    className="flex w-full items-start gap-2 rounded-xl px-1.5 py-1.5 text-left hover:bg-sand-100/70"
                    onClick={() => {
                      setSelectedId(city.id);
                      setRegion("all");
                      setMilestonesOnly(false);
                    }}
                  >
                    <span className="mt-0.5 font-display text-base text-gold-500" aria-hidden>
                      ✦
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-ink-700">
                        {city.milestone?.text}
                      </span>
                      <span className="block text-[11px] text-ink-400">
                        {city.city} ·{" "}
                        {milestoneLabel(city.milestone?.kind ?? "city-meet")} ·{" "}
                        {city.milestone
                          ? formatShortDate(`${city.milestone.date}T09:00:00+05:30`)
                          : ""}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {regionCounts.map((item) => (
          <button
            key={item.region}
            type="button"
            className="card card-hover text-left"
            onClick={() => {
              setRegion(item.region);
              setMilestonesOnly(false);
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">{item.region}</p>
              <Badge tone="neutral">{item.cities} cities</Badge>
            </div>
            <p className="mt-1 font-display text-xl">{formatNumber(item.aligs)} Aligs</p>
            <p className="text-[11px] text-ink-400">
              {((item.aligs / TOTAL_ALIGS) * 100).toFixed(1)}% of the mapped network
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
