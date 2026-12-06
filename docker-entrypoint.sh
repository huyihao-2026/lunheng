#!/bin/sh
set -e

echo "[entrypoint] DATABASE_URL=${DATABASE_URL}"
mkdir -p /app/data

# 1) 建表 / 同步 schema（空 volume 也能建库，幂等）
# 直接调用 node_modules 里的 CLI，避免 runner 阶段没有全局 pnpm 导致启动失败。
echo "[entrypoint] prisma db push"
node node_modules/prisma/build/index.js db push --skip-generate

# 2) 空库首次启动时播种：360 概念 + 30 话题 + 8 场景 + 120 词 + 演示账号01
#    已初始化过的库不会被覆盖（用户数 > 0 直接跳过）。
echo "[entrypoint] bootstrap seed check"
node scripts/docker-bootstrap.mjs

echo "[entrypoint] starting next server"
exec node node_modules/next/dist/bin/next start
