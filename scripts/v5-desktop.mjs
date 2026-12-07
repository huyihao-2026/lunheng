import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = "http://localhost:3001";
const OUT = "shots/v5-acceptance";
fs.mkdirSync(OUT, { recursive: true });
const pages = [
  ["practice", "/practice"],
  ["profile", "/profile"],
  ["settings", "/settings"],
  ["knowledge", "/knowledge"],
  ["leaderboard", "/leaderboard"],
  ["simulation", "/simulation"],
  ["training", "/training"],
  ["topic", "/training/topic"],
  ["vocabulary", "/english/vocabulary"],
  ["shadowing", "/english/shadowing"],
];
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice");

const rows = [];
for (const [name, path] of pages) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const dims = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  await page.screenshot({ path: `${OUT}/${name}-1440.png`, fullPage: false });
  rows.push({ name, ...dims });
}
console.log(JSON.stringify({ rows, errors }, null, 2));
await browser.close();
