import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const OUT = "shots/v6-acceptance";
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
  ["report", "/sessions/s_demo_report"],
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
  const res = await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const dims = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    h1: document.querySelector("h1")?.textContent?.trim().slice(0, 30) ?? null,
  }));
  await page.screenshot({ path: `${OUT}/${name}-1440.png`, fullPage: false });
  rows.push({ name, status: res?.status() ?? null, ...dims });
}
console.log(JSON.stringify({ rows, errors }, null, 2));
await browser.close();
