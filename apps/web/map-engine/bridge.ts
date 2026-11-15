import type { AvatarConfig } from "@amu/config";

/**
 * Focused event bridge between the Phaser scene and React overlays.
 * The engine never imports React, and React never imports Phaser at runtime —
 * this module is the only seam (and it is type-safe in both directions).
 */

export interface MapEventMap {
  ready: { landmarkCount: number };
  select: { landmarkId: string };
  deselect: { reason: "empty-click" | "escape" };
  hover: { landmarkId: string | null };
  zone: { landmarkId: string | null };
  moved: { x: number; y: number };
  /** Closest reportable secret node, or null when out of range. */
  nearTreasure: { nodeId: string | null };
}

export interface MapCommandMap {
  focus: { landmarkId: string };
  travel: { landmarkId: string };
  reset: undefined;
  "zoom-in": undefined;
  "zoom-out": undefined;
  avatar: AvatarConfig;
  /** Sync the secret-node markers with the player's found-treasure ledger. */
  treasures: { found: string[] };
}

type Handler = (payload: unknown) => void;

class MapBridge {
  private handlers = new Map<keyof MapEventMap, Set<Handler>>();
  private commands = new Map<keyof MapCommandMap, Handler>();

  on<K extends keyof MapEventMap>(event: K, handler: (payload: MapEventMap[K]) => void): () => void {
    const set = this.handlers.get(event) ?? new Set<Handler>();
    set.add(handler as Handler);
    this.handlers.set(event, set);
    return () => {
      set.delete(handler as Handler);
    };
  }

  emit<K extends keyof MapEventMap>(event: K, payload: MapEventMap[K]): void {
    const set = this.handlers.get(event);
    if (!set) return;
    for (const handler of set) handler(payload);
  }

  registerCommand<K extends keyof MapCommandMap>(
    name: K,
    handler: (payload: MapCommandMap[K]) => void,
  ): void {
    this.commands.set(name, handler as Handler);
  }

  unregisterCommand<K extends keyof MapCommandMap>(name: K): void {
    this.commands.delete(name);
  }

  runCommand<K extends keyof MapCommandMap>(name: K, payload?: MapCommandMap[K]): void {
    const handler = this.commands.get(name);
    if (!handler) return;
    handler(payload);
  }
}

export const mapBridge = new MapBridge();
