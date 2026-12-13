# syntax=docker/dockerfile:1
# 论衡 / Lunheng —— 三阶段构建（deps → builder → runner）
# 基础镜像固定 node:22-bookworm-slim，避免 latest 漂移。

FROM node:22-bookworm-slim AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# 固定 pnpm 版本：package.json 里没有 packageManager 字段，corepack 无版本来源。
RUN npm install --global pnpm@11.28.5 \
  && pnpm --version
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# pnpm-workspace.yaml 里的 allowBuilds 允许 prisma / esbuild 执行安装脚本，
# 否则 pnpm 11 会以 ERR_PNPM_IGNORED_BUILDS 退出 1。
RUN pnpm install --frozen-lockfile

FROM node:22-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# builder 是独立阶段，必须自己装 pnpm；不能复用 deps 阶段的全局包。
# 同时装 OpenSSL，Prisma generate 才能识别 debian-openssl-3.0.x，而不是 1.1.x。
RUN npm install --global pnpm@11.28.5 \
  && apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && pnpm --version
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# 构建期只需要占位值：SQLite 文件不参与构建，AUTH_SECRET 仅用于让 next build 通过。
ENV DATABASE_URL="file:/app/data/app.db"
ENV AUTH_SECRET="build-only-secret-not-used-at-runtime"
RUN pnpm exec prisma generate && pnpm exec next build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    TZ=Asia/Shanghai \
    DATABASE_URL="file:/app/data/app.db"

# Prisma 的查询引擎依赖 OpenSSL；bookworm-slim 不保证自带，显式安装。
RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# 运行时需要：next 产物、public 静态资源、node_modules（含 prisma CLI 与 tsx，用于首次建库/播种）、
# next.config.ts（next start 会读取它）、prisma schema 与种子脚本。
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/lib ./lib
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/docker-entrypoint.sh ./docker-entrypoint.sh

RUN mkdir -p /app/data && chmod +x /app/docker-entrypoint.sh

EXPOSE 3000

HEALTHCHECK --interval=20s --timeout=5s --start-period=40s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/login').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

ENTRYPOINT ["/app/docker-entrypoint.sh"]
