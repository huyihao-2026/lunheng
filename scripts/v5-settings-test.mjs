import { chromium } from "@playwright/test";

const BASE = "http://localhost:3001";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice");

await page.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
const settingsHref = await page.getByRole("link", { name: "学习设置" }).first().getAttribute("href");
await page.getByRole("link", { name: "学习设置" }).first().click();
await page.waitForURL("**/settings");
const tabs = await page.locator("[aria-current='page']").innerText();

const fields = [
  ["每日目标时长", "18"],
  ["词书每组词数", "30"],
  ["提醒时间", "07:30"],
];
await page.locator('input[name="dailyMinutes"]').fill("18");
await page.locator('input[name="wordGroupSize"]').fill("30");
await page.locator('input[name="reminder"]').fill("07:30");
await page.locator('input[name="englishTarget"][value="CET4"]').check({ force: true });
await page.locator('input[name="conceptDifficulty"][value="学术"]').check({ force: true });
await page.getByRole("button", { name: /保存设置/ }).last().scrollIntoViewIfNeeded();
await page.getByRole("button", { name: /保存设置/ }).last().click();
await page.waitForURL("**/settings?saved=1", { timeout: 20000 });
const saved = page.url();

await page.goto(`${BASE}/practice`, { waitUntil: "networkidle" });
const practiceText = await page.locator("main").innerText();

// 恢复演示默认，避免影响验收数据
await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
await page.locator('input[name="dailyMinutes"]').fill("15");
await page.locator('input[name="wordGroupSize"]').fill("20");
await page.locator('input[name="reminder"]').fill("21:00");
await page.locator('input[name="englishTarget"][value="CET6"]').check({ force: true });
await page.locator('input[name="conceptDifficulty"][value="严肃"]').check({ force: true });
await page.getByRole("button", { name: /保存设置/ }).last().scrollIntoViewIfNeeded();
await page.getByRole("button", { name: /保存设置/ }).last().click();
await page.waitForURL("**/settings?saved=1", { timeout: 20000 });

console.log(JSON.stringify({ settingsHref, tabs, saved, practiceText: practiceText.slice(0, 120), errors }, null, 2));
await browser.close();
