export const PORT = Number(process.env.PORT ?? 4001);

export const CORS_ORIGINS = (process.env.CORS_ORIGIN ?? "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/** Tiles. Two avatars within this distance get a proximity prompt. */
export const PROXIMITY_RADIUS = Number(process.env.PROXIMITY_RADIUS ?? 2.5);

export const PROXIMITY_TICK_MS = 1000;
export const COUNTS_TICK_MS = 3000;

/** Chat abuse guard: N messages per window per socket. */
export const CHAT_RATE = { max: 6, windowMs: 10_000 };

export const DEFAULT_ZONE = "strachey-hall";
