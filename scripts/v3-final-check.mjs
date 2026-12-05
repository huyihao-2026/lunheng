/**
 * V3 最终自检：把「十项改造」里可自动验证的点跑一遍，输出 JSON。
 * 用法：node scripts/v3-final-check.mjs
 * 前置：生产或开发服务器已在 http://localhost:3000 运行。
 */
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const result = { errors: [] };

const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => result.errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") result.errors.push(m.text());
});

// 1) 默认纯白 + 主题名
await page.goto(`${BASE}/`, { waitUntil: "load" });
await page.waitForTimeout(400);
result.theme = await page.evaluate(() => {
  const cs = getComputedStyle(document.body);
  const html = document.documentElement;
  return {
    htmlTheme: html.dataset.theme,
    htmlTone: html.dataset.tone,
    bodyBg: cs.backgroundColor,
    colorScheme: cs.colorScheme,
  };
});
result.landing = await page.evaluate(() => {
  const text = document.body.innerText;
  return {
    hasFakeCard: /TODAY'S PRACTICE|第 12 次|82 分|下次只改一件事/.test(text),
    h1: document.querySelector("h1")?.innerText.replace(/\s+/g, " ").trim() ?? "",
    demoButton: !!Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("直接体验演示账号"),
    ),
    demoLinksToLogin: Array.from(document.querySelectorAll("a")).some(
      (a) => a.textContent?.includes("演示") && a.getAttribute("href") === "/login",
    ),
  };
});

// 2) 落地页演示按钮 → 直接进 /practice（URL 不经过 /login）
const demoCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const demo = await demoCtx.newPage();
await demo.goto(`${BASE}/`, { waitUntil: "load" });
await demo.getByRole("button", { name: /直接体验演示账号/ }).first().click();
await demo.waitForURL("**/practice", { timeout: 30000 });
const urls = [];
demo.on("framenavigated", (f) => {
  if (f === demo.mainFrame()) urls.push(f.url());
});
result.demoEntry = {
  finalUrl: demo.url().replace(BASE, ""),
  greeting: (await demo.locator("h1").first().innerText()).replace(/\s+/g, " ").trim(),
};
await demo.waitForTimeout(300);

// 3) 导航与日期标签
result.nav = await demo.evaluate(() => {
  const labels = Array.from(document.querySelectorAll("nav a")).map((a) => a.textContent?.trim());
  const top = document.body.innerText.slice(0, 400);
  return {
    labels,
    hasWeekNumber: /第\s*\d+\s*周/.test(document.body.innerText),
    dateLine: (top.match(/[A-Z]{3}\s*·\s*\d{2}\/\d{2}/) ?? [""])[0],
  };
});

// 4) 主题面板（宽度 / 行数 / 单列）
await demo.getByRole("button", { name: /外观与主题/ }).first().click();
await demo.locator("#theme-panel").waitFor({ state: "visible" });
result.themePanel = await demo.evaluate(() => {
  const panel = document.querySelector("#theme-panel");
  const rows = Array.from(document.querySelectorAll("#theme-panel [data-theme-row]"));
  const rect = panel.getBoundingClientRect();
  return {
    width: Math.round(rect.width),
    rows: rows.length,
    rowWidths: [...new Set(rows.map((r) => Math.round(r.getBoundingClientRect().width)))],
    rowHeights: [...new Set(rows.map((r) => Math.round(r.getBoundingClientRect().height)))],
    thumb: Math.round(document.querySelector("#theme-panel [data-theme-row] img, #theme-panel [data-theme-row] span")?.getBoundingClientRect().width ?? 0),
    activeLabel: rows.find((r) => r.getAttribute("aria-pressed") === "true")?.innerText.split("\n")[0],
  };
});
await demo.keyboard.press("Escape");

// 5) 字体下限抽查：正文/导航/按钮
result.typography = await demo.evaluate(() => {
  const px = (sel) => {
    const el = document.querySelector(sel);
    return el ? parseFloat(getComputedStyle(el).fontSize) : null;
  };
  return {
    navLink: px("nav a"),
    primaryButton: px("button.btn-primary, a.btn-primary"),
    bodyText: px("p"),
    minRenderedFont: Math.min(
      ...Array.from(document.querySelectorAll("main *"))
        .filter((el) => el.childElementCount === 0 && el.textContent?.trim())
        .map((el) => parseFloat(getComputedStyle(el).fontSize))
        .filter((n) => Number.isFinite(n)),
    ),
  };
});

// 6) 关键页面可用性（状态码）
result.pages = {};
for (const path of ["/practice", "/training", "/simulation", "/english/vocabulary", "/english/shadowing", "/knowledge", "/leaderboard", "/profile"]) {
  const res = await demo.goto(`${BASE}${path}`, { waitUntil: "load" });
  result.pages[path] = res?.status() ?? null;
}

// 7) 深色主题：切换后 tone 与正文对比度
await demo.getByRole("button", { name: /外观与主题/ }).first().click();
await demo.locator('#theme-panel [data-theme-row="bamboo"]').click();
await demo.waitForTimeout(500);
result.dark = await demo.evaluate(() => {
  const html = document.documentElement;
  const cs = getComputedStyle(document.body);
  return { theme: html.dataset.theme, tone: html.dataset.tone, color: cs.color, scheme: cs.colorScheme };
});

// 8) 源码级检查（静态）
const css = readFileSync("app/globals.css", "utf8");
const practiceSrc = readFileSync("app/(app)/practice/page.tsx", "utf8");
const navSrc = readFileSync("components/shell/nav-config.ts", "utf8");
result.static = {
  reducedMotion: /prefers-reduced-motion: reduce/.test(css),
  skeleton: /\.skeleton/.test(css),
  pageEnter: /@keyframes page-in/.test(css),
  darkPhotoFilter: /saturate\(0\.78\) brightness\(0\.68\) contrast\(0\.96\)/.test(css),
  themePanel440: /width:\s*440px/.test(css),
  isoWeekRemoved: !/isoWeek/.test(practiceSrc),
  navToday: /label:\s*"今日"/.test(navSrc),
};

await browser.close();
console.log(JSON.stringify(result, null, 2));
