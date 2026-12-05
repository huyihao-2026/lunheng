import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const stamp = Date.now().toString().slice(-8);
const email = `v2audit${stamp}@lunheng.app`;

mkdirSync("shots/v2/before", { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

async function shot(name, width, height) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `shots/v2/before/${name}-${width}.png`, fullPage: false });
  console.log(name, width, page.url());
}

await page.goto(`${BASE}/register`, { waitUntil: "networkidle" });
await page.fill("#name", "审计新用户");
await page.fill("#email", email);
await page.fill("#password", "Audit2026!");
await page.getByRole("button", { name: "创建账号" }).click();
await page.waitForURL("**/onboarding", { timeout: 30000 });
await page.getByRole("button", { name: /把话说清楚/ }).click();
await page.getByRole("button", { name: /继续/ }).click();
await page.getByRole("button", { name: /继续/ }).click();
await page.getByRole("button", { name: /开始今天的/ }).click();
await page.waitForURL("**/practice**", { timeout: 30000 });
await page.waitForTimeout(900);

for (const [name, path] of [
  ["practice", "/practice"],
  ["english", "/english/vocabulary"],
  ["leaderboard", "/leaderboard"],
  ["knowledge", "/knowledge"],
  ["profile", "/profile"],
  ["training", "/training"],
  ["simulation", "/simulation"],
]) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await shot(name, 1440, 900);
  await shot(name, 390, 844);
}

// Demo comparison
const demo = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dp = await demo.newPage();
await dp.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await dp.getByRole("button", { name: /直接体验演示账号/ }).click();
await dp.waitForURL("**/practice", { timeout: 30000 });
await dp.waitForTimeout(600);
await dp.screenshot({ path: "shots/v2/before/demo-practice-1440.png" });
await dp.goto(`${BASE}/leaderboard`, { waitUntil: "networkidle" });
await dp.screenshot({ path: "shots/v2/before/demo-leaderboard-1440.png" });

console.log("EMAIL", email);
console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
