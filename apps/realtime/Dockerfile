# ── Build stage ────────────────────────────────────────────────
# Build context is the monorepo root:
#   docker build -f apps/realtime/Dockerfile -t virtual-amu-realtime .
FROM node:25-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml turbo.json tsconfig.base.json ./
COPY apps/realtime/package.json apps/realtime/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/config/package.json packages/config/package.json
RUN pnpm install --frozen-lockfile

COPY packages/shared packages/shared
COPY packages/config packages/config
COPY apps/realtime apps/realtime
RUN pnpm --filter @amu/realtime build

# ── Production dependencies ────────────────────────────────────
FROM node:25-alpine AS prod-deps
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/realtime/package.json apps/realtime/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/config/package.json packages/config/package.json
RUN pnpm install --frozen-lockfile --prod --filter @amu/realtime...

# ── Runtime stage ──────────────────────────────────────────────
FROM node:25-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S alig && adduser -S alig -G alig

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/realtime/node_modules ./apps/realtime/node_modules
COPY --from=build /app/apps/realtime/dist ./apps/realtime/dist
COPY --from=build /app/apps/realtime/package.json ./apps/realtime/package.json

USER alig
WORKDIR /app/apps/realtime
EXPOSE 4001
ENV PORT=4001
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||4001)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "dist/index.js"]
