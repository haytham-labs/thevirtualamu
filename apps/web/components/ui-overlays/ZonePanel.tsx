"use client";

import Link from "next/link";
import {
  DEPARTMENTS_BY_ID,
  HALLS_BY_ID,
  getDepartment,
  roomChannelFor,
} from "@amu/config";
import type { Landmark } from "@amu/config";
import { Badge } from "@amu/ui";
import { AvatarSprite } from "@/components/onboarding/AvatarSprite";
import { peopleForLandmark } from "@/directory-services/people";
import { roleLabel } from "@amu/shared";

const KIND_LABEL: Record<string, string> = {
  gate: "Arrival",
  social: "Social heart",
  library: "Knowledge hub",
  halls: "Residential halls",
  academic: "Academic faculty",
  event: "Live stage",
  sports: "Athletics",
  market: "Chai & market",
  nrsc: "Day scholars",
};

export function ZonePanel({
  landmark,
  online,
  onClose,
  onOpenChat,
  onWalk,
}: {
  landmark: Landmark;
  online: number;
  onClose: () => void;
  onOpenChat: () => void;
  onWalk: () => void;
}) {
  const regulars = peopleForLandmark(landmark).slice(0, 5);
  const room = roomChannelFor(landmark.id);
  const halls = (landmark.hallIds ?? (landmark.focusHallId ? [landmark.focusHallId] : []))
    .map((id) => HALLS_BY_ID[id])
    .filter(Boolean);
  const departments = (
    landmark.departmentIds ??
    (landmark.focusDepartmentId ? [landmark.focusDepartmentId] : [])
  )
    .map((id) => DEPARTMENTS_BY_ID[id])
    .filter(Boolean);

  return (
    <aside className="zone-panel" aria-label={`${landmark.name} room`}>
      <header className="border-b border-sand-700/15 bg-sand-100/60 px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">
              {KIND_LABEL[landmark.kind] ?? landmark.kind}
              {room ? ` · #${room}` : ""}
            </p>
            <h2 className="mt-0.5 font-display text-xl leading-tight">{landmark.name}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-500">
              <span className="inline-flex items-center gap-1">
                <span className="live-dot" aria-hidden />
                {online} Aligs here now
              </span>
              {landmark.room.capacity ? (
                <span>· room for {landmark.room.capacity}</span>
              ) : null}
              <Badge tone="neutral">Phase {landmark.phase}</Badge>
            </p>
          </div>
          <div className="flex flex-none gap-1">
            <button
              type="button"
              onClick={onWalk}
              className="btn btn-ghost btn-sm"
              title="Walk your avatar here"
            >
              Walk
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-sm"
              aria-label="Close room panel"
            >
              ✕
            </button>
          </div>
        </div>
      </header>

      <div className="zone-body">
        <p className="text-sm text-ink-600">{landmark.blurb}</p>

        <div className="flex flex-wrap gap-1.5">
          {landmark.actions.map((action) => (
            <Link key={action.href} href={action.href} className="chip">
              <span aria-hidden>{action.glyph ?? "→"}</span>
              {action.label}
            </Link>
          ))}
          <button type="button" className="chip" onClick={onOpenChat}>
            <span aria-hidden>☕</span>
            {room ? `#${room}` : "Open room chat"}
          </button>
        </div>

        {halls.length > 0 ? (
          <div>
            <p className="eyebrow mb-1.5">Halls in this room</p>
            <div className="flex flex-wrap gap-1.5">
              {halls.map((hall) => (
                <Link
                  key={hall.id}
                  href={`/directory?hall=${hall.id}`}
                  className="chip"
                  style={{ borderColor: `${hall.color}55` }}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: hall.color }}
                    aria-hidden
                  />
                  {hall.shortName}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {departments.length > 0 ? (
          <div>
            <p className="eyebrow mb-1.5">Departments</p>
            <div className="flex flex-wrap gap-1.5">
              {departments.map((department) => (
                <Link
                  key={department.id}
                  href={`/directory?department=${department.id}`}
                  className="chip"
                >
                  {department.shortName}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {landmark.amenities?.length ? (
          <div>
            <p className="eyebrow mb-1.5">Inside</p>
            <ul className="grid grid-cols-2 gap-1.5 text-sm text-ink-600">
              {landmark.amenities.map((amenity) => (
                <li key={amenity} className="flex items-start gap-1.5">
                  <span className="mt-0.5 text-gold-500" aria-hidden>
                    ✦
                  </span>
                  {amenity}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <p className="eyebrow">Aligs here</p>
            <Link
              href={`/directory?zone=${landmark.id}`}
              className="text-xs font-semibold text-sand-700 hover:underline"
            >
              View all →
            </Link>
          </div>
          <ul className="flex flex-col gap-1.5">
            {regulars.map((person) => {
              const hall = person.hallId ? HALLS_BY_ID[person.hallId] : undefined;
              const department = getDepartment(person.departmentId);
              return (
                <li key={person.id}>
                  <Link
                    href={`/directory?q=${encodeURIComponent(person.name)}`}
                    className="flex items-center gap-2.5 rounded-xl border border-sand-700/10 bg-white/60 px-2 py-1.5 transition hover:border-sand-600/30 hover:bg-white"
                  >
                    <span className="grid h-9 w-9 flex-none place-items-center overflow-hidden rounded-lg bg-sand-100">
                      <AvatarSprite config={person.avatar} className="h-9 w-9" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-ink-800">
                          {person.name}
                        </span>
                        {person.verified ? (
                          <span className="text-[10px] text-lawn-600" title="Verified Alig">
                            ✓
                          </span>
                        ) : null}
                      </span>
                      <span className="block truncate text-[11px] text-ink-500">
                        {roleLabel[person.role]} · {department?.shortName ?? hall?.shortName ?? person.city}
                      </span>
                    </span>
                    {person.openToMentor ? (
                      <span className="badge badge-gold flex-none">Mentor</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-xl border border-sand-700/12 bg-sand-100/60 p-3">
          <p className="text-xs font-semibold text-ink-700">Room etiquette</p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
            Keep it warm and useful. Job posts belong on the bounty board; personal
            contact details stay in DMs. Verified members get a badge after review.
          </p>
        </div>
      </div>
    </aside>
  );
}
