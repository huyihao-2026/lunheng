/**
 * 主题面板 / 深色主题截图。
 * 用法：node scripts/v3-theme-shots.mjs [输出目录]
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = process.argv[2] ?? "shots/v3-before";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /演示/ }).click();
await page.waitForURL("**/practice", { timeout: 40000 });
await page.waitForTimeout(700);

const trigger = page.getByRole("button", { name: /外观与主题/ });

async function openPanel() {
  await trigger.click();
  await page.waitForTimeout(400);
}

async function pick(name) {
  await openPanel();
  const ids = { 纯白: "mono", 暖砂: "warm", 冷月: "cool", 竹影: "bamboo", 疏雨: "mist", 朱砂: "cinnabar", 空山: "forest", 远山: "mountain", 花窗: "blossom", 素玻: "clear" };
  const id = ids[name] ?? name;
  const btn = page.locator(`#theme-panel [data-theme-row="${id}"]`).first();
  if ((await btn.count()) === 0) throw new Error(`no theme button for ${name}`);
  await btn.click();
  // V3：选择后面板保持打开，截图前手动关闭
  const stillOpen = await page.locator("#theme-panel").isVisible();
  if (!stillOpen) throw new Error("panel should stay open after selecting a theme");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(450);
}

await openPanel();
await page.screenshot({ path: `${OUT}/theme-panel-1440.png` });
console.log("shot", `${OUT}/theme-panel-1440.png`);
await page.keyboard.press("Escape");

for (const name of ["竹影", "空山", "远山", "疏雨", "朱砂", "花窗", "纯白"]) {
  await pick(name);
  const slug = { 竹影: "bamboo", 空山: "forest", 远山: "mountain", 疏雨: "mist", 朱砂: "cinnabar", 花窗: "blossom", 纯白: "mono" }[name];
  await page.screenshot({ path: `${OUT}/theme-${slug}-1440.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/theme-${slug}-390.png` });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  console.log("shot", name, slug);
}

// 移动端面板
await page.setViewportSize({ width: 390, height: 844 });
await openPanel();
await page.screenshot({ path: `${OUT}/theme-panel-390.png` });
console.log("shot", `${OUT}/theme-panel-390.png`);

await browser.close();
console.log("ERRORS", JSON.stringify(errors, null, 2));
