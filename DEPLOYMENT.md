# Launch runbook

Target: **500–2,000 monthly users**, roughly 20–60 concurrent on a good evening.

| Piece | Service | Free tier covers it? |
| --- | --- | --- |
| Web | Cloudflare Workers (OpenNext) | Yes — 100k requests/day, 3 MiB bundle |
| Database | Neon Postgres | Yes — 1 GB, 100 CU-hours |
| Identity | Clerk | Yes — 50,000 monthly retained users (MRU) |
| Email | Resend | Yes — 3,000/month, 100/day |
| Storage | Cloudflare R2 | Yes — 10 GB, zero egress |
| Realtime | Fly.io | No — ~$3–5/month for one warm machine |
| Redis (optional) | Upstash | Yes — 10k commands/day |

**Total: $0–5/month.** The only line item with no free tier that fits is the
realtime service, because Socket.io needs a long-lived process and Cloudflare
Workers cannot host one.

Two hosting shapes are covered: the managed stack above, and a single VPS
running everything in Docker. Both run the same code.

> **Deploying for the first time?** Follow the ordered procedure in
> [`docs/DEPLOY-LIVE.md`](docs/DEPLOY-LIVE.md) — preflight, accounts, secrets,
> migrations, the Worker, Fly, smoke tests, launch day and rollback. This file
> is the runbook; that file is the sequence. Note that `docs/` is currently
> gitignored, so that link only resolves in a local checkout.

---

## What has to be true before anyone sees the link

| # | Requirement | Why |
| --- | --- | --- |
| 1 | `CLERK_SECRET_KEY` + `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` set | Without them the app runs in demo mode and nobody can verify |
| 2 | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` present **at build time** | It is inlined into the browser bundle; setting it only at runtime does nothing |
| 3 | `prisma migrate deploy` has run against Neon | Otherwise `/api/verify` fails on first use |
| 4 | `CORS_ORIGIN` on the realtime service equals the web origin exactly | A trailing slash silently breaks chat |
| 5 | `NEXT_PUBLIC_REALTIME_URL` points at the realtime service | Without it the app shows demo presence |
| 6 | R2 bucket CORS allows `PUT` from your origin | Otherwise the browser blocks the upload |
| 7 | `RESEND_FROM` uses a domain verified in Resend | Resend rejects unverified senders; email is then skipped silently |

Everything else is optional. The map, directory, quests, events, leaderboards and
treasure hunt are static and work with zero backends.

---

## Path A — managed stack

### 0. Prerequisites

- Repository pushed to GitHub.
- A Cloudflare account with your domain's DNS on Cloudflare (needed for the
  Worker's custom domain and for R2).
- Accounts: [Neon](https://neon.tech), [Clerk](https://dashboard.clerk.com),
  [Resend](https://resend.com), [Fly.io](https://fly.io).
- Node 22 and pnpm locally: `corepack enable`.

### 1. Database — Neon

1. Create a project in the region nearest your users. For AMU/India use
   **AWS ap-south-1 (Mumbai)**.
2. Copy two strings from **Connect**:
   - **pooled** (host contains `-pooler`) → runtime `DATABASE_URL`
   - **direct** → migrations only

Neon's serverless driver talks HTTP/WebSocket, which is what makes Prisma work
inside a Worker at all. Do not skip the `-pooler` host: Workers open many short
connections and will exhaust Postgres' limit without it.

### 2. Identity — Clerk

1. Create an application. Note the **Publishable key** (`pk_test_…` /
   `pk_live_…`) and **Secret key** (`sk_…`).
2. **User & Authentication → Email, Phone, Username**: enable Email address.
3. **SSO connections**: enable Google and/or LinkedIn if you want them. Clerk
   holds the OAuth client secrets, so you no longer manage them here.
4. **Domains**: add your production domain. Also add `localhost:3000` for local
   development (Clerk's dev instance usually includes it).
5. Leave session lifetime at the default. The app reads `sessionClaims` for the
   email and falls back to the Backend API when a claim is missing.

Why Clerk rather than rolling our own: verification emails, session revocation,
device management and bot protection are the parts people underestimate, and
they are exactly the parts a matrimonial-adjacent community cannot get wrong.

### 3. Email — Resend

1. **Domains → Add domain**, add the DNS records Resend shows (SPF + DKIM), wait
   for verification.
2. **API Keys → Create**, sending permission only.
3. Use a sender on that domain, e.g.
   `The Virtual AMU <campus@virtual-amu.org>`.

The free tier is 3,000/month **and 100/day**. Verification acknowledgements are
one email per request, so this is comfortable — but do not add a newsletter to
the same key.

Every send is best-effort. A Resend outage logs a warning and the verification
request is still queued.

### 4. Storage — R2

1. **R2 → Create bucket**, e.g. `amu-memory-wall`.
2. **Manage R2 API Tokens → Create token**, permission *Object Read & Write*,
   scoped to that bucket. Save the Access Key ID and Secret Access Key.
3. Browser uploads are presigned `PUT`s, so the bucket needs a CORS rule:

```json
[
  {
    "AllowedOrigins": ["https://your-domain", "http://localhost:3000"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type"],
    "MaxAgeSeconds": 3600
  }
]
```

4. Optional: attach a custom domain to the bucket and set `R2_PUBLIC_HOST` to it.
   Only the `memories` scope returns a public URL; verification documents are
   private by design and never get one.

### 5. Deploy the web app — Cloudflare Workers

Next.js on Cloudflare runs on **Workers through OpenNext**, not Pages Functions.
Pages' `next-on-pages` is in maintenance and forces every dynamic route onto the
edge runtime, which Prisma and Clerk do not want. `wrangler.jsonc` and
`open-next.config.ts` are already in `apps/web`.

Measured bundle: **2.08 MiB gzipped**, under the 3 MiB free-plan limit. If it
crosses 3 MiB later, Workers Paid is $5/month for 10 MiB.

```bash
cd apps/web

# 1. Build-time public variables. These are inlined by `next build`.
#    Use .env.production.local — it is gitignored.
cat > .env.production.local <<'EOF'
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxx
NEXT_PUBLIC_REALTIME_URL=https://virtual-amu-realtime.fly.dev
EOF

# 2. Runtime secrets.
pnpm exec wrangler login
pnpm exec wrangler secret put CLERK_SECRET_KEY
pnpm exec wrangler secret put DATABASE_URL          # Neon pooled
pnpm exec wrangler secret put RESEND_API_KEY
pnpm exec wrangler secret put RESEND_FROM
pnpm exec wrangler secret put R2_ACCOUNT_ID
pnpm exec wrangler secret put R2_ACCESS_KEY_ID
pnpm exec wrangler secret put R2_SECRET_ACCESS_KEY
pnpm exec wrangler secret put R2_BUCKET
pnpm exec wrangler secret put R2_PUBLIC_HOST

# 3. Build and ship.
pnpm deploy
```

`pnpm deploy` runs `opennextjs-cloudflare build && deploy`. The result is a Worker
named `virtual-amu` serving `virtual-amu.<subdomain>.workers.dev`.

**Custom domain:** Workers & Pages → `virtual-amu` → Settings → Domains & Routes
→ Add custom domain. Because DNS is already on Cloudflare, TLS is automatic.

> `wrangler.jsonc` sets `NEXT_PUBLIC_REALTIME_URL` as a runtime `var` too. That is
> belt-and-braces only: the value the browser actually uses is the one baked in at
> build time.

**Optional CI deploy:** connect the repository in Workers & Pages, set the root
directory to `apps/web`, the build command to `pnpm install && pnpm deploy`, and
add the same variables as build-time environment variables. Manual `wrangler
deploy` is easier to reason about for the first launch.

### 6. Realtime — Fly.io

Workers cannot hold a Socket.io server: connections are long-lived and stateful.
Keep this one service on Fly.

```bash
fly auth login
fly launch --no-deploy --copy-config --name virtual-amu-realtime --region bom
fly secrets set CORS_ORIGIN="https://your-domain"
fly deploy
curl https://virtual-amu-realtime.fly.dev/health
```

`fly.toml` keeps `min_machines_running = 1`. Presence lives in memory: a suspended
machine drops every socket in it and the chat dock visibly empties.

Add a second machine only past ~1,500 concurrent sockets, and set `REDIS_URL`
first or the two machines will not share rooms.

### 7. Migrate and seed

Run once from your machine against the **direct** connection string:

```bash
export DATABASE_URL="postgresql://...direct.../neondb?sslmode=require"

pnpm --filter @amu/db exec prisma migrate deploy   # 19 tables
pnpm --filter @amu/db seed
```

`migrate deploy` is idempotent — run it again after any pull that adds a
migration. Never run `db push` against production: it can drop columns.

### 8. Verify

```bash
curl -s https://your-domain/api/health | jq
# "status": "ok",
# "checks": { "database": true, "identity": true, "email": true,
#             "storage": true, "realtime": true }
```

In a browser:

1. `/campus` renders the isometric map at 390 px wide.
2. `/sign-up` creates an account; the header shows the Clerk avatar.
3. Signed out, `POST /api/verify` returns **401**. Signed in, it returns **201**
   and an email arrives.
4. `/api/uploads/presign` returns a presigned URL; uploading to it succeeds
   (a CORS failure here means the bucket rule is wrong).
5. Two browsers in the same zone show the same occupancy count. If not,
   `CORS_ORIGIN` is wrong.

### 9. First hour

- Watch Workers logs: dashboards → Workers → `virtual-amu` → Logs.
- Watch Fly logs: `fly logs`.
- Point an uptime monitor at `/api/health` and at the Fly `/health`.
  Better Stack and UptimeRobot are free.
- Confirm Resend shows delivered, not bounced — a wrong `RESEND_FROM` domain is
  the usual first-day failure.

---

## Path B — one VPS

When you want a single bill, or managed vendors stop fitting. 1 vCPU / 2 GB is
enough at this traffic level; Hetzner CX22 (~€4.5/mo) is the usual pick.

```bash
git clone https://github.com/haytham-labs/thevirtualamu.git && cd thevirtualamu
cp .env.production.example .env      # fill in DOMAIN, DATABASE_URL, CLERK_*, RESEND_*, R2_*
docker compose -f docker-compose.prod.yml up -d --build

docker compose -f docker-compose.prod.yml exec web \
  pnpm --filter @amu/db exec prisma migrate deploy
docker compose -f docker-compose.prod.yml exec web \
  pnpm --filter @amu/db seed
```

Caddy obtains TLS automatically and proxies `/socket.io/*` to the realtime
container on the **same origin**, so there is no CORS surface at all.

On this path you can delete the `postgres` and `redis` services from
`docker-compose.prod.yml` and point `DATABASE_URL`/`REDIS_URL` at Neon and Upstash.

**Backups are your job here.** A nightly `pg_dump` is not optional:

```bash
# /etc/cron.daily/amu-backup
docker compose -f /home/amu/thevirtualamu/docker-compose.prod.yml exec -T postgres \
  pg_dump -U amu amu_aligs | gzip > /var/backups/amu-$(date +%F).sql.gz
find /var/backups -name 'amu-*.sql.gz' -mtime +14 -delete
```

---

## Releases

| Change | What to do |
| --- | --- |
| Content (landmarks, quests, events, jobs) | Commit, push, `pnpm deploy` from `apps/web` |
| Realtime protocol (`packages/shared/src/socket.ts`) | Deploy realtime **first**, then web — old clients keep working |
| Schema change | Add a migration locally, push, `prisma migrate deploy` **before** the Worker takes traffic |
| `NEXT_PUBLIC_*` change | Rebuild and redeploy — it is inlined, a runtime change does nothing |
| Other env change | `wrangler secret put …` (Workers) or `fly secrets set …` (realtime) |
| Rollback | Workers → Deployments → roll back; Fly → `fly releases` then `fly deploy --image` |

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `/api/health` → 503, `identity: false` | Clerk keys missing on the Worker | `wrangler secret put CLERK_SECRET_KEY` |
| Header has no sign-in button | Publishable key missing at **build** time | Add to `.env.production.local`, redeploy |
| Clerk: "publishable key invalid" | Test key in production or wrong app | Use the `pk_live_…` key from the production instance |
| Chat sends but nobody receives | `CORS_ORIGIN` ≠ web origin | `fly secrets set CORS_ORIGIN=...` |
| App shows demo presence | `NEXT_PUBLIC_REALTIME_URL` empty at build time | Set it, redeploy |
| `/api/verify` → 503 | Neon unreachable or migrations not applied | `prisma migrate deploy`, check pooled host |
| `/api/verify` → 500 on Prisma | `DATABASE_URL` uses the direct host | Switch to the `-pooler` string |
| Emails never arrive | `RESEND_FROM` domain not verified | Verify the domain, check Resend logs |
| Upload → CORS error in console | Bucket CORS rule missing `PUT` | Apply the rule in step 4 |
| Upload → 400 SignatureDoesNotMatch | Client sent a different `Content-Type` | Send exactly the `headers.content-type` returned by the presign route |
| Worker deploy: "exceeded size limit" | Bundle passed 3 MiB gzipped | Workers Paid ($5/mo) raises it to 10 MiB |
| Fly machine asleep, sockets drop | `min_machines_running = 0` | It is `1` in `fly.toml`; run `fly deploy` |
| Prisma type errors after upgrade | `@prisma/client` and `@prisma/adapter-neon` majors drifted | Pin both to the same major |

---

## Deliberately not enabled at launch

- **Rate limiting.** `/api/verify` requires a session, but a signed-in account can
  still resubmit. Add Upstash Ratelimit before promoting verification publicly.
- **Moderation queue UI.** Requests land in the database; review them with
  `pnpm db:studio` until an admin surface exists.
- **Outcome emails are not automated.** `sendVerificationDecision()` exists in
  `apps/web/lib/email.ts` but nothing calls it yet — approving is still manual.
- **Photo uploads aren't wired into a UI.** The presign route works; the memory
  wall does not use it yet.
- **Matrimonials at scale.** Curated demo, no photos, no direct contact. Keep it
  that way until there is a reviewed introduction flow.
- **LiveKit.** `/api/livekit/token` returns 501 until keys are configured.

Shipping with these absent is fine. Shipping while pretending they exist is not.
