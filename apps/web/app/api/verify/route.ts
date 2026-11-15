import { NextResponse } from "next/server";
import { z } from "zod";
import { DEPARTMENTS_BY_ID, HALLS_BY_ID } from "@amu/config";
import { getDb, isDatabaseReachable, queueVerification } from "@amu/db";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const payloadSchema = z.object({
  kind: z.enum(["ENROLLMENT", "FACULTY_ID", "STAFF_ID", "NRSC"]).default("ENROLLMENT"),
  identifier: z
    .string()
    .trim()
    .min(3, "Enter your AMU ID, enrolment number or faculty ID.")
    .max(120),
  hallId: z.string().trim().optional(),
  departmentId: z.string().trim().optional(),
  batchYear: z.coerce.number().int().min(1950).max(2040).optional(),
  documentUrl: z.string().url().optional(),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Expected a JSON body." }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Check the verification details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const payload = parsed.data;

  if (payload.hallId && !HALLS_BY_ID[payload.hallId]) {
    return NextResponse.json({ error: "Unknown hall." }, { status: 400 });
  }
  if (payload.departmentId && !DEPARTMENTS_BY_ID[payload.departmentId]) {
    return NextResponse.json({ error: "Unknown department." }, { status: 400 });
  }

  const databaseReady = await isDatabaseReachable();

  if (!databaseReady) {
    if (process.env.NODE_ENV === "production") {
      if (process.env.AUTH_DEMO_MODE !== "true") {
        return NextResponse.json(
          { error: "Verification queue is unavailable. Try again shortly." },
          { status: 503 },
        );
      }
    }
    // Local preview: accept the request so the onboarding flow stays walkable.
    return NextResponse.json(
      {
        ok: true,
        queued: false,
        demo: true,
        message:
          "Demo mode — request validated but not persisted. Connect Postgres and run `pnpm db:push` to open the review queue.",
      },
      { status: 202 },
    );
  }

  let session;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  const email = session?.user?.email;
  if (!session?.user || !email) {
    return NextResponse.json(
      { error: "Sign in before submitting an AMU verification request." },
      { status: 401 },
    );
  }

  try {
    const db = await getDb();

    const user = await db.user.upsert({
      where: { email },
      update: { name: session.user.name ?? undefined },
      create: {
        email,
        name: session.user.name ?? null,
        image: session.user.image ?? null,
      },
      select: { id: true },
    });

    const queued = await queueVerification({
      userId: user.id,
      kind: payload.kind,
      identifier: payload.identifier,
      hallId: payload.hallId,
      departmentId: payload.departmentId,
      batchYear: payload.batchYear,
      documentUrl: payload.documentUrl,
    });

    return NextResponse.json(
      {
        ok: true,
        queued: true,
        requestId: queued.id,
        status: queued.status,
        message:
          "Request queued. The Alumni Office verifies AMU IDs within two working days.",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[api/verify] failed to queue verification", error);
    return NextResponse.json(
      { error: "Could not queue the verification request. Try again." },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ready: await isDatabaseReachable(),
    kinds: ["ENROLLMENT", "FACULTY_ID", "STAFF_ID", "NRSC"],
  });
}
