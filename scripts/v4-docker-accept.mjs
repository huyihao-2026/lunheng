import { chromium } from "@playwright/test";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://localhost:3000/login", { waitUntil: "networkidle" });
await page.screenshot({ path: "shots/v4-acceptance/v4-docker-login.png" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.waitForTimeout(700);
await page.screenshot({ path: "shots/v4-acceptance/v4-docker-practice.png" });
const practiceText = await page.locator("body").innerText();
await page.goto("http://localhost:3000/knowledge", { waitUntil: "networkidle" });
await page.waitForTimeout(500);
const knowledgeText = await page.locator("body").innerText();
await page.screenshot({ path: "shots/v4-acceptance/v4-docker-knowledge.png" });
console.log(JSON.stringify({
  practice: practiceText.includes("今天只练这 15 分钟"),
  knowledge360: knowledgeText.includes("360 个概念"),
  errors,
}, null, 2));
await browser.close();
