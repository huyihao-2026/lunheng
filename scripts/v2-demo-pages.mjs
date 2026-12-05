import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
mkdirSync("shots/v2/final", { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--disable-gpu", "--hide-scrollbars"],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(e.message));

async function shot(name, width, height) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(450);
  await page.screenshot({ path: `shots/v2/final/${name}-${width}.png`, fullPage: false });
  console.log(name, width, page.url());
}

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.waitForTimeout(800);

const pages = [
  ["practice", "/practice"],
  ["training", "/training"],
  ["topic", "/training/topic"],
  ["simulation", "/simulation"],
  ["vocabulary", "/english/vocabulary"],
  ["shadowing", "/english/shadowing"],
  ["knowledge", "/knowledge"],
  ["concept", "/knowledge/procedural-justice"],
  ["leaderboard", "/leaderboard"],
  ["profile", "/profile"],
  ["report", "/sessions/s_demo_report"],
];

for (const [name, path] of pages) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await shot(name, 1440, 900);
  await shot(name, 390, 844);
}

// 概念训练：从练习页真实创建 session，截 01 精讲态
await page.goto(`${BASE}/practice`, { waitUntil: "networkidle" });
const start = page.getByRole("button", { name: /开始这 15 分钟/ }).first();
if (await start.count()) {
  await start.click();
  await page.waitForURL("**/training/**", { timeout: 30000 });
  await page.waitForTimeout(1000);
  await shot("training-concept", 1440, 900);
  await shot("training-concept", 390, 844);
}

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
