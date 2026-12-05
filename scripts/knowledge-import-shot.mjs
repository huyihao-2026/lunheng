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

await page.goto(`${BASE}/knowledge/import`, { waitUntil: "networkidle" });
await page.getByPlaceholder("例如：罗尔斯《正义论》笔记").fill("程序正义的三个条件（导入测试）");
await page.getByPlaceholder("把论文笔记、课程笔记或文章正文粘贴到这里……").fill(
  "程序正义的三个条件是：规则事先公开；当事人有机会陈述；裁判者回避自己的利益。缺一条，程序就退化成仪式。\n\n分蛋糕的例子：让切的人最后拿，没有人被要求无私，但结果不得不公平。代价是它更慢、更贵。",
);
await page.getByRole("button", { name: "导入并建立索引" }).click();
await page.waitForURL("**/knowledge/notes/**", { timeout: 30000 });
await page.waitForTimeout(900);
await page.screenshot({ path: "shots/knowledge-note-detail.png", fullPage: false });
console.log("note", page.url());

const ask = page.getByPlaceholder("问你的资料：这个概念怎么讲清楚？").first();
await ask.fill("程序正义的三个条件是什么？");
await ask.press("Enter");
await page.waitForSelector("text=基于你的", { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(700);
await page.screenshot({ path: "shots/knowledge-note-ask.png", fullPage: false });

await page.goto(`${BASE}/knowledge/new`, { waitUntil: "networkidle" });
await page.getByPlaceholder("例如：奥卡姆剃刀").fill("测试概念：表达成本");
await page.getByPlaceholder("Occam's Razor").fill("Expression Cost");
await page.getByPlaceholder("若无必要，勿增实体。").fill("表达成本是听众为了理解一句话所付出的注意力与推理负担。");
await page.getByPlaceholder("用你自己的话解释这个概念，不要贴百科。").fill("表达成本不是说话者说了多少，而是听者要花多少力气才能接住。句子越长、指代越模糊，成本越高。");
await page.getByRole("button", { name: "创建概念" }).click();
await page.waitForURL("**/knowledge/custom-**", { timeout: 30000 });
await page.waitForTimeout(700);
await page.screenshot({ path: "shots/knowledge-custom.png", fullPage: false });
console.log("custom", page.url());

console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
