# Contributing

The Virtual AMU is a community project. The campus, the halls and the
conversations belong to Aligs — contributions that respect that are welcome.

## Ground rules

1. **Content is configuration.** Buildings, quests, events, jobs and globe
   cities live in `packages/config`. If you find yourself hard-coding a name or
   a coordinate in a component, stop and add it to config instead.
2. **The demo must stand alone.** Every page works with no database and no
   third-party keys. A change that requires a backend to render is a regression.
3. **Identity is never guessed.** Claims about a person's hall, department or
   batch are reviewed, not inferred from a username.
4. **Real geography beats pretty geography.** Campus positions come from
   `LANDMARKS` geo coordinates joined to OpenStreetMap data. The `x`/`y` values
   inside `config/*.json` are schematic only and must never drive placement.
5. **No core rewrites.** Phases add modules and config, not new engines.

## Getting started

```bash
corepack enable
pnpm install
pnpm db:generate
pnpm dev            # web on :3000, realtime on :4001
```

`pnpm typecheck` and `pnpm build` must both pass before a pull request is
reviewed. CI runs the same two commands.

## Where things live

| I want to change… | Edit |
| --- | --- |
| A building's position, size or colour | `packages/config/src/campus/landmarks.ts` |
| Grid, paths, lawns, trees | `packages/config/src/campus/map.ts` |
| A hall or department | `packages/config/src/university/` |
| Quests, XP rewards | `packages/config/src/game/quests.ts` |
| Events, jobs, memories | `packages/config/src/community/` |
| Socket protocol | `packages/shared/src/socket.ts` |
| Map behaviour | `apps/web/map-engine/` |
| Overlays and HUD | `apps/web/components/ui-overlays/` |

## Adding a landmark

1. Add an entry to `LANDMARKS` with a real latitude/longitude.
2. Declare a footprint, a `style`, a `phase` and an `origin` tile if it is drawn
   using grid units.
3. Add `actions` and a `room` type only if it should open a surface.
4. Run `pnpm typecheck` — the `Landmark` type will tell you what is missing.

The building renders procedurally. There is no sprite or asset pipeline, and we
would like to keep it that way.

## Pull requests

- One concern per pull request.
- Describe what you verified, not only what you changed.
- Never commit `.env` files. `docs/` is intentionally excluded from the
  repository and must not be added.
- Map changes should include a screenshot of the affected area.

## Commit messages

Conventional-ish and imperative:

```
feat(map): anchor Bab-e-Syed gate to its OSM node
fix(treasure): cancel the prompt when a landmark is selected
chore(ci): cache the turbo build between runs
```

## Reporting security issues

See [SECURITY.md](SECURITY.md). Do not open a public issue.

## Code of conduct

Be the colleague you would want in your hall common room. Disagreement about a
building's position is welcome; disrespect toward a person never is. Harassment,
casteism, sectarianism and communal hostility are grounds for removal from the
project.
