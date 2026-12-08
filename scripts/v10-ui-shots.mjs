/**
 * V10 UI 简化截图脚本：桌面 1440×900 + 手机 390×844（另测 360/430 是否首屏可见主操作）。
 * 用法：BASE_URL=http://localhost:3100 node scripts/v10-ui-shots.mjs
 */
import { chromium } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3100";
const OUT = path.resolve("shots/v10/ui");
fs.mkdirSync(OUT, { recursive: true });

const PAGES = [
  ["practice", "/practice"],
  ["training", "/training"],
  ["simulation", "/simulation"],
  ["english", "/english/vocabulary"],
  ["knowledge", "/knowledge"],
  ["leaderboard", "/leaderboard"],
  ["profile", "/profile"],
];

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const report = [];

async function session(viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/DEP0169|url\.parse/.test(m.text())) errors.push(m.text());
  });
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice", { timeout: 30000 });
  return { context, page, errors };
}

for (const [label, viewport] of [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
]) {
  const { context, page, errors } = await session(viewport);
  for (const [name, url] of PAGES) {
    await page.goto(`${BASE}${url}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    const h1 = await page.locator("h1").first().innerText().catch(() => "");
    await page.screenshot({ path: path.join(OUT, `${label}-${name}.png`) });
    report.push({ label, viewport: viewport.width, page: name, h1: h1.slice(0, 40), errors: [...errors] });
    errors.length = 0;
  }

  const slug = process.env.CONCEPT_SLUG ?? "procedural-justice";
  await page.goto(`${BASE}/training/${slug}`, { waitUntil: "networkidle" }).catch(() => {});
  const start = page.getByRole("button", { name: /开始这 15 分钟/ }).first();
  if (await start.count()) {
    await start.click().catch(() => {});
    await page.waitForTimeout(1200);
  }
  const understand = page.getByRole("button", { name: /开始复述/ }).first();
  if (await understand.count()) {
    await understand.scrollIntoViewIfNeeded().catch(() => {});
    await understand.click({ force: true }).catch(() => {});
  }
  const pill2 = page.getByRole("button", { name: "02 复述", exact: true }).first();
  if ((await pill2.count()) && !(await page.locator('button[aria-label="开始录音"]').count())) {
    await pill2.click({ force: true }).catch(() => {});
  }
  await page.waitForSelector('button[aria-label="开始录音"]', { timeout: 15000 }).catch(() => {});
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(OUT, `${label}-retell.png`) }).catch(() => {});
  const labels = await page.locator("button").allInnerTexts().catch(() => []);
  const measure = async (re) => {
    const el = page.getByRole("button", { name: re }).first();
    const box = await el.boundingBox({ timeout: 3000 }).catch(() => null);
    return box ? Math.round(box.y) : null;
  };
  report.push({ label, page: "retell-mic", top: await measure(/开始录音/), viewportH: viewport.height });
  report.push({ label, page: "retell-submit", top: await measure(/提交/), viewportH: viewport.height, labels: labels.slice(0, 12) });
  await context.close();
}

// 360 / 430 溢出与首屏检查
for (const width of [360, 430]) {
  const { context, page } = await session({ width, height: 844 });
  await page.goto(`${BASE}/practice`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(OUT, `mobile-${width}-practice.png`) });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  report.push({ label: `w${width}`, overflow });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 2));
