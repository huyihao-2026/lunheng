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

await page.goto(`${BASE}/training/topic`, { waitUntil: "networkidle" });
await page.waitForTimeout(1000);
await page.screenshot({ path: "shots/topic-preview.png", fullPage: false });
console.log("preview", page.url());

await page.getByRole("button", { name: "开始陈述" }).first().click();
await page.waitForURL(/\/training\/topic\?session=/, { timeout: 30000 });
await page.waitForTimeout(1000);
await page.screenshot({ path: "shots/topic-prep.png", fullPage: false });

await page.getByRole("button", { name: "开始陈述" }).first().click();
await page.waitForTimeout(600);
const textarea = page.getByPlaceholder("开始陈述后，你的话会出现在这里；识别不准可以直接改。");
await textarea.fill("我认为 AI 能替我们记住一切，反而让学习更重要。因为记忆只是学习的入口，判断和使用才是目的。比如医学生背下所有药品说明，不等于会诊断。其次，AI 的记忆是别人的总结，你如果不理解，就无法判断它什么时候错。当然，我承认查资料的速度很重要，但那是工具效率，不是学习本身。所以我的结论是：AI 可以替我们记住，但不能替我们理解。");
await page.screenshot({ path: "shots/topic-statement.png", fullPage: false });
await page.getByRole("button", { name: /结束并评分/ }).click();
await page.waitForURL("**/sessions/**", { timeout: 30000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: "shots/topic-report.png", fullPage: false });
console.log("report", page.url());

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
