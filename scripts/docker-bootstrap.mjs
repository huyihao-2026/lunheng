/**
 * 容器首次启动时的幂等播种检查。
 *
 * 只在用户表为空时播种：360 概念 / 30 话题 / 8 场景 / 120 词 / 演示账号01。
 * 不生成 440 位演示学员（seed-demo.ts 才生成），避免真实榜被演示数据占满。
 *
 * 说明：优先用 `node node_modules/tsx/dist/cli.mjs` 直接跑 TS 种子，
 * 不依赖 pnpm 是否在 PATH（本机 Windows 验证时 pnpm 只是 node 脚本）。
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function runSeed() {
  const tsxCli = path.join(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");
  const seedFile = path.join(process.cwd(), "prisma", "seed.ts");
  const candidates = existsSync(tsxCli)
    ? [{ command: process.execPath, args: [tsxCli, seedFile], shell: false }]
    : [
        { command: "pnpm", args: ["exec", "tsx", "prisma/seed.ts"], shell: true },
        { command: "npx", args: ["tsx", "prisma/seed.ts"], shell: true },
      ];

  for (const attempt of candidates) {
    const result = spawnSync(attempt.command, attempt.args, { stdio: "inherit", shell: attempt.shell });
    if (result.status === 0) return;
    console.error(`[bootstrap] seed attempt failed: ${attempt.command} (status=${result.status})`);
  }
  throw new Error("seed script failed");
}

async function main() {
  const users = await prisma.user.count();
  const concepts = await prisma.concept.count();
  console.log(`[bootstrap] users=${users} concepts=${concepts}`);

  if (users > 0 && concepts > 0) {
    console.log("[bootstrap] database already initialised, skip seeding");
    return;
  }

  console.log("[bootstrap] empty database detected, running prisma/seed.ts");
  runSeed();
  console.log("[bootstrap] seed finished");
}

main()
  .catch((error) => {
    console.error("[bootstrap] seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
