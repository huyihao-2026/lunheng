import { chromium } from "@playwright/test";

const BASE = "http://localhost:3000";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice");
await page.waitForTimeout(1800);
await page.screenshot({ path: "shots/v7-acceptance/practice-ai-390.png", fullPage: false });

await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
await page.screenshot({ path: "shots/v7-acceptance/settings-ai-390.png", fullPage: false });

await page.goto(`${BASE}/knowledge/procedural-justice`, { waitUntil: "networkidle" });
const ask = page.getByPlaceholder(/问你的资料/);
await ask.fill("程序正义和结果公平有什么区别？");
await ask.press("Enter");
await page.waitForTimeout(22000);
await page.screenshot({ path: "shots/v7-acceptance/librarian-ai-390.png", fullPage: false });

await page.goto(`${BASE}/english/shadowing`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /跟读这句/ }).click();
await page.waitForTimeout(800);
await page.getByRole("button", { name: "文字输入" }).click();
const text = page.locator("textarea").last();
await text.fill("Could you walk me through how you got there?");
await page.getByRole("button", { name: /用这段文字评分/ }).click();
await page.waitForTimeout(22000);
await page.screenshot({ path: "shots/v7-acceptance/tutor-ai-390.png", fullPage: false });

await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "开始这场" }).first().click();
await page.waitForURL(/\/simulation\/[a-z0-9]+/);
await page.waitForTimeout(1200);
const answer = page.locator("textarea").last();
await answer.fill("我负责过一个留存项目，留存从31%提升到37%，同时做了对照组。");
await page.getByRole("button", { name: /提交回答/ }).click();
await page.waitForTimeout(22000);
await page.screenshot({ path: "shots/v7-acceptance/interviewer-ai-390.png", fullPage: false });

console.log("ERRORS", JSON.stringify(errors));
await browser.close();
