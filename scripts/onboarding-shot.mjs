import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
});
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

const email = `newuser${Date.now()}@lunheng.app`;
await page.goto(`${BASE}/register`, { waitUntil: "networkidle" });
await page.locator("#name").fill("测试新人");
await page.locator("#email").fill(email);
await page.locator("#password").fill("Lunheng2026!");
await page.getByRole("button", { name: "创建账号" }).click();
await page.waitForURL("**/onboarding", { timeout: 30000 });
await page.waitForTimeout(900);
await page.screenshot({ path: "shots/onboarding-1.png", fullPage: false });

await page.getByRole("button", { name: /把话说清楚/ }).click();
await page.getByRole("button", { name: /面试不卡壳/ }).click();
await page.getByRole("button", { name: /继续/ }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: "shots/onboarding-2.png", fullPage: false });
await page.getByRole("button", { name: /继续/ }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: "shots/onboarding-3.png", fullPage: false });
await page.getByRole("button", { name: /开始今天的 15 分钟/ }).click();
await page.waitForURL("**/practice?welcome=1", { timeout: 30000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: "shots/onboarding-done.png", fullPage: false });
console.log("email", email, "url", page.url());
console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
