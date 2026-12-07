import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const OUT = "shots/v6-acceptance";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const results = [];
const errors = [];

const paths = [
  ["practice", "/practice", "开始这 15 分钟"],
  ["topic", "/training/topic", "开始陈述"],
  ["vocabulary", "/english/vocabulary", "认识"],
  ["settings", "/settings", "保存设置"],
  ["profile", "/profile", "保存修改"],
  ["knowledge", "/knowledge", "加载更多"],
  ["simulation", "/simulation", "开始这场"],
  ["training", "/training", "从今日练习开始"],
  ["leaderboard", "/leaderboard", null],
  ["shadowing", "/english/shadowing", "跟读这句"],
];

for (const [width, height] of [[390, 844], [360, 800], [430, 932]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${width}:${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`${width}:${e.message}`));
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice");
  for (const [name, path, ctaText] of paths) {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const data = await page.evaluate((ctaText) => {
      const h1 = document.querySelector("h1");
      const candidates = ctaText
        ? [...document.querySelectorAll("button,a")].filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              el.textContent?.includes(ctaText) &&
              r.width > 0 &&
              r.height > 0 &&
              r.top >= 0 &&
              r.bottom <= window.innerHeight + 1
            );
          })
        : [];
      const inFixed = (el) => {
        let node = el;
        while (node) {
          if (getComputedStyle(node).position === "fixed") return true;
          node = node.parentElement;
        }
        return false;
      };
      const cta = candidates.find(inFixed) ?? candidates[0] ?? null;
      const tabbar = document.querySelector("nav[aria-label='移动端导航']");
      const h1Style = h1 ? getComputedStyle(h1) : null;
      const rect = cta?.getBoundingClientRect();
      const tabRect = tabbar?.getBoundingClientRect();
      return {
        bodyHeight: document.body.scrollHeight,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        h1Size: h1Style ? parseFloat(h1Style.fontSize) : null,
        h1Height: h1 ? Math.round(h1.getBoundingClientRect().height) : null,
        ctaTop: rect ? Math.round(rect.top) : null,
        ctaBottom: rect ? Math.round(rect.bottom) : null,
        tabTop: tabRect ? Math.round(tabRect.top) : null,
      };
    }, ctaText);
    const record = { width, name, ...data };
    results.push(record);
    await page.screenshot({ path: `${OUT}/mobile-${name}-${width}.png`, fullPage: true });
  }
  await context.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/audit-v6.json`, JSON.stringify({ results, errors }, null, 2));
console.log(JSON.stringify({ errors: errors.length, rows: results }, null, 2));
