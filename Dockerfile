# syntax=docker/dockerfile:1

# 论衡 Lunheng — 生产镜像
# 说明：Windows 上 standalone 的 symlink trace 会 EPERM，因此这里使用普通 next build + next start。

FROM node:22-bookworm-slim AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM node:22-bookworm-slim AS builder
WORKDIR /app
RUN corepack enable
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV DATABASE_URL="file:/app/data/app.db"
ENV AUTH_SECRET="build-only-secret-not-used-at-runtime"
RUN pnpm exec prisma generate
RUN pnpm exec next build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV DATABASE_URL="file:/app/data/app.db"
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable && mkdir -p /app/data
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/lib ./lib
COPY --from=builder /app/scripts ./scripts
EXPOSE 3000
CMD ["sh", "-c", "pnpm exec prisma db push --skip-generate && pnpm start"]
