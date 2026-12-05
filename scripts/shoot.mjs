import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
});
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: "shots/practice-2.png", fullPage: false });
console.log("practice", page.url());

const startButton = page.getByRole("button", { name: /开始这 15 分钟/ });
if (await startButton.count()) {
  await startButton.first().click();
  await page.waitForURL("**/training/**", { timeout: 30000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "shots/training-read.png", fullPage: false });
  console.log("training", page.url());
}

await page.goto(`${BASE}/sessions/s_demo_report`, { waitUntil: "networkidle" });
await page.waitForTimeout(1000);
await page.screenshot({ path: "shots/report.png", fullPage: false });
console.log("report", page.url());

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
