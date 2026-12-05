import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const themes = [
  ["mono", "墨白"],
  ["warm", "暖砂"],
  ["cool", "冷月"],
  ["bamboo", "竹影"],
  ["mist", "疏雨"],
  ["cinnabar", "朱砂"],
  ["forest", "空山"],
  ["mountain", "远山"],
  ["blossom", "花窗"],
  ["clear", "素玻"],
];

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
await page.waitForTimeout(800);

await page.locator('button[title^="外观"]').click();
await page.waitForTimeout(450);
await page.screenshot({ path: "shots/v2/theme-panel.png" });
console.log("panel open");

for (const [id, name] of themes) {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(120);
  await page.locator('button[title^="外观"]').click();
  await page.waitForTimeout(220);
  await page.getByRole("button", { name: new RegExp(name) }).first().click();
  await page.waitForTimeout(520);
  await page.screenshot({ path: `shots/v2/theme-${id}.png` });
  const attrs = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    mode: document.documentElement.getAttribute("data-mode"),
    tone: document.documentElement.getAttribute("data-tone"),
    bg: getComputedStyle(document.documentElement).getPropertyValue("--canvas-rgb").trim(),
  }));
  console.log(id, JSON.stringify(attrs));
}

await page.locator('button[title^="外观"]').click();
await page.waitForTimeout(300);
await page.screenshot({ path: "shots/v2/theme-panel-last.png" });

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
