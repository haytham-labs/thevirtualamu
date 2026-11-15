import { Resend } from "resend";

/**
 * Transactional email through Resend.
 *
 * Every send is best-effort: a mail outage must never fail a verification
 * request or a signup. When `RESEND_API_KEY` is absent the functions return
 * false and the app keeps working — the demo stays stand-alone.
 */

const FROM =
  process.env.RESEND_FROM ?? "The Virtual AMU <campus@virtual-amu.example>";

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

let client: Resend | null = null;

function resend(): Resend {
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

interface SendInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

async function send({ to, subject, html, text }: SendInput): Promise<boolean> {
  if (!emailConfigured() || !to.includes("@")) return false;
  try {
    const result = await resend().emails.send({ from: FROM, to, subject, html, text });
    if (result.error) {
      console.warn("[email] Resend rejected the message:", result.error.message);
      return false;
    }
    return true;
  } catch (error) {
    console.warn("[email] send failed:", error);
    return false;
  }
}

function wrap(heading: string, body: string): string {
  return `<!doctype html>
<html><body style="margin:0;background:#f7f3ec;font-family:Georgia,serif;color:#2c1f1a">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <p style="font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#8a6d5f;margin:0 0 20px">
      The Virtual AMU
    </p>
    <h1 style="font-size:22px;margin:0 0 16px;font-weight:normal">${heading}</h1>
    <div style="font-family:system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.6;color:#3d2c24">
      ${body}
    </div>
    <p style="margin-top:28px;font-size:12px;color:#8a6d5f;font-family:system-ui,sans-serif">
      A community project for Aligarh Muslim University. Not an official university product.
    </p>
  </div>
</body></html>`;
}

/** Acknowledgement that a verification request reached the Alumni Office queue. */
export async function sendVerificationReceived(input: {
  to: string;
  name?: string | null;
  identifier: string;
  requestId: string;
}): Promise<boolean> {
  const name = input.name?.split(" ")[0] ?? "Alig";
  const heading = `We have your verification request, ${name}`;
  const body = `
    <p>Your AMU ID <strong>${escapeHtml(input.identifier)}</strong> is in the review
    queue. The Alumni Office checks these by hand, usually within two working days.</p>
    <p style="font-size:13px;color:#6b5a50">Reference: <code>${escapeHtml(input.requestId)}</code></p>
    <p>You can keep exploring the campus while you wait — nothing is locked.</p>`;
  return send({
    to: input.to,
    subject: "Your AMU verification request is in the queue",
    html: wrap(heading, body),
    text: `${heading}\n\nYour AMU ID ${input.identifier} is in the review queue. Reference: ${input.requestId}.\n\nThe Virtual AMU`,
  });
}

/** Sent when the Alumni Office approves or rejects a request. */
export async function sendVerificationDecision(input: {
  to: string;
  approved: boolean;
  name?: string | null;
}): Promise<boolean> {
  const name = input.name?.split(" ")[0] ?? "Alig";
  const heading = input.approved
    ? `You are verified, ${name}`
    : `About your verification, ${name}`;
  const body = input.approved
    ? `<p>Your AMU affiliation is confirmed. Your profile now carries the verified
       badge, and the directory will show your hall and batch.</p>
       <p>Welcome back to the campus.</p>`
    : `<p>We could not confirm the details you sent, so the request was closed.
       This is usually a typo in the enrolment number or a batch mismatch.</p>
       <p>Reply to this email with a clear photo of your AMU ID card and we will
       look again.</p>`;
  return send({
    to: input.to,
    subject: input.approved ? "Your AMU affiliation is verified" : "Your verification request was closed",
    html: wrap(heading, body),
    text: `${heading}\n\n${input.approved ? "Your AMU affiliation is confirmed." : "We could not confirm the details you sent."}\n\nThe Virtual AMU`,
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
