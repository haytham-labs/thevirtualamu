/**
 * Tiny localStorage helpers for the demo boards.
 *
 * Phase 1 has no accounts or database, so anything a visitor posts lives in
 * their own browser. The signatures stay the same when a real API arrives.
 */

export function readStoredArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function writeStoredArray<T>(key: string, items: T[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Storage can be blocked or full; the session still works in memory.
  }
}

export function readStoredSet(key: string): Set<string> {
  return new Set(readStoredArray<string>(key));
}

export function writeStoredSet(key: string, items: Set<string>): void {
  writeStoredArray(key, Array.from(items));
}
