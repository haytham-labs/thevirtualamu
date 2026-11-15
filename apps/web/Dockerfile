# ── Web app image ──────────────────────────────────────────────
# Build context is the monorepo root:
#   docker build -f apps/web/Dockerfile -t virtual-amu-web .
#
# This deliberately does NOT use Next's `standalone` output. Standalone tracing
# does not reliably copy Prisma's query engine out of pnpm's virtual store, and a
# web image that cannot reach Postgres is worse than a large image. The fallback
# path is a single small VPS; image size is not the constraint there.
FROM node:22-slim AS build
RUN corepack enable
WORKDIR /app

# Install with the lockfile only, so a source change does not bust this layer.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/package.json
COPY apps/realtime/package.json apps/realtime/package.json
COPY packages/config/package.json packages/config/package.json
COPY packages/db/package.json packages/db/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/ui/package.json packages/ui/package.json
RUN pnpm install --frozen-lockfile

COPY packages packages
COPY apps/web apps/web
RUN pnpm --filter @amu/db generate && pnpm --filter @amu/web build

FROM node:22-slim AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000
WORKDIR /app
RUN corepack enable

# node_modules is copied wholesale: the workspace packages are consumed as
# TypeScript source through `transpilePackages`, so their symlinks must survive.
COPY --from=build /app/package.json /app/pnpm-workspace.yaml /app/pnpm-lock.yaml ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages ./packages
COPY --from=build /app/apps/web ./apps/web
COPY --from=build /app/apps/realtime/package.json ./apps/realtime/package.json

RUN chown -R node:node /app
USER node
WORKDIR /app/apps/web
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["./node_modules/.bin/next", "start", "-p", "3000"]
