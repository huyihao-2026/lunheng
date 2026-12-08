#!/usr/bin/env node
/**
 * Cloudflare 构建前的“数据库适配器切换”。
 *
 *   node scripts/cf/prepare.mjs prepare   # 备份 lib/db.ts + prisma/schema.prisma，换成 D1 版并 prisma generate
 *   node scripts/cf/prepare.mjs restore   # 还原本地文件并 prisma generate
 *
 * 为什么要切文件：本地/Docker 用 SQLite 文件 + 原生 engine；Workers 里没有文件系统，
 * 必须用 @prisma/adapter-d1。两套 client 不能同时存在，所以构建时换、构建后还原。
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const backupDir = path.join(root, "scripts/cf/.backup");
const dbPath = path.join(root, "lib/db.ts");
const schemaPath = path.join(root, "prisma/schema.prisma");
const templatePath = path.join(root, "scripts/cf/db.d1.ts.template");
const prismaBin = path.join(root, "node_modules/prisma/build/index.js");

function runPrismaGenerate() {
  execFileSync(process.execPath, [prismaBin, "generate"], { cwd: root, stdio: "inherit" });
}

function patchSchema(source) {
  if (source.includes("driverAdapters")) return source;
  return source.replace(
    /generator client \{\n/,
    'generator client {\n  previewFeatures = ["driverAdapters"]\n',
  );
}

function prepare() {
  if (fs.existsSync(backupDir)) {
    throw new Error("检测到未还原的 .backup：先运行 node scripts/cf/prepare.mjs restore");
  }
  for (const required of [dbPath, schemaPath, templatePath]) {
    if (!fs.existsSync(required)) throw new Error(`缺少文件：${path.relative(root, required)}`);
  }
  fs.mkdirSync(backupDir, { recursive: true });
  fs.copyFileSync(dbPath, path.join(backupDir, "db.ts"));
  fs.copyFileSync(schemaPath, path.join(backupDir, "schema.prisma"));

  fs.copyFileSync(templatePath, dbPath);
  const patched = patchSchema(fs.readFileSync(schemaPath, "utf8"));
  fs.writeFileSync(schemaPath, patched);
  runPrismaGenerate();
  console.log("[cf] prepare 完成：lib/db.ts → D1 适配器，schema 已启用 driverAdapters");
}

function restore() {
  if (!fs.existsSync(backupDir)) {
    console.log("[cf] 没有备份，跳过还原");
    return;
  }
  fs.copyFileSync(path.join(backupDir, "db.ts"), dbPath);
  fs.copyFileSync(path.join(backupDir, "schema.prisma"), schemaPath);
  fs.rmSync(backupDir, { recursive: true, force: true });
  if (fs.existsSync(prismaBin)) runPrismaGenerate();
  console.log("[cf] restore 完成：已还原本地 SQLite 版 lib/db.ts 与 schema");
}

const action = process.argv[2];
if (action === "prepare") prepare();
else if (action === "restore") restore();
else {
  console.error("用法：node scripts/cf/prepare.mjs prepare|restore");
  process.exit(1);
}
