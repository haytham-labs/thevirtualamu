# The Virtual AMU

A 2D game-based alumni and campus community for **Aligarh Muslim University**.
Walk an isometric campus from Bab-e-Syed to Strachey Hall, find your hall and
department, mentor a student over chai, and put your city on the Milestone Globe.

> Built for Aligs, everywhere. The arches are the same; the conversations are new.

---

## What works today

| Area | Status |
| --- | --- |
| Isometric, procedurally drawn campus map (Phaser 3) | ✅ Phase 1 |
| Click-to-travel, keyboard walk, zone detection, camera + zoom | ✅ Phase 1 |
| Hall / department / role / batch onboarding with avatar customiser | ✅ Phase 1 |
| Filterable directory of 60 seeded Aligs with profile cards | ✅ Phase 1 |
| Zone chat with demo fallback + Socket.io presence counts | ✅ Phase 1 |
| XP ledger (local), levels, unlockables | ✅ Phase 2 |
| Bounty board (8 quests), referral job board (8 roles) | ✅ Phase 2 |
| Inter-hall + batch leaderboards across 4 metrics | ✅ Phase 2 |
| Milestone Globe (25 cities, 6 regions, milestone ticker) | ✅ Phase 2 |
| Campus events calendar + Strachey Hall Memory Wall | ✅ Phase 2 |
| Clerk identity (email + Google/LinkedIn) + verification queue API | ✅ Phase 2 |
| LiveKit token API (returns 501 until keys are set) | 🧩 Phase 3 scaffold |
| Multiplayer avatars over WebSockets | 🧩 Phase 3 scaffold |
| Proximity audio/video, streamed Kennedy stage, reunion hunts | 🗺️ Roadmap |

Everything is **config-driven**: landmarks, halls, departments, quests, jobs,
events, memories and globe data live in `packages/config`. Adding content never
requires touching the map engine.

---

## Quick start

Requirements: **Node 20.9+** and **pnpm 10+** (this repo pins pnpm via Corepack).

```bash
corepack enable
pnpm install
pnpm db:generate

# Web app + realtime service, in parallel
pnpm dev
```

Open <http://localhost:3000>. The campus map, directory, quests, events,
leaderboard and globe all run without a database or any third-party keys.

### Environment files

Copy the template to the places each tool reads:

```bash
cp .env.example apps/web/.env.local     # Next.js
cp .env.example packages/db/.env        # Prisma CLI
```

The realtime service runs with local defaults on port `4001`; pass environment
variables from your shell (or a process manager) when you need to override
`PORT`, `CORS_ORIGIN` or `REDIS_URL`.

### Database (optional for the demo)

```bash
docker run --name amu-postgres -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=amu_aligs -p 5432:5432 -d postgres:16

pnpm db:push
pnpm db:seed
```

`pnpm db:studio` opens Prisma Studio. The web app degrades gracefully when
`DATABASE_URL` is missing — the directory and game use seeded fixtures.

---

## Repository layout

```
amu-aligs/
├─ apps/
│  ├─ web/                      Next.js 15 App Router
│  │  ├─ app/                   routes, API handlers, design system
│  │  ├─ map-engine/            Phaser scenes, isometric renderers, bridge
│  │  ├─ components/
│  │  │  ├─ ui-overlays/        HUD, zone panel, chat dock, quick jump
│  │  │  ├─ directory/          searchable Alig directory
│  │  │  ├─ game/               quest board, leaderboard
│  │  │  ├─ globe/              Milestone Globe
│  │  │  ├─ onboarding/         three-step wizard + SVG avatar
│  │  │  └─ site/               header/navigation
│  │  ├─ game-mechanics/        local XP ledger + quest state
│  │  ├─ directory-services/    seeded people + filters
│  │  ├─ realtime-comms/        Socket.io client, hook, demo seed
│  │  ├─ lib/                   identity (Clerk), email (Resend), storage (R2)
│  │  ├─ middleware.ts          Clerk middleware, no-op when unconfigured
│  │  ├─ wrangler.jsonc         Cloudflare Workers config
│  │  └─ open-next.config.ts    OpenNext adapter
│  └─ realtime/                 Socket.io service (Fly.io deployable)
├─ packages/
│  ├─ shared/                   domain types, socket contract, XP math
│  ├─ config/                   ALL campus content as typed data
│  ├─ db/                       Prisma schema, migrations, Neon adapter, seed
│  └─ ui/                       small semantic React primitives
├─ config/                      source JSON content (landmarks, halls, quests)
├─ deploy/Caddyfile             TLS + /socket.io proxy for the VPS stack
├─ fly.toml                     realtime deployment config
├─ docker-compose.yml           local Postgres + Redis for development
├─ docker-compose.prod.yml      single-VPS production stack (web, realtime, db, redis, caddy)
├─ DEPLOYMENT.md                launch runbook and env-var matrix
└─ turbo.json
```

Module boundaries are enforced by convention and import direction:

```
app / components ──▶ map-engine ──▶ @amu/config + @amu/shared
        │
        ├──▶ game-mechanics ──▶ @amu/shared + @amu/config
        ├──▶ directory-services
        └──▶ realtime-comms ──▶ @amu/shared/socket
```

`map-engine` never imports React; React never imports Phaser at runtime (the
canvas is dynamically imported client-side). The engine talks to overlays
through a tiny typed event bridge (`map-engine/bridge.ts`).

---

## The campus map

- **Isometric, no assets.** Ground tiles, lawns, paths, trees and every building
  are drawn procedurally with Phaser Graphics from `Landmark.style`. There is no
  sprite pipeline; a new building is one object in `landmarks.ts`.
- **Walk or travel.** Arrow keys / WASD walk; clicking a building opens its room
  card; the command palette and Quick Jump bar teleport.
- **Zones, not URLs.** Walking into a building emits a `zone` event; the HUD,
  chat room and presence switch with it. The URL is updated without a reload.
- **Config-driven action chips.** Each landmark declares its `actions`
  (`/directory?hall=…`, `/leaderboard`, `/events`) and `room` type, so new rooms
  need no overlay code.

Key files:

| File | Responsibility |
| --- | --- |
| `packages/config/src/campus/landmarks.ts` | buildings, positions, styles, rooms, actions |
| `packages/config/src/campus/map.ts` | grid, paths, lawns, trees |
| `map-engine/scenes/CampusScene.ts` | camera, input, movement, zone logic |
| `map-engine/render/building.ts` | procedural isometric building renderer |
| `map-engine/actors/avatar.ts` | avatar drawn from the same geometry as the SVG |
| `map-engine/bridge.ts` | typed events/commands between Phaser and React |
| `components/ui-overlays/CampusClient.tsx` | orchestrates map + overlays + realtime |

### Adding a landmark

1. Add an entry to `LANDMARKS` in `packages/config/src/campus/landmarks.ts`.
2. Give it a free `origin` tile, a footprint, a `style` and a `phase`.
3. Add actions and a room type if it opens a surface.
4. That's it — it appears on the map, in the index and in Quick Jump.

### The Milestone Globe

The world map at `/globe` is drawn from real data, not decorative shapes:

- **Real coastlines.** Natural Earth 110m country outlines, committed as
  `packages/config/src/world/geo.ts` and regenerated with
  `pnpm generate:world-map`. No tiles, no API key, no runtime fetch.
- **One honest projection.** Equirectangular on a 360 × 180 grid, and the stage
  keeps a 2:1 aspect ratio, so land is never stretched and a pin at 78.08°E,
  27.88°N lands on Aligarh at every screen size.
- **Pins are not nudged.** Aligarh, Delhi and Lucknow are 0.2% apart on this
  projection, so nearby cities share one marker anchored on the largest of them,
  with a badge for the count. Clicking cycles through the cities it contains.
  Moving pins apart to avoid overlap would misrepresent where people live.
- **Server-rendered.** The 105 KiB of coordinates are rendered by
  `components/globe/WorldMap.tsx` on the server and passed into the client
  component as a node, so they never enter the browser bundle.

---

## XP, quests and leaderboards

- Quests live in `packages/config/src/game/quests.ts`. Each declares an XP
  reward, cadence, verification mode (`auto` or `review`) and host landmark.
- The demo persists profile, avatar, accepted/submitted/completed quests and an
  XP log to `localStorage` (`game-mechanics/player-store.ts`). The UI reads it
  through `useSyncExternalStore`, so SSR stays consistent.
- Review-gated bounties **do not** pay XP on submission; they move to
  "awaiting review", matching the server-side `QuestCompletionStatus` model.
- Leaderboards aggregate seeded hall/batch standings in
  `packages/config/src/game/leaderboard.ts`. Phase 2 server work replaces the
  seed with `SUM(XpLedger.amount)` grouped by hall/department.
- `XpLedger` in Prisma is append-only. Never update a row; write a new one.

---

## Realtime and LiveKit

`apps/realtime` implements the contract in `packages/shared/src/socket.ts`:

- `zone:join` / `zone:leave`, `avatar:move`, `chat:send`
- broadcasts `zone:state`, `zone:counts`, `presence:joined/left`,
  `chat:new`, `proximity:update`, `system:notice`
- movement is validated against the map grid; chat is rate-limited (6 / 10 s);
  zones auto-switch from position; proximity is swept once per second.
- Redis adapter is optional — set `REDIS_URL` to scale to multiple instances.

Without `NEXT_PUBLIC_REALTIME_URL` the web app runs in **demo presence** with
seeded chat and simulated neighbours. The UI does not change.

**Spatial audio/video** is intentionally gated. `POST /api/livekit/token`
returns a signed room token when `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` and
`NEXT_PUBLIC_LIVEKIT_URL` are set, and a descriptive `501` otherwise. Rooms are
named after landmarks (`central-canteen-table-3`, `kennedy-auditorium`).

---

## Identity and verification

- **Clerk** handles signup, sign-in, sessions and social connections
  (`apps/web/lib/identity.ts`, `apps/web/middleware.ts`). Google and LinkedIn are
  configured in the Clerk dashboard, so OAuth client secrets never live here.
- Clerk is optional. Without `CLERK_SECRET_KEY` the app renders in demo mode: the
  map, directory, quests and boards all work and the onboarding profile stays in
  this browser. Nothing silently invents a session.
- `POST /api/verify` accepts an AMU ID / enrolment number / faculty ID plus hall,
  department and batch. It requires a signed-in viewer, validates ids against
  `@amu/config`, and writes a `VerificationRequest` with status `PENDING`.
  Signed out → `401`; database unreachable in production → `503`.
- Verification is **never** a client-side boolean. The directory badge is driven
  by the verified flag on a reviewed request.
- A Resend acknowledgement is sent when the request is queued. It is best-effort:
  a mail failure never loses the request.

### API surface

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/verify` | GET/POST | verification capability + queue a request |
| `/api/uploads/presign` | GET/POST | R2 upload capability + presigned `PUT` URL |
| `/api/livekit/token` | GET/POST | capability probe + signed room token |
| `/api/health` | GET | uptime + integration checks (never secrets) |

Clerk serves its own routes under `/_clerk/*` through `middleware.ts`.

---

## Deployment

**Launching a real community? Follow [DEPLOYMENT.md](DEPLOYMENT.md).** It is a
step-by-step runbook for 500–2,000 monthly users: exact env vars, migration
order, verification checks, and a single-VPS fallback.

| Piece | Recommended host | Notes |
| --- | --- | --- |
| Web | **Cloudflare Workers** (`apps/web/wrangler.jsonc`, OpenNext) | not Pages: `next-on-pages` is maintenance and forces the edge runtime |
| Realtime | Fly.io (`fly.toml`, `apps/realtime/Dockerfile`) | health check at `/health`, one machine kept warm |
| Postgres | Neon (Mumbai for AMU) | `prisma migrate deploy`; pooled URL for the app, direct for migrations |
| Identity | Clerk | 50k MRU free; social connections configured in their dashboard |
| Email | Resend | best-effort; a failed send never blocks a request |
| Storage | Cloudflare R2 | browser → R2 presigned `PUT`, zero egress |
| Redis (optional) | Upstash | enables the Socket.io adapter above one machine |
| LiveKit | LiveKit Cloud | Phase 3 proximity rooms |
| Fallback | one VPS | `docker-compose.prod.yml` + Caddy, ~$6/mo |

Realtime:

```bash
fly launch --no-deploy --copy-config --name virtual-amu-realtime --region bom
fly secrets set CORS_ORIGIN="https://your-domain"
fly secrets set REDIS_URL="redis://…"   # optional, for >1 machine
fly deploy
```

Then set `NEXT_PUBLIC_REALTIME_URL` before building the Worker and redeploy — it
is inlined at build time, so changing it without a rebuild does nothing.

### Scaling model, in one paragraph

The web app is stateless and scales horizontally on Cloudflare's edge. The realtime
service is the only long-lived process: it holds Socket.io connections and keeps
zone state in memory. To run more than one instance, set `REDIS_URL` so the
Redis adapter shares broadcasts; sticky sessions are then only needed per socket
handshake, which Fly's `auto_stop_machines` handles by draining. Proximity is
swept once per second per instance, so cost grows with concurrent connections,
not with the size of the campus. Everything the map renders — landmarks, halls,
quests, events — is static configuration compiled into the bundle, so a busier
campus costs nothing extra.

### Costs

Roughly **$0/month** to run the demo and **$0–5/month** at real small-scale
traffic. The full breakdown, with a free and a self-hosted option for every
paid piece, is in [Hosting cost](#hosting-cost).

## Hosting cost

Every piece except the realtime service has a free tier that covers a community
project of this size.

| Piece | Free option | Paid from | Notes |
| --- | --- | --- | --- |
| Web (`apps/web`) | Cloudflare Workers — 100k req/day, 3 MiB bundle | $5/mo | Measured bundle: 2.08 MiB gzipped |
| Realtime (`apps/realtime`) | none that fits | ~$3–5/mo | Socket.io needs a long-lived process; Workers cannot host it |
| Postgres | Neon Free (1 GB, 100 CU-hours) | ~$22/mo Launch | Only `/api/verify` and `/api/health` use it |
| Identity | Clerk Free (50k MRU) | $25/mo | Social connections included |
| Email | Resend Free (3k/mo, 100/day) | $20/mo | Acknowledgements only |
| Storage | Cloudflare R2 (10 GB, zero egress) | $0.015/GB | Presigned browser uploads |
| Redis | Upstash Free (10k cmd/day) | $0.20/100k | Optional — only for >1 realtime instance |
| LiveKit | Cloud free tier | $0.50/1k min | Phase 3 spatial audio |
| Errors | Sentry Free (5k events) | $26/mo | |
| DNS | Cloudflare Free | — | Required for the Worker custom domain |

Free-tier caveats worth knowing: the 3 MiB Worker limit is measured **after**
gzip, and this app sits at 2.08 MiB — comfortable, but it is the number to watch
when adding server-side dependencies. Prisma runs through the Neon HTTP driver
for exactly this reason: the native engine alone would blow the limit. Resend's
100/day cap, not its 3,000/month, is what binds during a launch spike. Neon Free
suspends an idle database and wakes it on the next query, adding a second to the
first verification request of the day. Prices move — confirm them before
committing to a plan.

### Self-hosted alternatives, $0 in licence fees

| Paid service | Open source replacement | What you actually pay |
| --- | --- | --- |
| Cloudflare Workers | The same code in `docker-compose.prod.yml` on a VPS | A $5/mo VPS |
| Fly.io | A VPS running the existing `apps/realtime/Dockerfile` | Same $5/mo VPS |
| Neon Postgres | PostgreSQL 16 in Docker (`docker-compose.yml`) | Disk and backups |
| Clerk | Keycloak or Ory Kratos | A service to run and upgrade |
| Resend | Postal, or Listmonk for bulk | Deliverability work |
| Upstash Redis | Redis 7 in the same compose file | RAM |
| LiveKit Cloud | LiveKit server, self-hosted | CPU for the SFU, plus TURN |
| Cloudflare R2 | MinIO | Disk |
| Sentry | GlitchTip or Bugsink | RAM |
| Cloudflare Analytics | Umami or Plausible CE | RAM |
| GitHub Actions minutes | Self-hosted runner on the same VPS | — |

A single **$5–6/month VPS** (Hetzner CX22, 2 vCPU / 4 GB) runs Postgres, Redis,
the realtime service and a Caddy reverse proxy with room to spare. That is the
cheapest credible production setup, and `apps/realtime/Dockerfile` already works
there unchanged.

Two genuinely free-forever routes:

- **Oracle Cloud Always Free** — 4 ARM cores and 24 GB RAM, enough for the whole
  stack. Capacity is frequently unavailable in popular regions.
- **Fly.io + Neon + Upstash free tiers** — zero cost, but cold starts and usage
  caps make it a demo deployment, not a dependable one.

What is *not* worth self-hosting at this scale: LiveKit (the SFU needs TURN and
real bandwidth), email (deliverability is the hard part — use Resend or Brevo
free tiers), and object storage (the egress math never works in your favour).

---

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | web + realtime through Turborepo |
| `pnpm dev:web` / `pnpm dev:realtime` | one service |
| `pnpm build` | builds all apps/packages |
| `pnpm typecheck` | TypeScript across the workspace |
| `pnpm db:generate` | Prisma client (required before web typecheck) |
| `pnpm --filter @amu/web deploy` | build + deploy the Cloudflare Worker |
| `pnpm --filter @amu/web preview` | run the Worker locally in workerd |
| `pnpm db:push` / `pnpm db:migrate` | sync schema / create migration |
| `pnpm db:seed` | halls, departments, quests, events, cities, badges |
| `pnpm db:studio` | Prisma Studio |
| `pnpm generate:world-map` | regenerate the Globe's coastlines from Natural Earth 110m |

## Design principles

1. **Content is configuration.** If a community manager might change it, it does
   not belong in a component.
2. **Nostalgia with a purpose.** XP must map to a real, useful action.
3. **No false badges.** Identity claims are reviewed, never guessed.
4. **The demo must stand alone.** Every page works without a backend, then
   upgrades in place when services are connected.
5. **No core rewrites.** Phases add modules and config, not new engines.

---

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Two rules matter more than the
rest: content belongs in `packages/config`, and the demo must keep working with
no database and no third-party keys.

- `pnpm typecheck` and `pnpm build` must pass; CI runs both.
- `docs/` is deliberately excluded from this repository. Do not add it back.
- Report vulnerabilities privately per [SECURITY.md](SECURITY.md).

## Licence

No licence file is included, which means **all rights reserved** by default. The
source is public for review and contribution, not for reuse in another product.
If you intend to open-source it, add a `LICENSE` file — MIT or Apache-2.0 for the
code, with a separate note covering the AMU name, the university crest and the
campus imagery, which are not yours to license.

---

A community project for Aligarh Muslim University. Not an official university
product. Map data © OpenStreetMap contributors. Built with respect for the campus
and the people who keep it alive.
