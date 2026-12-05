import { chromium } from "@playwright/test";
import path from "node:path";

const BASE = "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console: ${msg.text()}`); });
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.waitForTimeout(900);

const state = async () => page.evaluate(() => ({
  theme: document.documentElement.getAttribute("data-theme"),
  mode: document.documentElement.getAttribute("data-mode"),
  tone: document.documentElement.getAttribute("data-tone"),
  photo: document.querySelector(".theme-photo")?.getAttribute("src") ?? null,
}));

// 跟随时间
await page.getByRole("button", { name: /外观与主题/ }).click();
await page.getByRole("button", { name: /跟随时间/ }).click();
await page.waitForTimeout(400);
console.log("auto", await state());
await page.screenshot({ path: "shots/v2/theme-auto.png", fullPage: false });

// 每次刷新随机
await page.getByRole("button", { name: /每次刷新随机/ }).click();
const random1 = await state();
await page.waitForTimeout(300);
await page.reload({ waitUntil: "networkidle" });
const random2 = await state();
console.log("random before/after reload", random1, random2);
await page.screenshot({ path: "shots/v2/theme-random.png", fullPage: false });

// 素玻 + 上传自定义底图
await page.getByRole("button", { name: /外观与主题/ }).click();
await page.getByRole("button", { name: /素玻/ }).click();
await page.waitForTimeout(300);
console.log("clear", await state());
await page.screenshot({ path: "shots/v2/theme-clear.png", fullPage: false });

await page.getByRole("button", { name: /外观与主题/ }).click();
await page.locator('input[type="file"]').setInputFiles(path.resolve("主题背景图/7a7b4651403e802dcb47fa2dc2972679.jpg"));
await page.waitForFunction(
  () => document.documentElement.getAttribute("data-theme") === "clear" && (document.querySelector(".theme-photo")?.getAttribute("src") ?? "").startsWith("blob:"),
  null,
  { timeout: 30000 },
);
await page.waitForTimeout(600);
console.log("uploaded", await state());
await page.screenshot({ path: "shots/v2/theme-upload.png", fullPage: false });
await page.getByRole("button", { name: /外观与主题/ }).click();
await page.getByText("更换底图").waitFor({ timeout: 10000 });

await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(700);
console.log("uploaded after reload", await state());
await page.getByRole("button", { name: /外观与主题/ }).click();
await page.getByRole("button", { name: "清除" }).click();
await page.waitForTimeout(500);
console.log("cleared", await state());
if (!(await page.locator("#theme-panel").isVisible())) {
  await page.getByRole("button", { name: /外观与主题/ }).click();
}
await page.getByRole("button", { name: "恢复默认" }).click();
await page.waitForTimeout(300);

// 手机底部 sheet
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const mp = await mobile.newPage();
const mErrors = [];
mp.on("console", (msg) => { if (msg.type() === "error") mErrors.push(`console: ${msg.text()}`); });
await mp.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await mp.getByRole("button", { name: /直接体验演示账号/ }).click();
await mp.waitForURL("**/practice", { timeout: 30000 });
await mp.getByRole("button", { name: /外观与主题/ }).click();
await mp.waitForTimeout(500);
const box = await mp.locator("#theme-panel").boundingBox();
console.log("mobile panel", box);
await mp.screenshot({ path: "shots/v2/theme-mobile.png", fullPage: false });

console.log("ERRORS", JSON.stringify([...errors, ...mErrors], null, 2));
await browser.close();
