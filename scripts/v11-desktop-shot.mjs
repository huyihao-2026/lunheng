import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3003";
fs.mkdirSync("shots/v11", { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu", "--hide-scrollbars"],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("DEP0169")) errors.push(`console: ${m.text()}`);
});
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

await page.goto(`${BASE}/training`, { waitUntil: "networkidle" });
await page.locator("h1").first().waitFor();
await page.screenshot({ path: "shots/v11/desktop-training.png", fullPage: true });

await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "开始这场" }).first().click();
await page.waitForURL("**/simulation/**", { timeout: 30000 });
await page.waitForTimeout(800);
await page.screenshot({ path: "shots/v11/desktop-simulation.png", fullPage: true });

const metrics = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  bodyHeight: document.body.scrollHeight,
  asideCount: document.querySelectorAll("aside").length,
  textarea: (() => {
    const el = document.querySelector("textarea");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { width: Math.round(r.width), height: Math.round(r.height) };
  })(),
}));
console.log(JSON.stringify({ metrics, errors }));
await browser.close();
