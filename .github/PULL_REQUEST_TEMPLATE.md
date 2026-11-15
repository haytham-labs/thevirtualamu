## What changed

<!-- One paragraph. Link the issue if there is one. -->

## Area

- [ ] Campus map / engine
- [ ] Config content (`packages/config`)
- [ ] Web app UI
- [ ] Realtime service
- [ ] Database / Prisma
- [ ] Docs, CI or tooling

## Verification

<!-- Paste the commands you ran and their result. -->

- [ ] `pnpm typecheck`
- [ ] `pnpm build`
- [ ] Checked the page in a browser at 390px and 1440px widths

## Invariants

- [ ] No secret, token or real `.env` file is included.
- [ ] `docs/` is not included in this PR.
- [ ] Content changes live in `packages/config`, not in components.
- [ ] The demo still works with no `DATABASE_URL` and no third-party keys.
- [ ] Map changes keep real geography: JSON `x`/`y` is schematic and does not
      drive placement; positions come from `LANDMARKS` geo coordinates.
