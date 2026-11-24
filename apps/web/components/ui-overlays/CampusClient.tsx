"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getLandmark, getSecretNode } from "@amu/config";
import { levelForXp } from "@amu/shared";
import type { PublicProfile } from "@amu/shared";
import { MapCanvas } from "@/map-engine/MapCanvas";
import { mapBridge } from "@/map-engine/bridge";
import { usePlayer } from "@/game-mechanics/usePlayer";
import { useRealtime } from "@/realtime-comms/useRealtime";
import { mockPresence } from "@/directory-services/people";
import { GameHUD, CampusIndex } from "@/components/ui-overlays/GameHUD";
import { ZonePanel } from "@/components/ui-overlays/ZonePanel";
import { ChatDock } from "@/components/ui-overlays/ChatDock";
import { QuickJumpBar } from "@/components/ui-overlays/QuickJumpBar";
import { MobileCompanion } from "@/components/ui-overlays/MobileCompanion";
import { TreasurePrompt } from "@/components/ui-overlays/TreasurePrompt";

export function CampusClient({ initialZone }: { initialZone?: string }) {
  const { profile, avatar, xp, level, foundTreasures, actions } = usePlayer();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoneId, setZoneId] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [nearTreasure, setNearTreasure] = useState<string | null>(null);
  const [dismissedTreasure, setDismissedTreasure] = useState<string | null>(null);
  const [claimedTreasure, setClaimedTreasure] = useState<string | null>(null);

  const lastSent = useRef(0);

  const publicProfile = useMemo<PublicProfile>(
    () => ({
      id: profile?.id ?? "guest-alig",
      name: profile?.name ?? "Guest Alig",
      role: profile?.role ?? "student",
      hallId: profile?.hallId ?? null,
      departmentId: profile?.departmentId ?? null,
      batchYear: profile?.batchYear ?? null,
      headline: profile?.headline ?? null,
      avatarSeed: avatar.presetId,
    }),
    [profile, avatar.presetId],
  );

  const activeZone = selectedId ?? zoneId ?? "bab-e-syed";
  const realtime = useRealtime(activeZone, publicProfile);
  const { sendPosition } = realtime;

  // Demo presence is a fixture, not a fact. Once the socket is live, an empty
  // room must read as empty — otherwise the HUD invents neighbours.
  const demoPresence = realtime.status === "demo";
  const presenceFor = useCallback(
    (landmarkId: string) =>
      demoPresence ? mockPresence(landmarkId) : realtime.counts[landmarkId] ?? 0,
    [demoPresence, realtime.counts],
  );

  useEffect(() => {
    const offSelect = mapBridge.on("select", ({ landmarkId }) => {
      setSelectedId(landmarkId);
      setChatOpen(false);
    });
    const offDeselect = mapBridge.on("deselect", () => setSelectedId(null));
    const offZone = mapBridge.on("zone", ({ landmarkId }) => setZoneId(landmarkId));
    const offMoved = mapBridge.on("moved", ({ x, y }) => {
      const now = performance.now();
      if (now - lastSent.current < 160) return;
      lastSent.current = now;
      sendPosition(x, y);
    });
    const offTreasure = mapBridge.on("nearTreasure", ({ nodeId }) => {
      setNearTreasure(nodeId);
      setDismissedTreasure(null);
    });

    return () => {
      offSelect();
      offDeselect();
      offZone();
      offMoved();
      offTreasure();
    };
  }, [sendPosition]);

  // Keep the Phaser markers in sync with the local discovery ledger.
  useEffect(() => {
    if (!ready) return;
    mapBridge.runCommand("treasures", { found: foundTreasures });
  }, [ready, foundTreasures]);

  // On phones the room panel covers the map; a nearby treasure should be
  // visible rather than hidden behind it. Keep the camera where it is.
  useEffect(() => {
    if (!nearTreasure) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    setSelectedId(null);
  }, [nearTreasure]);

  const promptNodeId = claimedTreasure ?? nearTreasure;
  const promptNode = promptNodeId ? getSecretNode(promptNodeId) : undefined;

  const handleReady = useCallback(() => {
    setReady(true);
    if (initialZone && getLandmark(initialZone)) {
      setSelectedId(initialZone);
      mapBridge.runCommand("travel", { landmarkId: initialZone });
    }
  }, [initialZone]);

  const selected = selectedId ? getLandmark(selectedId) : undefined;
  const onlineHere = presenceFor(selectedId ?? zoneId ?? "bab-e-syed");

  const chatLabel = getLandmark(activeZone)?.shortLabel ?? "Campus";

  return (
    <div className="campus-shell">
      <MapCanvas
        displayName={profile?.name ?? "Guest Alig"}
        avatar={avatar}
        hallColor="#8c4436"
        onReady={handleReady}
      />
      <div className="map-vignette" aria-hidden />

      <GameHUD
        zoneName={getLandmark(zoneId)?.shortLabel ?? null}
        online={onlineHere}
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((open) => !open)}
        onOpenIndex={() => setIndexOpen(true)}
        indexOpen={indexOpen}
      />

      <CampusIndex
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        counts={realtime.counts}
        demoPresence={demoPresence}
        onSelect={(landmarkId) => {
          setSelectedId(landmarkId);
          mapBridge.runCommand("travel", { landmarkId });
        }}
      />

      {selected ? (
        <ZonePanel
          landmark={selected}
          online={presenceFor(selected.id)}
          onClose={() => {
            setSelectedId(null);
            mapBridge.runCommand("reset");
          }}
          onOpenChat={() => setChatOpen(true)}
          onWalk={() => mapBridge.runCommand("travel", { landmarkId: selected.id })}
        />
      ) : null}

      <ChatDock
        open={chatOpen}
        zoneLabel={chatLabel}
        status={realtime.status}
        messages={realtime.messages}
        note={realtime.note}
        nearby={realtime.nearby}
        onlineHere={presenceFor(activeZone)}
        onClose={() => setChatOpen(false)}
        onSend={realtime.sendMessage}
      />

      {promptNode && promptNodeId && !chatOpen && dismissedTreasure !== promptNodeId ? (
        <TreasurePrompt
          nodeId={promptNodeId}
          found={foundTreasures}
          justReported={claimedTreasure === promptNodeId}
          onReport={() => {
            actions.reportTreasure(promptNode.id, promptNode.xp, promptNode.flair);
            setClaimedTreasure(promptNode.id);
          }}
          onDismiss={() => {
            setDismissedTreasure(promptNodeId);
            setClaimedTreasure(null);
          }}
        />
      ) : null}

      <QuickJumpBar />

      {profile ? (
        <div className="absolute bottom-5 left-4 hidden z-10 md:block">
          <div className="hud-panel flex items-center gap-2 px-3 py-2">
            <span className="text-[10px] uppercase tracking-[0.12em] text-gold-300">
              L{level.level} · {level.title}
            </span>
            <span className="text-[10px] text-sand-400">{xp} XP</span>
            <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-gold-400"
                style={{ width: `${Math.round(level.ratio * 100)}%` }}
              />
            </span>
            <span className="text-[10px] text-sand-400">
              {levelForXp(xp).remaining} to next
            </span>
          </div>
        </div>
      ) : null}

      {!ready ? (
        <p className="sr-only" role="status">
          Loading the interactive campus map.
        </p>
      ) : null}

      <MobileCompanion
        chatOpen={chatOpen}
        onToggleChat={() => setChatOpen((open) => !open)}
        onOpenIndex={() => setIndexOpen(true)}
        onReset={() => {
          setSelectedId(null);
          setChatOpen(false);
          mapBridge.runCommand("reset");
        }}
      />
    </div>
  );
}
