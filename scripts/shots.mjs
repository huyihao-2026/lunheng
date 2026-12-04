import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const routes = process.argv.slice(2);
const targets = routes.length ? routes : ["/practice"];

await mkdir("shots", { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.fill('input[name="email"]', "demo@lunheng.app");
await page.fill('input[name="password"]', "Lunheng2026!");
await Promise.all([
  page.waitForURL("**/practice", { timeout: 20000 }),
  page.click('button[type="submit"]'),
]);
await page.waitForLoadState("networkidle");

for (const route of targets) {
  const name = route.replace(/^\//, "").replace(/[/?=&]/g, "_") || "home";
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `shots/${name}.png`, fullPage: false });
  console.log(`shot: shots/${name}.png  (${await page.title()})`);
}

if (errors.length) {
  console.log("CONSOLE ERRORS:");
  for (const e of errors.slice(0, 20)) console.log(" -", e);
}
await browser.close();
