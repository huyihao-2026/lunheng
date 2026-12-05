import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice");
await page.getByRole("button", { name: /开始这 15 分钟/ }).first().click();
await page.waitForURL("**/training/**");
await page.waitForTimeout(800);

await page.getByPlaceholder(/别抄原文/).fill("程序正义关心的不是结果公不公平，而是这个结果是怎么来的。规则事先公开，双方都有机会陈述，裁判回避自己的利益。比如两个人分蛋糕，让切的人最后拿。没有人被要求无私，但结果不得不公平。它的代价是更慢、更贵，但能让分歧不必靠力气解决。");
await page.waitForTimeout(300);
await page.getByRole("button", { name: /我已理解，开始复述/ }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: "shots/training-record.png", fullPage: false });

await page.getByRole("button", { name: "文字输入" }).click();
await page.getByPlaceholder(/例如：程序正义/).fill("程序正义关心的不是结果公不公平，而是这个结果是怎么来的。就是规则要事先公开，双方都能说话，裁判不能有私利。比如说两个人分一块蛋糕，让切的人最后拿，这个制度就让自私的人不得不公平。然后它的代价是更慢、更贵，但是能让分歧不必靠力气解决。所以我的结论是，程序正义不是万能的，但在结果无法达成一致的时候，它是唯一还能让人服气的办法。");
await page.getByRole("button", { name: /提交，生成复盘/ }).click();
await page.waitForURL("**/sessions/**", { timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: "shots/report-new.png", fullPage: false });
console.log("new report", page.url());
console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
