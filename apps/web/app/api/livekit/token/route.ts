import { NextResponse } from "next/server";
import { z } from "zod";
import { AccessToken } from "livekit-server-sdk";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const bodySchema = z.object({
  room: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9_-]+$/, "Room names may only contain letters, numbers, - and _."),
  name: z.string().trim().max(80).optional(),
});

function livekitConfigured(): boolean {
  return Boolean(
    process.env.LIVEKIT_API_KEY &&
      process.env.LIVEKIT_API_SECRET &&
      process.env.NEXT_PUBLIC_LIVEKIT_URL,
  );
}

export async function GET() {
  return NextResponse.json({
    configured: livekitConfigured(),
    url: process.env.NEXT_PUBLIC_LIVEKIT_URL ?? null,
  });
}

export async function POST(request: Request) {
  if (!livekitConfigured()) {
    return NextResponse.json(
      {
        error: "LiveKit is not configured.",
        hint: "Set LIVEKIT_API_KEY, LIVEKIT_API_SECRET and NEXT_PUBLIC_LIVEKIT_URL to enable spatial audio and video tables.",
      },
      { status: 501 },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid room request.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  let session;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  const identity =
    session?.user?.email ?? `guest-${globalThis.crypto.randomUUID().slice(0, 8)}`;
  const displayName =
    parsed.data.name ?? session?.user?.name ?? "Alig guest";

  try {
    const token = new AccessToken(
      process.env.LIVEKIT_API_KEY as string,
      process.env.LIVEKIT_API_SECRET as string,
      { identity, name: displayName, ttl: 60 * 60 * 2 },
    );
    token.addGrant({
      room: parsed.data.room,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
    });

    return NextResponse.json({
      token: await token.toJwt(),
      url: process.env.NEXT_PUBLIC_LIVEKIT_URL,
      room: parsed.data.room,
      identity,
      name: displayName,
    });
  } catch (error) {
    console.error("[api/livekit/token] could not mint token", error);
    return NextResponse.json(
      { error: "Could not create a room token." },
      { status: 500 },
    );
  }
}
