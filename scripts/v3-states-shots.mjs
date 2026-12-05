/**
 * 交互状态截图：404、加载骨架屏。
 * 用法：node scripts/v3-states-shots.mjs [输出目录]
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = process.argv[2] ?? "shots/v3-m4";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

// 404
await page.goto(`${BASE}/this-page-does-not-exist`, { waitUntil: "networkidle" });
await page.waitForTimeout(500);
await page.screenshot({ path: `${OUT}/not-found-1440.png` });

// 登录后：拦截 RSC 请求，让 loading.tsx 有可见时间
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /演示/ }).click();
await page.waitForURL("**/practice", { timeout: 40000 });
await page.waitForTimeout(600);

let delayed = 0;
await page.route("**/*", async (route) => {
  const req = route.request();
  if (req.headers()["rsc"] === "1" && delayed < 6) {
    delayed += 1;
    await new Promise((resolve) => setTimeout(resolve, 6000));
  }
  await route.continue();
});

await page.getByRole("link", { name: /知识库/ }).first().click();
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT}/loading-skeleton-1440.png` });
const skeletonSeen = await page.locator("text=正在加载页面").count();
await page.waitForTimeout(6000);

await browser.close();
console.log(JSON.stringify({ delayed, skeletonSeen, errors }, null, 2));
