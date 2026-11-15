"use client";

import { useEffect, useSyncExternalStore } from "react";
import { levelForXp } from "@amu/shared";
import { playerStore } from "./player-store";

/**
 * Read the local player state (profile, avatar, XP, quests).
 * Persisted to localStorage so the demo survives refreshes without a backend.
 * Phase 2 swaps the write path for authenticated API calls — components keep
 * the same hook signature.
 */
export function usePlayer() {
  useEffect(() => {
    playerStore.hydrate();
  }, []);

  const state = useSyncExternalStore(
    playerStore.subscribe,
    playerStore.getSnapshot,
    playerStore.getServerSnapshot,
  );

  return {
    ...state,
    level: levelForXp(state.xp),
    actions: playerStore,
  };
}
