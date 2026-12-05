import { chromium } from "@playwright/test";

const BASE = "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${BASE}/login`, { waitUntil: "load" });
await page.fill('input[name="email"]', "demo@lunheng.app");
await page.fill('input[name="password"]', "Lunheng2026!");
await page.getByRole("button", { name: /^登录$/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
console.log(JSON.stringify({ ok: true, url: new URL(page.url()).pathname }));
await browser.close();
