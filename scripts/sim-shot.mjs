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
await page.getByRole("button", { name: "进入演示账号" }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle" });
await page.waitForTimeout(1000);
await page.screenshot({ path: "shots/simulation-setup.png", fullPage: false });
console.log("setup", page.url());

await page.getByRole("button", { name: "以这个场景开始" }).first().click();
await page.waitForURL(/\/simulation\/[a-zA-Z0-9]+/, { timeout: 30000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: "shots/simulation-room.png", fullPage: false });
console.log("room", page.url());

const box = page.getByPlaceholder("输入你的回答，或点左侧麦克风说话");
await box.fill("我在上一家公司负责过一个留存项目。我们发现新用户第二天留存只有 31%，于是把新手引导从五步砍到三步，两周后次日留存提升到 37%。这个改动主要影响首次体验，活动因素我们也做了对照。");
await page.getByRole("button", { name: "提交回答" }).click();
await page.waitForFunction(() => !document.body.innerText.includes("正在听"), null, { timeout: 5000 }).catch(() => {});
await page.waitForTimeout(2600);
await page.screenshot({ path: "shots/simulation-room-2.png", fullPage: false });
console.log("answered", page.url());

await page.getByRole("button", { name: /结束面试/ }).click();
await page.waitForURL("**/sessions/**", { timeout: 30000 });
await page.waitForTimeout(1400);
await page.screenshot({ path: "shots/simulation-report.png", fullPage: false });
console.log("report", page.url());

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
