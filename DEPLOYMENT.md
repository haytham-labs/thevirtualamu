# Launch runbook

Target: **500–2,000 monthly users**, roughly 20–60 concurrent on a good evening.
Cost at this size: **$0–10/month**. Everything below has a free tier that this
traffic level fits inside.

Two hosting shapes are covered:

- **Path A — managed (recommended first launch).** Vercel + Fly.io + Neon. No
  server to patch, free at this scale, fifteen minutes of setup.
- **Path B — one VPS.** `docker-compose.prod.yml` + Caddy. ~$6/month, one box,
  nothing to outgrow. Use it when you want a single bill or managed vendors stop
  fitting.

Both paths run the same code. Nothing in the repository changes between them.

---

## What has to be true before anyone sees the link

| # | Requirement | Why |
| --- | --- | --- |
| 1 | `AUTH_SECRET` set to 32+ random bytes | Sessions are unsigned without it; `/api/health` returns 503 |
| 2 | `AUTH_DEMO_MODE` **unset or `false`** | `true` lets anyone mint a session as any email |
| 3 | `NEXT_PUBLIC_AUTH_ENABLED=false` unless a provider is configured | Otherwise the sign-in buttons dead-end |
| 4 | `prisma migrate deploy` has run | Otherwise `/api/verify` throws on first use |
| 5 | `CORS_ORIGIN` on the realtime service equals the web origin exactly | A trailing slash silently breaks chat |
| 6 | `NEXT_PUBLIC_REALTIME_URL` points at the realtime service | Without it the app runs in demo presence |
| 7 | A health check is watching `/api/health` and `/health` | Catches the two failures above immediately |

Nothing else is required. The map, directory, quests, events, leaderboards and
treasure hunt are static and work with zero backends.

---

## Path A — managed hosting

### 0. Prerequisites

- The repository pushed to GitHub (see README).
- Accounts: [Vercel](https://vercel.com), [Fly.io](https://fly.io),
  [Neon](https://neon.tech). All free, all require a card for identity except Neon.
- A domain. Not required to start — you can launch on `*.vercel.app` — but
  `AUTH_URL` and `CORS_ORIGIN` must be updated when you add one, so add it first
  if you have it.

### 1. Database — Neon

1. Create a project in the region nearest your users. For AMU/India, use
   **AWS ap-south-1 (Mumbai)**.
2. From **Connect**, copy two strings:
   - the **pooled** connection string (host contains `-pooler`) → this is the
     app's `DATABASE_URL`.
   - the **direct** connection string → used only for migrations.
3. Nothing else to configure. Neon's free tier is 0.5 GB, which holds a few
   hundred thousand rows — years of this project's data.

> Why two strings: serverless functions open many short-lived connections and
> will exhaust Postgres' connection limit without pooling. Prisma's migration
> engine, in contrast, cannot run through PgBouncer in transaction mode.

### 2. Web — Vercel

1. **Add New → Project → Import** the repository.
2. **Root Directory:** `apps/web`.
3. Vercel detects pnpm workspaces and installs from the repository root. If the
   build fails with "module not found: @amu/config", open
   **Settings → Build & Development** and enable
   **Include source files outside of the Root Directory**.
4. **Environment Variables** (Production and Preview):

   | Key | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon **pooled** string |
   | `AUTH_SECRET` | `openssl rand -base64 32` |
   | `AUTH_URL` | `https://your-domain` (or the `*.vercel.app` URL) |
   | `AUTH_TRUST_HOST` | `true` |
   | `AUTH_DEMO_MODE` | `false` |
   | `NEXT_PUBLIC_AUTH_ENABLED` | `false` |
   | `NEXT_PUBLIC_REALTIME_URL` | `https://virtual-amu-realtime.fly.dev` (from step 3) |

   Do **not** add a `NEXT_PUBLIC_` variable you have not verified — those are
   inlined into the browser bundle at build time and require a redeploy.

5. Deploy. `apps/web/vercel.json` pins the build command to
   `prisma generate && next build`, so the Prisma client always matches the
   schema. It also pins the function region to `bom1` (Mumbai) — keep the Neon
   database in the same region or every query pays a round trip.
6. **Settings → Domains** → add your domain and follow the DNS instructions.

### 3. Realtime — Fly.io

The repository already contains `apps/realtime/Dockerfile` and `fly.toml`.

```bash
fly auth login
fly launch --no-deploy --copy-config --name virtual-amu-realtime --region bom
fly secrets set CORS_ORIGIN="https://your-domain"
fly deploy
fly status
curl https://virtual-amu-realtime.fly.dev/health   # {"ok":true,...}
```

`fly.toml` keeps `min_machines_running = 1`. Presence lives in memory: a
suspended machine drops every socket in it and the chat dock empties. One
`shared-cpu-1x` machine with 512 MB handles this traffic level comfortably.

Add a second machine only when you see more than ~1,500 concurrent sockets. At
that point set `REDIS_URL` (Upstash free tier) first, or the two machines will
not share rooms:

```bash
fly secrets set REDIS_URL="rediss://default:...@...upstash.io:6379"
fly scale count 2
```

### 4. Migrate and seed

Run once, from your machine, against the **direct** connection string:

```bash
cd amu-aligs
export DATABASE_URL="postgresql://...direct.../neondb?sslmode=require"

pnpm --filter @amu/db exec prisma migrate deploy   # creates 19 tables
pnpm --filter @amu/db seed                          # halls, departments, badges, events
```

`migrate deploy` is idempotent — run it again after every pull that adds a
migration. Never run `db push` against production: it can drop columns.

### 5. Verify

```bash
curl -s https://your-domain/api/health | jq
# "status": "ok", "checks": { "database": true, "auth": true, "realtime": true }
```

In a browser:

1. `/campus` renders the isometric map and the HUD at 390 px wide.
2. Walking into a building opens its room card.
3. **Two different browsers** (or one normal + one private window) both show the
   same zone occupancy count. If they do not, `CORS_ORIGIN` is wrong.
4. Send a chat message in one window; it appears in the other.
5. `/api/verify` POST while signed out returns **401**, not a write.

### 6. First hour after launch

- **Turn demo mode off** if you ever enabled it (`AUTH_DEMO_MODE=false`, then
  redeploy the web app).
- Add an uptime monitor on both health endpoints. Better Stack and UptimeRobot
  are free and will page you before a user does.
- Watch Fly logs during the first live session: `fly logs`.
- Confirm Neon's usage page is not climbing from a connection leak.

---

## Path B — one VPS

When you want a single bill, or managed vendors stop fitting.

**Sizing:** 2 vCPU / 4 GB is generous. 1 vCPU / 2 GB is enough at 500–2,000 MAU.
Hetzner CX22 (~€4.5/mo) is the usual pick; any KVM provider works.

```bash
# On the server, as a non-root user with Docker installed
git clone https://github.com/<owner>/amu-aligs.git
cd amu-aligs

cp .env.production.example .env
# Set DOMAIN, POSTGRES_PASSWORD, DATABASE_URL, AUTH_SECRET, AUTH_URL,
# CORS_ORIGIN, NEXT_PUBLIC_REALTIME_URL. Point DNS at the box first so Caddy
# can obtain a certificate.

docker compose -f docker-compose.prod.yml up -d --build

docker compose -f docker-compose.prod.yml exec web \
  pnpm --filter @amu/db exec prisma migrate deploy
docker compose -f docker-compose.prod.yml exec web \
  pnpm --filter @amu/db seed
```

Caddy obtains and renews TLS automatically. It proxies `/socket.io/*` to the
realtime container on the **same origin**, so there is no CORS surface at all.

**Backups are your job on this path.** A nightly `pg_dump` to another machine is
not optional:

```bash
# /etc/cron.daily/amu-backup
docker compose -f /home/amu/amu-aligs/docker-compose.prod.yml exec -T postgres \
  pg_dump -U amu amu_aligs | gzip > /var/backups/amu-$(date +%F).sql.gz
find /var/backups -name 'amu-*.sql.gz' -mtime +14 -delete
```

**Updating:**

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec web \
  pnpm --filter @amu/db exec prisma migrate deploy
```

---

## Releases

| Change | What to do |
| --- | --- |
| Content (landmarks, quests, events, jobs) | Commit, push. Path A: Vercel rebuilds. Path B: rebuild web. |
| Realtime protocol (`packages/shared/src/socket.ts`) | Deploy the realtime service **first**, then web. Old clients keep working because the server tolerates unknown events. |
| Schema change | Add a migration locally, push, then `prisma migrate deploy` **before** the new web build takes traffic. |
| Env change | Path A: edit in the dashboard, then **redeploy** — `NEXT_PUBLIC_*` is baked in at build time. Path B: edit `.env`, `up -d`. |
| Rollback | Path A: Vercel → Deployments → Promote a previous one. Path B: `git checkout <sha> && up -d --build`. |

---

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `/api/health` → 503, `auth: false` | `AUTH_SECRET` missing on the host | Set it and redeploy |
| Chat sends but nobody receives | `CORS_ORIGIN` ≠ web origin (trailing slash counts) | `fly secrets set CORS_ORIGIN=...` |
| App shows "demo presence" in production | `NEXT_PUBLIC_REALTIME_URL` empty at **build** time | Set it, redeploy the web app |
| `/api/verify` → 500 | Migrations not applied | `prisma migrate deploy` |
| `/api/verify` → 401 while signed in | `AUTH_URL` does not match the real origin | Correct `AUTH_URL`, redeploy |
| Vercel build: cannot find `@amu/config` | Root Directory not `apps/web`, or outside-root toggle off | Fix project settings |
| Prisma: "engine not found" on Vercel | `prisma generate` did not run | Confirm `apps/web/vercel.json` is the build command Vercel used |
| Fly machine asleep, sockets drop | `min_machines_running = 0` | It is `1` in `fly.toml`; run `fly deploy` |
| Neon: "too many connections" | Using the direct string in the app | Use the `-pooler` host |

---

## Deliberately not enabled at launch

Honest list of what this repository does **not** do yet, so nobody assumes it:

- **Rate limiting.** `/api/verify` requires a session, but a signed-in account
  can still submit repeatedly. Add Upstash Ratelimit (free tier) before promoting
  the verification flow publicly.
- **Moderation queue UI.** Verification requests are written to the database;
  review them with `pnpm db:studio` until an admin surface exists.
- **Email.** Nothing sends mail. Verification outcomes are currently manual.
- **Matrimonials at scale.** The page is a curated demo with no photos and no
  direct contact — keep it that way until there is a reviewed introduction flow.
- **LiveKit.** `/api/livekit/token` returns 501 until keys are configured.

Shipping with these absent is fine. Shipping while pretending they exist is not.
