import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
});
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.waitForTimeout(1000);

for (const [w, h] of [[1440, 900], [1024, 900], [768, 1000], [390, 844]]) {
  await page.setViewportSize({ width: w, height: h });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `shots/resp-practice-${w}.png`, fullPage: false });
  await page.goto(`${BASE}/knowledge`, { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `shots/resp-knowledge-${w}.png`, fullPage: false });
  await page.goto(`${BASE}/leaderboard`, { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: `shots/resp-leaderboard-${w}.png`, fullPage: false });
  await page.goto(`${BASE}/practice`, { waitUntil: "networkidle" });
  await page.waitForTimeout(350);
}
console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
