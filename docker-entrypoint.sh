#!/bin/sh
set -e

echo "[entrypoint] DATABASE_URL=${DATABASE_URL}"
mkdir -p /app/data

# 1) 建表 / 同步 schema（空 volume 也能建库，幂等）
echo "[entrypoint] prisma db push"
pnpm exec prisma db push --skip-generate

# 2) 空库首次启动时播种：128 概念 + 8 场景 + 100 词 + 演示账号01
#    已初始化过的库不会被覆盖（用户数 > 0 直接跳过）。
echo "[entrypoint] bootstrap seed check"
node scripts/docker-bootstrap.mjs

echo "[entrypoint] starting next server"
exec pnpm start
