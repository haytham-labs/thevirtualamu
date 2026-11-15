import { NextResponse } from "next/server";
import { z } from "zod";
import { getViewer } from "@/lib/identity";
import {
  MAX_UPLOAD_BYTES,
  UPLOAD_URL_TTL_SECONDS,
  allowedContentType,
  buildKey,
  presignUpload,
  publicUrl,
  storageConfigured,
} from "@/lib/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const bodySchema = z.object({
  /** Original filename, used only to build a readable key. */
  filename: z.string().trim().min(1).max(160),
  contentType: z.string().trim().min(3).max(80),
  /** Where the object belongs. Keeps verification documents out of public buckets. */
  scope: z.enum(["verifications", "memories"]).default("verifications"),
});

export async function GET() {
  return NextResponse.json({
    configured: storageConfigured(),
    maxBytes: MAX_UPLOAD_BYTES,
    expiresIn: UPLOAD_URL_TTL_SECONDS,
    accepts: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
  });
}

export async function POST(request: Request) {
  if (!storageConfigured()) {
    return NextResponse.json(
      {
        error: "Uploads are not configured.",
        hint: "Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET.",
      },
      { status: 501 },
    );
  }

  const viewer = await getViewer();
  if (!viewer) {
    return NextResponse.json(
      { error: "Sign in before uploading a document." },
      { status: 401 },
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
      { error: "Check the upload details.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { filename, contentType, scope } = parsed.data;

  if (!allowedContentType(contentType)) {
    return NextResponse.json(
      {
        error: "That file type is not accepted.",
        accepts: ["image/png", "image/jpeg", "image/webp", "application/pdf"],
      },
      { status: 415 },
    );
  }

  // Verification documents are private. Only memory-wall images get a public URL.
  const key = buildKey({
    scope,
    userId: viewer.id,
    filename,
    contentType,
  });

  try {
    const uploadUrl = await presignUpload({ key, contentType });
    return NextResponse.json({
      uploadUrl,
      key,
      publicUrl: scope === "memories" ? publicUrl(key) : null,
      expiresIn: UPLOAD_URL_TTL_SECONDS,
      maxBytes: MAX_UPLOAD_BYTES,
      method: "PUT",
      headers: { "content-type": contentType },
    });
  } catch (error) {
    console.error("[api/uploads/presign] failed", error);
    return NextResponse.json({ error: "Could not prepare the upload." }, { status: 500 });
  }
}
