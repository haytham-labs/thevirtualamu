"use client";

import type { AvatarConfig } from "@amu/config";
import { DEFAULT_AVATAR, XP_RULES, normalizeCap } from "@amu/config";
import type { Role } from "@amu/shared";

export interface PlayerProfile {
  id: string;
  name: string;
  email?: string;
  role: Role;
  hallId?: string;
  departmentId?: string;
  batchYear?: number;
  city?: string;
  country?: string;
  headline?: string;
  verified: boolean;
  joinedAt: number;
}

export interface XpEntry {
  id: string;
  label: string;
  amount: number;
  at: number;
}

export interface PlayerState {
  hydrated: boolean;
  profile: PlayerProfile | null;
  avatar: AvatarConfig;
  xp: number;
  acceptedQuests: string[];
  /** Submitted bounties waiting on the Alumni Office review queue. */
  submittedQuests: string[];
  completedQuests: string[];
  /** Secret nodes reported from the campus map (JSON `secretNodes`). */
  foundTreasures: string[];
  /** Cosmetic rewards earned from reported treasures. */
  treasureFlairs: string[];
  xpLog: XpEntry[];
}

const STORAGE_KEY = "amu-aligs-player-v1";

const EMPTY_STATE: PlayerState = {
  hydrated: false,
  profile: null,
  avatar: DEFAULT_AVATAR,
  xp: 0,
  acceptedQuests: [],
  submittedQuests: [],
  completedQuests: [],
  foundTreasures: [],
  treasureFlairs: [],
  xpLog: [],
};

const SERVER_SNAPSHOT: PlayerState = { ...EMPTY_STATE };

let state: PlayerState = EMPTY_STATE;
const listeners = new Set<() => void>();

function persist() {
  if (typeof window === "undefined") return;
  try {
    const { hydrated: _hydrated, ...rest } = state;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
  } catch {
    // Storage can be full or blocked; the session still works in memory.
  }
}

function commit(patch: Partial<PlayerState>) {
  state = { ...state, ...patch };
  persist();
  for (const listener of listeners) listener();
}

function readStored(): Partial<PlayerState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export const playerStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot() {
    return state;
  },
  getServerSnapshot() {
    return SERVER_SNAPSHOT;
  },

  /** Called once per mount; cheap no-op after the first run. */
  hydrate() {
    if (state.hydrated) return;
    const stored = readStored();
    state = {
      ...EMPTY_STATE,
      ...stored,
      avatar: stored?.avatar
        ? { ...stored.avatar, cap: normalizeCap(stored.avatar.cap) }
        : DEFAULT_AVATAR,
      acceptedQuests: stored?.acceptedQuests ?? [],
      submittedQuests: stored?.submittedQuests ?? [],
      completedQuests: stored?.completedQuests ?? [],
      foundTreasures: stored?.foundTreasures ?? [],
      treasureFlairs: stored?.treasureFlairs ?? [],
      xpLog: stored?.xpLog ?? [],
      hydrated: true,
    };
    for (const listener of listeners) listener();
  },

  completeOnboarding(profile: Omit<PlayerProfile, "joinedAt">, avatar: AvatarConfig) {
    const isNew = !state.profile;
    const log = [...state.xpLog];
    let xp = state.xp;

    if (isNew) {
      xp += XP_RULES.onboardingComplete;
      log.unshift({
        id: `xp-onboarding-${Date.now()}`,
        label: "Completed onboarding",
        amount: XP_RULES.onboardingComplete,
        at: Date.now(),
      });
      xp += XP_RULES.avatarCreated;
      log.unshift({
        id: `xp-avatar-${Date.now()}`,
        label: "Created your Alig avatar",
        amount: XP_RULES.avatarCreated,
        at: Date.now(),
      });
    }

    commit({
      profile: { ...profile, joinedAt: state.profile?.joinedAt ?? Date.now() },
      avatar,
      xp,
      xpLog: log.slice(0, 40),
    });
  },

  updateProfile(patch: Partial<PlayerProfile>) {
    if (!state.profile) return;
    commit({ profile: { ...state.profile, ...patch } });
  },

  setAvatar(avatar: AvatarConfig) {
    commit({ avatar });
  },

  awardXp(amount: number, label: string) {
    commit({
      xp: state.xp + amount,
      xpLog: [
        { id: `xp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, label, amount, at: Date.now() },
        ...state.xpLog,
      ].slice(0, 40),
    });
  },

  acceptQuest(questId: string) {
    if (state.acceptedQuests.includes(questId)) return;
    commit({ acceptedQuests: [...state.acceptedQuests, questId] });
  },

  /** Review-gated bounty: leaves the XP ledger untouched until approval. */
  submitQuest(questId: string) {
    if (
      state.submittedQuests.includes(questId) ||
      state.completedQuests.includes(questId)
    ) {
      return;
    }
    commit({
      submittedQuests: [...state.submittedQuests, questId],
      acceptedQuests: state.acceptedQuests.filter((id) => id !== questId),
    });
  },

  completeQuest(questId: string, xp: number, label: string) {
    if (state.completedQuests.includes(questId)) return;
    commit({
      completedQuests: [...state.completedQuests, questId],
      acceptedQuests: state.acceptedQuests.filter((id) => id !== questId),
      submittedQuests: state.submittedQuests.filter((id) => id !== questId),
      xp: state.xp + xp,
      xpLog: [
        { id: `xp-${questId}-${Date.now()}`, label, amount: xp, at: Date.now() },
        ...state.xpLog,
      ].slice(0, 40),
    });
  },

  /**
   * Report a secret treasure found on the map. Idempotent: the first report
   * mints the XP and flair, later reports are ignored. Phase 2 will post this
   * to the alumni API for a human-reviewed discovery ledger.
   */
  reportTreasure(nodeId: string, xp: number, flair: string) {
    if (state.foundTreasures.includes(nodeId)) return false;
    commit({
      foundTreasures: [...state.foundTreasures, nodeId],
      treasureFlairs: state.treasureFlairs.includes(flair)
        ? state.treasureFlairs
        : [...state.treasureFlairs, flair],
      xp: state.xp + xp,
      xpLog: [
        {
          id: `xp-${nodeId}-${Date.now()}`,
          label: `Found: ${flair || "a campus treasure"}`,
          amount: xp,
          at: Date.now(),
        },
        ...state.xpLog,
      ].slice(0, 40),
    });
    return true;
  },

  reset() {
    commit({ ...EMPTY_STATE, hydrated: true });
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  },
};

export const DEMO_PROFILE: PlayerProfile = {
  id: "demo-alig",
  name: "Ayesha Khan",
  role: "alumni",
  hallId: "abdullah-hall",
  departmentId: "computer-engineering",
  batchYear: 2019,
  city: "Bengaluru",
  country: "India",
  headline: "Product engineer · mentoring the next batch",
  verified: true,
  joinedAt: 0,
};
