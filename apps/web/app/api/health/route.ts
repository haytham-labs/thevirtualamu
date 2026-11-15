import { NextResponse } from "next/server";
import { isDatabaseReachable } from "@amu/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Liveness + configuration probe for uptime monitors and deploy checks.
 * Never returns secrets — only which integrations are wired up.
 */
export async function GET() {
  const started = Date.now();
  const database = await isDatabaseReachable();
  const checks = {
    database,
    auth: Boolean(process.env.AUTH_SECRET),
    oauth: Boolean(
      (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) ||
        (process.env.AUTH_LINKEDIN_ID && process.env.AUTH_LINKEDIN_SECRET),
    ),
    realtime: Boolean(process.env.NEXT_PUBLIC_REALTIME_URL),
    livekit: Boolean(
      process.env.LIVEKIT_API_KEY &&
        process.env.LIVEKIT_API_SECRET &&
        process.env.NEXT_PUBLIC_LIVEKIT_URL,
    ),
    media: Boolean(process.env.R2_BUCKET && process.env.R2_PUBLIC_HOST),
  };

  const required = checks.auth || process.env.NODE_ENV !== "production";

  return NextResponse.json(
    {
      status: required ? "ok" : "degraded",
      service: "virtual-amu-web",
      uptimeSeconds: Math.round(process.uptime()),
      checkedInMs: Date.now() - started,
      checks,
      timestamp: new Date().toISOString(),
    },
    { status: required ? 200 : 503 },
  );
}
