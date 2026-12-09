import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = "https://lunheng-gateway.pages.dev";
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
  if (m.type() === "error") errors.push(`console: ${m.text()}`);
});
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

const result = { base: BASE, login: false, practice: false, settings: false, cookies: 0, errors };
await page.goto(`${BASE}/login`, { waitUntil: "networkidle", timeout: 60000 });
await page.getByRole("button", { name: /直接体验演示账号|进入演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 60000 });
result.login = true;
await page.locator("h1").first().waitFor({ timeout: 30000 });
result.practice = true;
const cookies = await context.cookies();
result.cookies = cookies.length;

await page.goto(`${BASE}/settings`, { waitUntil: "networkidle", timeout: 60000 });
await page.locator('input[name="dailyMinutes"]').fill("16");
await page.getByRole("button", { name: /保存设置/ }).click();
await page.waitForURL(/\/settings\?saved=1/, { timeout: 30000 });
result.settings = true;
await page.screenshot({ path: "shots/v11/pages-proxy-settings.png", fullPage: true });

result.url = page.url();
result.cookieNames = cookies.map((c) => `${c.name}@${c.domain}`);
console.log(JSON.stringify(result));
await browser.close();
