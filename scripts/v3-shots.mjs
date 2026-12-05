/**
 * V3 快速截图：Demo 登录后逐页截图（1440 + 390）。
 * 用法：node scripts/v3-shots.mjs [输出目录] [页面1,页面2,...]
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = process.argv[2] ?? "shots/v3-tmp";
const PAGES = (process.argv[3] ?? "/,/login,/practice,/training,/simulation,/english/vocabulary,/knowledge,/leaderboard,/profile").split(",");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));

// 1) 未登录页
for (const path of ["/", "/login", "/register"]) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/public-${path.replace(/\W+/g, "") || "root"}-1440.png` });
  console.log("shot", path);
}

// 2) 演示账号直进
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
const demoBtn = page.getByRole("button", { name: /演示/ }).first();
if ((await demoBtn.count()) > 0) {
  await demoBtn.click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30000 }).catch(() => {});
}
await page.waitForTimeout(800);
console.log("after demo url", page.url());

for (const path of PAGES.filter((p) => !["/", "/login", "/register"].includes(p))) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const slug = path.replace(/\W+/g, "-").replace(/^-|-$/g, "");
  await page.screenshot({ path: `${OUT}/app-${slug}-1440.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/app-${slug}-390.png`, fullPage: false });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(300);
  console.log("shot", path);
}

await browser.close();
console.log("ERRORS", errors.length, JSON.stringify(errors.slice(0, 6), null, 2));
