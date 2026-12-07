import { chromium } from "@playwright/test";

const BASE = "http://localhost:3001";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.getByRole("button", { name: /开始这 15 分钟/ }).first().click();
await page.waitForURL("**/training/**", { timeout: 30000 });
const startRetell = page.getByRole("button", { name: /我已理解，开始复述/ });
await startRetell.waitFor({ timeout: 10000 });
await startRetell.click();
await page.getByRole("button", { name: "文字输入" }).waitFor({ timeout: 10000 });
await page.getByRole("button", { name: "文字输入" }).click();
await page.locator("textarea").fill(
  "程序正义不是只看结果公不公平，而是看这个结果是怎么产生的。第一，规则要事先公开；第二，双方都有机会陈述；第三，裁判不能有自己的利益。比如分蛋糕，让切的人最后拿，他自然会切得公平。代价是程序更慢、更贵，但它能让分歧不必靠力气解决。",
);
await page.getByRole("button", { name: /提交，生成复盘/ }).click();
await page.waitForURL("**/sessions/**", { timeout: 90000 });
await page.waitForTimeout(1200);
const text = await page.locator("main").innerText();
console.log("REPORT_URL", page.url());
console.log("AI_BADGE", text.includes("AI 复盘"));
console.log("HAS_SUMMARY", text.includes("收尾") || text.includes("结构") || text.includes("例子"));
await page.screenshot({ path: "shots/v7-acceptance/judge-ai-1440.png" });
console.log("ERRORS", JSON.stringify(errors));
await browser.close();
