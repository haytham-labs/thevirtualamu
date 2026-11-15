# Security policy

## Reporting a vulnerability

Do **not** open a public issue. Use GitHub's private reporting:

**Security → Advisories → Report a vulnerability**

Include a reproduction, the affected route or file, and the impact you believe
it has. You will get a response within seven days.

## What matters most here

This project holds community data, so these are the cases we treat as critical:

- Authentication bypass, session forgery, or privilege escalation in the
  verification queue.
- Disclosure of matrimonial profile data, contact details, or anything that
  deanonymises a member. Matrimonials must never expose photos or direct contact
  information — introductions route through the Alumni Office.
- Injection or path traversal in the API routes (`/api/verify`,
  `/api/livekit/token`, `/api/health`).
- Secret leakage in the client bundle or in a build artefact.
- LiveKit token minting for a room the caller is not a member of.
- Abuse of the anonymous chat path: spam, doxxing, or scraping of presence data.

## Out of scope

- Missing rate limits on the local demo mode.
- Fake data seeded into the directory fixtures.
- Self-XSS requiring the victim to paste code into their own console.
- Reports produced only by automated scanners without a demonstrated impact.

## Handling secrets

- `.env` files are gitignored. Only `.env.example` is committed, with empty
  values.
- Secrets are configured in the hosting platform (Cloudflare Workers, Fly.io),
  never in the repository and never in a workflow file.
- `GET /api/health` reports integration availability only. It never echoes a
  secret, a token or a connection string.
- If a secret is committed by accident: rotate it first, then purge history.
  Assume any pushed secret is already compromised.

## Supported versions

The project is pre-1.0. Only `main` receives security fixes.
