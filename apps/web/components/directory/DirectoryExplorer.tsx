"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import {
  DEPARTMENTS,
  HALL_GROUPS,
  HALLS_BY_ID,
  ROLES,
  getDepartment,
} from "@amu/config";
import type { Role } from "@amu/shared";
import { roleLabel } from "@amu/shared";
import { Badge, EmptyState } from "@amu/ui";
import { AvatarSprite } from "@/components/onboarding/AvatarSprite";
import { batchYears, filterPeople, type Person } from "@/directory-services/people";

export interface DirectoryInitialFilters {
  q?: string;
  role?: Role | "all";
  hallId?: string;
  departmentId?: string;
  batchYear?: string;
  mentorOnly?: boolean;
}

export function DirectoryExplorer({ initial }: { initial: DirectoryInitialFilters }) {
  const [query, setQuery] = useState(initial.q ?? "");
  const deferredQuery = useDeferredValue(query);
  const [role, setRole] = useState<Role | "all">(initial.role ?? "all");
  const [hallId, setHallId] = useState(initial.hallId ?? "");
  const [departmentId, setDepartmentId] = useState(initial.departmentId ?? "");
  const [batchYear, setBatchYear] = useState(initial.batchYear ?? "");
  const [mentorOnly, setMentorOnly] = useState(initial.mentorOnly ?? false);
  const [selected, setSelected] = useState<Person | null>(null);

  const results = useMemo(
    () =>
      filterPeople({
        q: deferredQuery,
        role,
        hallId: hallId || undefined,
        departmentId: departmentId || undefined,
        batchYear: batchYear || undefined,
        mentorOnly,
      }),
    [deferredQuery, role, hallId, departmentId, batchYear, mentorOnly],
  );

  const activeFilters =
    (query ? 1 : 0) +
    (role !== "all" ? 1 : 0) +
    (hallId ? 1 : 0) +
    (departmentId ? 1 : 0) +
    (batchYear ? 1 : 0) +
    (mentorOnly ? 1 : 0);

  function reset() {
    setQuery("");
    setRole("all");
    setHallId("");
    setDepartmentId("");
    setBatchYear("");
    setMentorOnly(false);
  }

  return (
    <div className="stack gap-5">
      <div className="card">
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
          <label className="field">
            <span className="field-label">Search Aligs</span>
            <input
              className="input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, hall, department, city, company…"
              type="search"
            />
          </label>
          <label className="field">
            <span className="field-label">Hall / community</span>
            <select className="select" value={hallId} onChange={(event) => setHallId(event.target.value)}>
              <option value="">All halls & NRSC</option>
              {HALL_GROUPS.map((group) => (
                <optgroup key={group.kind} label={group.label}>
                  {group.halls.map((hall) => (
                    <option key={hall.id} value={hall.id}>
                      {hall.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Department</span>
            <select
              className="select"
              value={departmentId}
              onChange={(event) => setDepartmentId(event.target.value)}
            >
              <option value="">All departments</option>
              {DEPARTMENTS.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            className="chip"
            data-active={role === "all"}
            onClick={() => setRole("all")}
          >
            Everyone
          </button>
          {ROLES.map((item) => (
            <button
              key={item.id}
              type="button"
              className="chip"
              data-active={role === item.id}
              onClick={() => setRole(item.id)}
            >
              {item.label}
            </button>
          ))}
          <span className="mx-1 h-5 w-px bg-sand-700/15" aria-hidden />
          <label className="field w-auto">
            <span className="sr-only">Batch year</span>
            <select
              className="select h-9 min-h-0 py-0 text-xs"
              value={batchYear}
              onChange={(event) => setBatchYear(event.target.value)}
            >
              <option value="">Any batch</option>
              {batchYears().map((year) => (
                <option key={year} value={year}>
                  Batch {year}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="chip"
            data-active={mentorOnly}
            onClick={() => setMentorOnly((value) => !value)}
            aria-pressed={mentorOnly}
          >
            ☕ Open to mentor
          </button>
          {activeFilters > 0 ? (
            <button type="button" className="chip ml-auto" onClick={reset}>
              Clear {activeFilters} filter{activeFilters === 1 ? "" : "s"}
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-500">
          <strong className="text-ink-800">{results.length}</strong> Alig
          {results.length === 1 ? "" : "s"} found
          {batchYear ? ` from batch ${batchYear}` : ""}
          {hallId ? ` in ${HALLS_BY_ID[hallId]?.shortName}` : ""}
        </p>
        <p className="text-[11px] text-ink-400">
          Demo directory · connect Postgres + Auth to see real verified members
        </p>
      </div>

      {results.length === 0 ? (
        <EmptyState
          glyph="◎"
          title="No Aligs match that combination"
          description="Try clearing the hall filter or searching for a department instead. The directory grows as members verify."
          action={
            <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
              Clear filters
            </button>
          }
        />
      ) : (
        <ul className="grid-cards list-none p-0">
          {results.map((person) => {
            const hall = person.hallId ? HALLS_BY_ID[person.hallId] : undefined;
            const department = getDepartment(person.departmentId);
            return (
              <li key={person.id}>
                <article className="card card-hover flex h-full flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid h-16 w-16 flex-none place-items-center overflow-hidden rounded-2xl bg-sand-100">
                      <AvatarSprite config={person.avatar} className="h-16 w-16" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div>
                        <h3 className="inline font-display text-lg leading-tight">
                          {person.name}
                        </h3>
                        {person.verified ? (
                          <span
                            className="ml-1 align-middle text-xs text-lawn-600"
                            title="Verified via AMU ID"
                          >
                            ✓
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-ink-500">{person.headline}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <Badge tone={ROLES.find((role) => role.id === person.role)?.tone ?? "neutral"}>
                          {roleLabel[person.role]}
                        </Badge>
                        {person.openToMentor ? <Badge tone="gold">Mentor</Badge> : null}
                      </div>
                      <p className="mt-1 text-[11px] font-semibold text-sand-600">
                        {person.xp.toLocaleString("en-IN")} XP
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto space-y-1 text-[11px] text-ink-500">
                    <p className="flex items-center gap-1.5">
                      <span aria-hidden>▤</span>
                      <span className="truncate">
                        {department?.shortName ?? "AMU"} · Batch {person.batchYear}
                      </span>
                    </p>
                    {hall ? (
                      <p className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: hall.color }}
                          aria-hidden
                        />
                        <span className="truncate">{hall.name}</span>
                      </p>
                    ) : (
                      <p className="flex items-center gap-1.5">
                        <span aria-hidden>◎</span>
                        {person.city}, {person.country}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm flex-1"
                      onClick={() => setSelected(person)}
                    >
                      View card
                    </button>
                    <Link
                      href={`/campus?zone=${person.spotId}`}
                      className="btn btn-primary btn-sm flex-1"
                    >
                      Say salaam
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {selected ? (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <button
            type="button"
            aria-label="Close profile"
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <aside className="relative z-10 h-full w-full max-w-md overflow-y-auto border-l border-sand-700/20 bg-sand-50 p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <p className="eyebrow">Alig card</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelected(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-3 flex items-center gap-4">
              <span className="grid h-24 w-24 flex-none place-items-center overflow-hidden rounded-3xl bg-sand-100">
                <AvatarSprite config={selected.avatar} className="h-24 w-24" />
              </span>
              <div>
                <h2 className="font-display text-2xl">{selected.name}</h2>
                <p className="text-sm text-ink-500">{selected.headline}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <Badge tone={ROLES.find((role) => role.id === selected.role)?.tone ?? "neutral"}>
                    {roleLabel[selected.role]}
                  </Badge>
                  {selected.verified ? <Badge tone="verified">Verified</Badge> : null}
                  {selected.openToMentor ? <Badge tone="gold">Open to mentor</Badge> : null}
                </div>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.1em] text-ink-400">Department</dt>
                <dd className="font-medium text-ink-800">
                  {getDepartment(selected.departmentId)?.name ?? "AMU"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.1em] text-ink-400">Hall</dt>
                <dd className="font-medium text-ink-800">
                  {selected.hallId ? HALLS_BY_ID[selected.hallId]?.name ?? "—" : "Day scholar / NRSC"}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.1em] text-ink-400">Batch</dt>
                <dd className="font-medium text-ink-800">{selected.batchYear}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.1em] text-ink-400">Based in</dt>
                <dd className="font-medium text-ink-800">
                  {selected.city}, {selected.country}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.1em] text-ink-400">Current</dt>
                <dd className="font-medium text-ink-800">{selected.company ?? "Student"}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.1em] text-ink-400">Campus XP</dt>
                <dd className="font-medium text-ink-800">{selected.xp.toLocaleString("en-IN")}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl border border-sand-700/15 bg-white/70 p-3">
              <p className="text-xs font-semibold text-ink-700">Good first message</p>
              <p className="mt-1 text-sm text-ink-600">
                “Salaam {selected.name.split(" ")[0]}, I found your card in the{" "}
                {getDepartment(selected.departmentId)?.shortName ?? "AMU"} room. Would you
                be open to a 15-minute mentorship chai?”
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <Link
                href={`/campus?zone=${selected.spotId}`}
                className="btn btn-primary btn-block"
              >
                Meet on campus · {HALLS_BY_ID[selected.hallId ?? ""]?.shortName ?? "Campus"}
              </Link>
              {selected.openToMentor ? (
                <Link href="/jobs?tab=quests" className="btn btn-gold btn-block">
                  Offer a Mentorship Chai (+150 XP)
                </Link>
              ) : null}
              <Link
                href={`/directory?department=${selected.departmentId ?? ""}`}
                className="btn btn-ghost btn-block"
              >
                More from {getDepartment(selected.departmentId)?.shortName ?? "this faculty"}
              </Link>
            </div>

            <p className="mt-4 text-[11px] text-ink-400">
              Personal contact details are shared only after both sides accept a
              connection. Phase 2 adds in-app DMs.
            </p>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
