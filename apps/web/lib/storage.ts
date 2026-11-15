import { AwsClient } from "aws4fetch";

/**
 * Cloudflare R2 over the S3 API.
 *
 * Uploads never pass through the app: the browser PUTs straight to R2 with a
 * short-lived presigned URL, so a 5 MB photo costs no Worker CPU and no egress.
 * `aws4fetch` is used instead of the AWS SDK because it is a few kilobytes and
 * runs on Workers without Node built-ins.
 */

const ALLOWED_CONTENT_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const UPLOAD_URL_TTL_SECONDS = 600;

export function allowedContentType(contentType: string): boolean {
  return contentType in ALLOWED_CONTENT_TYPES;
}

export function extensionFor(contentType: string): string {
  return ALLOWED_CONTENT_TYPES[contentType] ?? "bin";
}

export function storageConfigured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET,
  );
}

function bucketUrl(key: string): string {
  const account = process.env.R2_ACCOUNT_ID;
  const bucket = process.env.R2_BUCKET;
  if (!account || !bucket) throw new Error("R2 is not configured.");
  return `https://${account}.r2.cloudflarestorage.com/${bucket}/${key}`;
}

/** Public URL for a stored object, or null when no custom host is configured. */
export function publicUrl(key: string): string | null {
  const host = process.env.R2_PUBLIC_HOST;
  if (!host) return null;
  return `${host.replace(/\/$/, "")}/${key}`;
}

/**
 * Presigned PUT URL. The caller must send the identical `Content-Type`, because
 * it is part of the signature.
 */
export async function presignUpload(input: {
  key: string;
  contentType: string;
  expiresIn?: number;
}): Promise<string> {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accessKeyId || !secretAccessKey) throw new Error("R2 credentials are missing.");

  const client = new AwsClient({
    accessKeyId,
    secretAccessKey,
    service: "s3",
    region: "auto",
  });

  const url = new URL(bucketUrl(input.key));
  url.searchParams.set("X-Amz-Expires", String(input.expiresIn ?? UPLOAD_URL_TTL_SECONDS));

  const signed = await client.sign(url.toString(), {
    method: "PUT",
    headers: { "content-type": input.contentType },
    aws: { signQuery: true },
  });

  return signed.url;
}

/** Builds a collision-free, non-guessable object key. */
export function buildKey(input: {
  scope: string;
  userId: string;
  filename: string;
  contentType: string;
}): string {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const slug = input.filename
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "upload";
  const id = globalThis.crypto.randomUUID();
  return `${input.scope}/${input.userId}/${year}-${month}/${id}-${slug}.${extensionFor(input.contentType)}`;
}
