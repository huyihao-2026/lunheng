import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console: ${msg.text()}`); });
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

await page.goto(`${BASE}/knowledge`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.screenshot({ path: "shots/knowledge.png", fullPage: false });

await page.goto(`${BASE}/knowledge/procedural-justice`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.screenshot({ path: "shots/knowledge-detail.png", fullPage: false });

const ask = page.getByPlaceholder("问你的资料：这个概念怎么讲清楚？").first();
if (await ask.count()) {
  await ask.fill("程序正义和结果公平有什么区别？");
  await ask.press("Enter");
  await page.waitForSelector("text=基于你的", { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(800);
  await page.screenshot({ path: "shots/knowledge-ask.png", fullPage: false });
}

await page.goto(`${BASE}/knowledge/import`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: "shots/knowledge-import.png", fullPage: false });

await page.goto(`${BASE}/knowledge/new`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: "shots/knowledge-new.png", fullPage: false });

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
