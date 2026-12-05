/**
 * 主题面板交互验证（V3 A9）：单列全宽、选择后保持打开、滚轮切换、方向键、Esc 回焦。
 * 用法：node scripts/v3-theme-panel-test.mjs
 */
import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /演示/ }).click();
await page.waitForURL("**/practice", { timeout: 40000 });
await page.waitForTimeout(600);

const trigger = page.getByRole("button", { name: /外观与主题/ });
const dataTheme = () => page.evaluate(() => document.documentElement.dataset.theme);

await trigger.click();
await page.waitForTimeout(400);
const panel = page.locator("#theme-panel");
const box = await panel.boundingBox();

await page.locator('#theme-panel [data-theme-row="bamboo"]').click();
await page.waitForTimeout(500);
const afterPick = {
  open: await panel.isVisible(),
  theme: await dataTheme(),
  announce: await page.locator('#theme-panel [aria-live="polite"]').textContent(),
  pressed: await page.locator('#theme-panel [data-theme-row][aria-pressed="true"]').getAttribute("data-theme-row"),
};

// 滚轮：在面板内滚动应当切到 ORDER 里的下一套（竹影 → 疏雨）
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
await page.mouse.wheel(0, 160);
await page.waitForTimeout(700);
const afterWheel = {
  theme: await dataTheme(),
  open: await panel.isVisible(),
  announce: await page.locator('#theme-panel [aria-live="polite"]').textContent(),
};

// 反向滚轮：回到竹影
await page.mouse.wheel(0, -160);
await page.waitForTimeout(700);
const afterWheelUp = { theme: await dataTheme() };

// 方向键：ArrowDown 把焦点移到下一行
const focusedBefore = await page.evaluate(() => document.activeElement?.getAttribute("data-theme-row"));
await page.keyboard.press("ArrowDown");
await page.waitForTimeout(150);
const focusedAfter = await page.evaluate(() => document.activeElement?.getAttribute("data-theme-row"));

// Esc 关闭并把焦点还给触发按钮
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
const afterEsc = {
  open: await panel.count(),
  focusIsTrigger: await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? ""),
  theme: await dataTheme(),
};

// 宽度 / 行数 / 是否单列
await trigger.click();
await page.waitForTimeout(400);
const metrics = await page.evaluate(() => {
  const panelEl = document.querySelector("#theme-panel");
  const rows = Array.from(document.querySelectorAll("#theme-panel [data-theme-row]"));
  const widths = rows.map((row) => Math.round(row.getBoundingClientRect().width));
  const thumbs = rows.map((row) => Math.round(row.querySelector(".theme-row-thumb")?.getBoundingClientRect().width ?? 0));
  return {
    panelWidth: Math.round(panelEl?.getBoundingClientRect().width ?? 0),
    panelHeight: Math.round(panelEl?.getBoundingClientRect().height ?? 0),
    rows: rows.length,
    rowWidths: widths,
    thumbWidths: thumbs,
    rowMinHeight: Math.min(...rows.map((row) => Math.round(row.getBoundingClientRect().height))),
    columns: new Set(widths).size === 1 ? 1 : "mixed",
    hint: document.querySelector("#theme-panel-hint")?.textContent,
  };
});
await page.screenshot({ path: "shots/v3-m4/theme-panel-1440.png" });
await page.keyboard.press("Escape");

// 移动端：面板贴底、near full width
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
await trigger.click();
await page.waitForTimeout(500);
const mobile = await page.evaluate(() => {
  const rect = document.querySelector("#theme-panel")?.getBoundingClientRect();
  return {
    width: Math.round(rect?.width ?? 0),
    bottom: Math.round(window.innerHeight - (rect?.bottom ?? 0)),
    left: Math.round(rect?.left ?? 0),
  };
});
await page.screenshot({ path: "shots/v3-m4/theme-panel-390.png" });

await browser.close();
console.log(
  JSON.stringify({ afterPick, afterWheel, afterWheelUp, focusedBefore, focusedAfter, afterEsc, metrics, mobile, errors }, null, 2),
);
