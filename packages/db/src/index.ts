import type { PrismaClient, VerificationKind } from "@prisma/client";

/**
 * Prisma runs through a driver adapter, not the native query engine.
 *
 * Cloudflare Workers cannot load a native `.node` binary, so the Neon serverless
 * driver over HTTP/WebSocket replaces Prisma's engine. `@prisma/adapter-neon`
 * must stay on the same major version as `@prisma/client`.
 *
 * Clients are expensive and dev mode re-evaluates modules on every hot reload,
 * so the instance is cached on `globalThis` outside production and built lazily
 * so a missing `generate` never breaks the build of unrelated pages.
 */

type PrismaGlobal = { amuPrisma?: PrismaClient };

const globalForPrisma = globalThis as unknown as PrismaGlobal;

let cached: PrismaClient | null = null;

function connectionString(): string | null {
  const url = process.env.DATABASE_URL;
  return url && url.length > 0 ? url : null;
}

export async function getDb(): Promise<PrismaClient> {
  if (cached) return cached;
  if (globalForPrisma.amuPrisma) {
    cached = globalForPrisma.amuPrisma;
    return cached;
  }

  const url = connectionString();
  if (!url) throw new Error("DATABASE_URL is not configured.");

  const [{ PrismaClient }, { PrismaNeon }] = await Promise.all([
    import("@prisma/client"),
    import("@prisma/adapter-neon"),
  ]);

  const client = new PrismaClient({
    adapter: new PrismaNeon({ connectionString: url }),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

  cached = client;
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.amuPrisma = client;
  }
  return client;
}

/** Cheap readiness probe used by /api/health and the verify route. */
export async function isDatabaseReachable(): Promise<boolean> {
  if (!connectionString()) return false;
  try {
    const db = await getDb();
    await db.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

export type { PrismaClient };

/** String form of the Prisma enum — keeps API validation decoupled from codegen. */
export type VerificationKindInput = "ENROLLMENT" | "FACULTY_ID" | "STAFF_ID" | "NRSC";

export interface QueueVerificationInput {
  userId: string;
  kind: VerificationKindInput;
  identifier: string;
  hallId?: string | null;
  departmentId?: string | null;
  batchYear?: number | null;
  documentUrl?: string | null;
}

/**
 * Writes a PENDING verification request. The API route validates the payload
 * (and hall/department ids) before calling this; the cast only bridges the
 * generated Prisma enum at the database boundary.
 */
export async function queueVerification(input: QueueVerificationInput) {
  const db = await getDb();
  const request = await db.verificationRequest.create({
    data: {
      userId: input.userId,
      kind: input.kind as VerificationKind,
      identifier: input.identifier,
      hallId: input.hallId ?? null,
      departmentId: input.departmentId ?? null,
      batchYear: input.batchYear ?? null,
      documentUrl: input.documentUrl ?? null,
    },
    select: { id: true, status: true, createdAt: true },
  });
  return request;
}
