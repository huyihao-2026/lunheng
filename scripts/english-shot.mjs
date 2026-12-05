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

await page.goto(`${BASE}/english/vocabulary`, { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await page.screenshot({ path: "shots/english-vocabulary.png", fullPage: false });
console.log("vocab", page.url());

await page.goto(`${BASE}/english/shadowing?i=4`, { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await page.screenshot({ path: "shots/english-shadowing.png", fullPage: false });
console.log("shadow", page.url());

await page.getByRole("button", { name: /没有麦克风/ }).click();
await page.getByPlaceholder(/输入你刚才读出的英文/).fill("I'd rather not talk about it, if you don't mind.");
await page.getByRole("button", { name: "用这段文字评分" }).click();
await page.waitForTimeout(700);
await page.screenshot({ path: "shots/english-shadowing-score.png", fullPage: false });
console.log("scored", page.url());

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
