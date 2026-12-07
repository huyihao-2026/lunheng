import { chromium } from "@playwright/test";
const BASE = "http://localhost:3001";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
for (const [name, path] of [["practice", "/practice"], ["profile", "/profile"], ["settings", "/settings"]]) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice");
  if (path !== "/practice") await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const info = await page.evaluate(() => ({ h: document.body.scrollHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, tabs: !!document.querySelector('nav[aria-label="账户"]') }));
  console.log(name, info);
  await page.screenshot({ path: `shots/v5-acceptance/quick-${name}-390.png`, fullPage: true });
  await page.close();
}
await browser.close();
