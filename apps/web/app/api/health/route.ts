import { NextResponse } from "next/server";
import { isDatabaseReachable } from "@amu/db";
import { emailConfigured } from "@/lib/email";
import { isIdentityConfigured } from "@/lib/identity";
import { storageConfigured } from "@/lib/storage";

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
    identity: isIdentityConfigured(),
    email: emailConfigured(),
    storage: storageConfigured(),
    realtime: Boolean(process.env.NEXT_PUBLIC_REALTIME_URL),
    livekit: Boolean(
      process.env.LIVEKIT_API_KEY &&
        process.env.LIVEKIT_API_SECRET &&
        process.env.NEXT_PUBLIC_LIVEKIT_URL,
    ),
  };

  // Identity is the only hard requirement in production: without it nobody can
  // be verified. Email and storage degrade to "not configured".
  const required = checks.identity || process.env.NODE_ENV !== "production";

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
