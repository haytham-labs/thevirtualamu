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

type RegionFilter = CityRegion | "all";

/**
 * Rough equirectangular landmasses, stored as [lon, lat] rings and projected
 * with the exact same formula as the pins. Purely decorative — the data layer
 * is @amu/config/world/cities. No image assets, no map tile dependency.
 */
const LANDMASSES: [number, number][][] = [
  // North America
  [
    [-168, 65], [-165, 54], [-150, 59], [-140, 69], [-125, 70], [-110, 69],
    [-95, 72], [-82, 70], [-62, 60], [-55, 51], [-66, 45], [-70, 41],
    [-75, 35], [-81, 25], [-84, 30], [-90, 29], [-97, 26], [-105, 22],
    [-112, 29], [-118, 32], [-124, 40], [-128, 50], [-140, 58], [-155, 61],
  ],
  // Central America
  [
    [-97, 17], [-90, 15], [-83, 9], [-78, 8], [-82, 12], [-88, 16], [-94, 18],
  ],
  // South America
  [
    [-79, 8], [-72, 11], [-60, 10], [-50, 1], [-35, -6], [-38, -22],
    [-48, -28], [-58, -38], [-62, -50], [-70, -55], [-73, -42], [-70, -20],
    [-80, -5], [-81, 2],
  ],
  // Greenland
  [
    [-45, 60], [-22, 69], [-18, 78], [-32, 83], [-55, 82], [-62, 74], [-55, 65],
  ],
  // Europe
  [
    [-10, 36], [-9, 44], [-2, 48], [2, 51], [6, 58], [12, 55], [10, 64],
    [20, 70], [30, 70], [40, 66], [40, 56], [30, 45], [20, 40], [12, 38],
    [3, 42],
  ],
  // Africa
  [
    [-17, 15], [-17, 21], [-5, 36], [10, 37], [25, 32], [35, 31], [43, 12],
    [51, 12], [42, -2], [40, -15], [35, -25], [20, -35], [15, -28], [12, -15],
    [9, 4], [-8, 4],
  ],
  // Asia (main landmass)
  [
    [40, 60], [55, 70], [75, 76], [100, 78], [130, 73], [160, 70], [180, 66],
    [180, 52], [165, 55], [150, 46], [145, 36], [135, 30], [125, 24],
    [120, 34], [128, 44], [118, 50], [100, 51], [85, 48], [70, 50], [55, 52],
    [45, 56],
  ],
  // Indian subcontinent
  [
    [67, 25], [72, 21], [74, 15], [77, 8], [80, 13], [83, 18], [89, 23],
    [92, 25], [87, 27], [80, 29], [74, 29], [68, 27],
  ],
  // Australia
  [
    [114, -22], [122, -18], [130, -12], [142, -11], [147, -19], [153, -28],
    [150, -38], [140, -38], [129, -32], [115, -34],
  ],
  // New Zealand
  [
    [166, -46], [174, -41], [178, -37], [173, -34], [168, -40], [164, -44],
  ],
];

function landPath(points: [number, number][]): string {
  return `${points
    .map(([lon, lat], index) => `${index === 0 ? "M" : "L"}${(lon + 180).toFixed(2)} ${(90 - lat).toFixed(2)}`)
    .join(" ")} Z`;
}

function project(city: AlumniCity): { x: number; y: number } {
  return {
    x: ((city.lon + 180) / 360) * 100,
    y: ((90 - city.lat) / 180) * 100,
  };
}

/**
 * London and Manchester are four screen-pixels apart on a 700px globe — and so
 * are Aligarh and Delhi. Nudge colliding pins into a deterministic ring so each
 * one keeps its own hit target. Positions are approximate by a few degrees; the
 * city panel and the tooltip carry the exact place.
 */
const PIN_OFFSETS: [number, number][] = [
  [0, 0],
  [3.2, 0],
  [-3.2, 0],
  [0, 5.4],
  [0, -5.4],
  [3.2, 5.4],
  [-3.2, 5.4],
  [3.2, -5.4],
  [-3.2, -5.4],
  [6.4, 0],
  [-6.4, 0],
  [0, 10.8],
  [0, -10.8],
];

function spreadPins(cities: AlumniCity[]): { city: AlumniCity; left: number; top: number }[] {
  const placed: { x: number; y: number }[] = [];
  return cities.map((city) => {
    const base = project(city);
    let chosen = base;
    for (const [dx, dy] of PIN_OFFSETS) {
      const candidate = {
        x: Math.min(98, Math.max(2, base.x + dx)),
        y: Math.min(97, Math.max(3, base.y + dy)),
      };
      const clear = placed.every(
        (point) => Math.abs(point.x - candidate.x) >= 2.6 || Math.abs(point.y - candidate.y) >= 5,
      );
      if (clear) {
        chosen = candidate;
        break;
      }
    }
    placed.push(chosen);
    return { city, left: chosen.x, top: chosen.y };
  });
}

export function MilestoneGlobe() {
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
        (a, b) =>
          Date.parse(b.milestone!.date) - Date.parse(a.milestone!.date),
      ),
    [],
  );

  const selected = ALUMNI_CITIES.find((city) => city.id === selectedId) ?? null;
  const positionedCities = useMemo(() => spreadPins(cities), [cities]);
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
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 360 180"
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <radialGradient id="globe-glow" cx="50%" cy="42%" r="60%">
                  <stop offset="0%" stopColor="#2b3d26" stopOpacity="0.95" />
                  <stop offset="70%" stopColor="#141c12" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#0d110c" stopOpacity="1" />
                </radialGradient>
              </defs>
              <rect width="360" height="180" fill="url(#globe-glow)" />
              {LANDMASSES.map((ring, index) => (
                <path
                  key={index}
                  d={landPath(ring)}
                  fill="rgba(156,184,134,0.20)"
                  stroke="rgba(232,207,148,0.22)"
                  strokeWidth="0.5"
                  strokeLinejoin="round"
                />
              ))}
              <line
                x1="0"
                y1="90"
                x2="360"
                y2="90"
                stroke="rgba(232,207,148,0.12)"
                strokeWidth="0.4"
                strokeDasharray="2 3"
              />
            </svg>
            <div className="globe-grid" />

            {positionedCities.map(({ city, left, top }) => {
              const isSelected = city.id === selectedId;
              return (
                <button
                  key={city.id}
                  type="button"
                  className="globe-pin"
                  style={{ left: `${left}%`, top: `${top}%` }}
                  onClick={() => setSelectedId(city.id)}
                  aria-pressed={isSelected}
                  title={`${city.city}, ${city.country} · ${formatNumber(city.aligs)} Aligs`}
                >
                  <span
                    className="globe-dot"
                    data-milestone={city.milestone ? "true" : "false"}
                  />
                  {city.milestone || isSelected || cities.length <= 8 ? (
                    <span className="globe-name" data-selected={isSelected} aria-hidden>
                      {city.city}
                    </span>
                  ) : null}
                </button>
              );
            })}

            <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl border border-gold-300/25 bg-ink-900/70 px-3 py-1.5 backdrop-blur">
              <p className="text-[9px] uppercase tracking-[0.18em] text-gold-300">
                Milestone Globe
              </p>
              <p className="text-[11px] text-sand-200">
                {cities.length} cities · glowing pins are milestones
              </p>
            </div>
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
                  {((selected.aligs / TOTAL_ALIGS) * 100).toFixed(1)}% of mapped Aligs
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
