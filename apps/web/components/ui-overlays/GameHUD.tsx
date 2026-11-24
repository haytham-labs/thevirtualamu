"use client";

import Link from "next/link";
import { HALLS_BY_ID, LANDMARKS_BY_ID, PRIMARY_LANDMARKS } from "@amu/config";
import { levelForXp } from "@amu/shared";
import { AvatarSprite } from "@/components/onboarding/AvatarSprite";
import { usePlayer } from "@/game-mechanics/usePlayer";
import { mapBridge } from "@/map-engine/bridge";
import { mockPresence } from "@/directory-services/people";

const KIND_GLYPH: Record<string, string> = {
  gate: "◈",
  social: "◎",
  library: "▤",
  halls: "▲",
  academic: "☰",
  event: "◉",
  sports: "▶",
  market: "☕",
  nrsc: "✦",
};

export function GameHUD({
  zoneName,
  online,
  chatOpen,
  onToggleChat,
  onOpenIndex,
  indexOpen,
}: {
  zoneName: string | null;
  online: number;
  chatOpen: boolean;
  onToggleChat: () => void;
  onOpenIndex: () => void;
  indexOpen: boolean;
}) {
  const { profile, avatar, xp, level } = usePlayer();
  const hall = profile?.hallId ? HALLS_BY_ID[profile.hallId] : undefined;

  return (
    <div className="hud-layer">
      {/* Top bar */}
      <div className="absolute left-3 right-3 top-3 flex items-start justify-between gap-3">
        <div className="hud-panel flex items-center gap-3 px-3 py-2">
          <div className="md:hidden">
            <button
              type="button"
              className="hud-btn"
              aria-label="Open campus index"
              aria-expanded={indexOpen}
              onClick={onOpenIndex}
            >
              ☰
            </button>
          </div>
          <div className="hidden sm:block">
            <p className="hud-sub">The Virtual AMU</p>
            <p className="hud-title">{zoneName ?? "Campus grounds"}</p>
          </div>
          <div className="flex items-center gap-2 border-sand-100/15 pl-0 sm:border-l sm:pl-3">
            <span className="live-dot" aria-hidden />
            <span className="text-xs font-semibold text-sand-200">
              {Math.max(online, 1)} here
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-xl border border-gold-300/20 bg-ink-900/80 p-1 backdrop-blur sm:flex">
            <button type="button" className="hud-btn" onClick={() => mapBridge.runCommand("zoom-in")} aria-label="Zoom in">
              +
            </button>
            <button type="button" className="hud-btn" onClick={() => mapBridge.runCommand("zoom-out")} aria-label="Zoom out">
              −
            </button>
            <button
              type="button"
              className="hud-btn"
              onClick={() => mapBridge.runCommand("reset")}
              aria-label="Campus overview"
              title="Campus overview"
            >
              ⌂
            </button>
          </div>

          <button
            type="button"
            className="hud-btn"
            data-active={chatOpen}
            onClick={onToggleChat}
            aria-label="Toggle room chat"
          >
            <span aria-hidden>☕</span>
            <span className="hidden sm:inline">Room chat</span>
          </button>

          {profile ? (
            <Link href="/onboarding" className="flex items-center gap-2 rounded-xl border border-gold-300/25 bg-ink-900/85 px-2 py-1.5 backdrop-blur">
              <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-lg bg-sand-100/10">
                <AvatarSprite config={avatar} className="h-8 w-8" />
              </span>
              <span className="hidden text-left sm:block">
                <span className="block max-w-[126px] truncate text-xs font-semibold text-sand-100">
                  {profile.name}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.08em] text-gold-300">
                  L{level.level} · {level.title} · {xp} XP
                </span>
              </span>
            </Link>
          ) : (
            <Link
              href="/onboarding"
              className="btn btn-gold btn-sm"
              aria-label="Create your Alig profile"
              title="Create your Alig profile"
            >
              <span aria-hidden>＋</span>
              <span className="hidden sm:inline">Create profile</span>
            </Link>
          )}
        </div>
      </div>

      {/* Hall pennant / XP strip */}
      {profile ? (
        <div className="absolute left-3 top-[4.8rem] hidden max-w-[240px] md:block">
          <div className="hud-panel px-3 py-2">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: hall?.color ?? "#c39b45" }}
                aria-hidden
              />
              <p className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-sand-200">
                {hall?.name ?? "Campus community"}
              </p>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gold-400"
                style={{ width: `${Math.round(level.ratio * 100)}%` }}
              />
            </div>
            <p className="mt-1 text-[10px] text-sand-300">
              {level.remaining} XP to {levelForXp(xp + level.remaining).title}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function CampusIndex({
  open,
  onClose,
  onSelect,
  counts,
  demoPresence,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (landmarkId: string) => void;
  counts: Record<string, number>;
  demoPresence: boolean;
}) {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-40 flex md:pointer-events-none">
      <button
        type="button"
        aria-label="Close campus index"
        className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm md:bg-transparent md:backdrop-blur-0"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-full w-[min(320px,85vw)] flex-col border-r border-gold-300/20 bg-ink-900/95 backdrop-blur-xl md:mt-[8.6rem] md:ml-3 md:h-[calc(100%-11rem)] md:rounded-2xl md:border md:border-gold-300/20">
        <div className="flex items-center justify-between border-b border-gold-300/15 px-4 py-3">
          <div>
            <p className="hud-sub">Campus index</p>
            <p className="text-sm font-semibold text-sand-100">Walk to a building</p>
          </div>
          <button type="button" className="hud-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {PRIMARY_LANDMARKS.map((landmark) => (
            <button
              key={landmark.id}
              type="button"
              onClick={() => {
                onSelect(landmark.id);
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/5"
            >
              <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-white/5 text-sm text-gold-300">
                {KIND_GLYPH[landmark.kind] ?? "◈"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-sand-100">
                  {landmark.shortLabel}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.06em] text-sand-400">
                  {landmark.kind} ·{" "}
                  {counts[landmark.id] ??
                    (demoPresence ? mockPresence(landmark.id) : 0)}{" "}
                  online
                </span>
              </span>
              <span className="text-xs text-sand-400" aria-hidden>
                →
              </span>
            </button>
          ))}
        </div>
        <div className="border-t border-gold-300/15 p-3">
          <p className="text-[11px] text-sand-400">
            {demoPresence
              ? "Demo presence — connect the realtime service for live counts."
              : "Live presence from the realtime service."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function landmarkName(id: string | null): string | null {
  if (!id) return null;
  return LANDMARKS_BY_ID[id]?.shortLabel ?? null;
}
