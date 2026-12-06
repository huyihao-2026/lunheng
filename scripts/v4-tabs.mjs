import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = "shots/v4-acceptance";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(`console ${page.url()}: ${m.text()}`));
page.on("pageerror", (e) => errors.push(`pageerror ${page.url()}: ${e.message}`));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(`http ${r.status()} ${r.url()}`);
});

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /演示账号/ }).click();
await page.waitForURL("**/practice");
await page.waitForTimeout(800);

const checks = [];
const record = async (name, fn) => {
  const before = errors.length;
  try {
    await fn();
    await page.waitForTimeout(350);
    checks.push({ name, ok: true, url: page.url().replace(BASE, ""), errors: errors.slice(before) });
  } catch (e) {
    checks.push({ name, ok: false, url: page.url().replace(BASE, ""), error: String(e).slice(0, 300), errors: errors.slice(before) });
  }
};

await record("training tab 概念", async () => {
  await page.goto(`${BASE}/training`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /随机话题/ }).click();
  await page.waitForURL("**/training/topic");
  await page.getByRole("link", { name: /概念训练/ }).click();
  await page.waitForURL("**/training");
});

await record("knowledge tabs + 分类 + 搜索", async () => {
  await page.goto(`${BASE}/knowledge`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "按掌握度" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: "最近复习" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: "全部", exact: true }).first().click();
  await page.getByPlaceholder("搜索概念 / 原话").fill("程序");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  await page.goto(`${BASE}/knowledge`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: /政治哲学/ }).first().click();
  await page.waitForTimeout(300);
});

await record("english tabs + CET + pager", async () => {
  await page.goto(`${BASE}/english/vocabulary`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "跟读" }).click();
  await page.waitForURL("**/english/shadowing");
  await page.getByRole("link", { name: "词汇" }).click();
  await page.waitForURL("**/english/vocabulary");
  await page.getByRole("link", { name: "CET4", exact: true }).first().click();
  await page.waitForTimeout(350);
  await page.getByRole("link", { name: "CET6", exact: true }).first().click();
  await page.waitForTimeout(350);
  await page.getByRole("link", { name: "下一组" }).click();
  await page.waitForTimeout(350);
});

await record("leaderboard scopes", async () => {
  await page.goto(`${BASE}/leaderboard`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "仅好友" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: "同水平" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: "全部用户" }).click();
  await page.waitForTimeout(300);
});

await record("profile settings anchor", async () => {
  await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
});

await record("simulation scenario -> room", async () => {
  await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "开始这场" }).first().click();
  await page.waitForURL("**/simulation/**");
  await page.waitForTimeout(800);
});

const notification = await page.locator('a[aria-label="通知"]').count();
const notifDot = notification ? await page.locator('a[aria-label="通知"] span.bg-accent').count() : 0;

const report = { base: BASE, checks, errors, notification, notifDot };
fs.writeFileSync(`${OUT}/tabs.json`, JSON.stringify(report, null, 2), "utf8");
console.log(JSON.stringify(report, null, 2));
await browser.close();
