"use client";

import Link from "next/link";
import { SECRET_NODES, getLandmark, getSecretNode } from "@amu/config";
import { Badge } from "@amu/ui";

/**
 * Appears when the avatar walks within a secret node's radius. The node data
 * is owned by `config/quests.json`; the map supplies the real-world position.
 * Reporting is local-first (player store + localStorage) until the discovery
 * ledger gets an API.
 */
export function TreasurePrompt({
  nodeId,
  found,
  justReported,
  onReport,
  onDismiss,
}: {
  nodeId: string;
  found: string[];
  justReported: boolean;
  onReport: () => void;
  onDismiss: () => void;
}) {
  const node = getSecretNode(nodeId);
  if (!node) return null;

  const host = getLandmark(node.landmarkId);
  const alreadyFound = found.includes(node.id);
  const reported = alreadyFound && justReported;
  const foundCount = SECRET_NODES.filter((entry) => found.includes(entry.id)).length;

  return (
    <aside
      className="treasure-prompt hud-panel"
      aria-label={`Secret treasure: ${node.title}`}
      role="status"
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="hud-sub">
            {reported ? "Treasure reported" : node.active ? "Secret nearby" : "Sealed treasure"}
            {host ? ` · ${host.shortLabel}` : ""}
          </p>
          <h2 className="hud-title mt-1 leading-tight">
            {node.title.replace(/^\[ADMIN CONFIGURABLE\]\s*/i, "")}
          </h2>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="hud-btn"
          aria-label="Dismiss treasure prompt"
        >
          ✕
        </button>
      </header>

      <p className="mt-2 text-[0.82rem] leading-relaxed text-sand-200">{node.hint}</p>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <Badge tone="gold">+{node.xp} XP</Badge>
        <Badge
          tone="neutral"
          className="text-left leading-snug"
        >
          <span style={{ whiteSpace: "normal" }}>{node.flair}</span>
        </Badge>
        {node.active ? null : <Badge tone="neutral">Seasonal</Badge>}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {reported || (alreadyFound && node.active) ? (
          <p className="text-xs font-semibold text-gold-300">
            ✓ On your discovery ledger · {foundCount}/{SECRET_NODES.length} found
          </p>
        ) : node.active ? (
          <button type="button" onClick={onReport} className="btn btn-gold btn-sm">
            Report this find
          </button>
        ) : (
          <p className="text-xs text-sand-400">
            Sealed until the next reunion season — watch the events board.
          </p>
        )}
        <Link href="/jobs?tab=treasures" className="text-xs font-semibold text-gold-300 hover:underline">
          All treasures →
        </Link>
      </div>
    </aside>
  );
}
