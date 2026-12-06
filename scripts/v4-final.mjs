import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = "shots/v4-acceptance";
fs.mkdirSync(OUT, { recursive: true });

const ROUTES = [
  ["practice", "/practice"],
  ["training", "/training"],
  ["topic", "/training/topic"],
  ["concept", "/training/procedural-justice"],
  ["simulation", "/simulation"],
  ["vocabulary", "/english/vocabulary"],
  ["shadowing", "/english/shadowing"],
  ["knowledge", "/knowledge"],
  ["leaderboard", "/leaderboard"],
  ["profile", "/profile"],
  ["report", "/sessions/s_demo_report"],
];

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--disable-gpu", "--hide-scrollbars"],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(`${page.url()} :: ${message.text()}`);
});
page.on("pageerror", (error) => errors.push(`${page.url()} :: ${error.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

const report = [];

for (const [name, path] of ROUTES) {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);
    const metrics = await page.evaluate(() => {
      const overflow = [...document.querySelectorAll("body *")]
        .filter((element) => {
          const style = getComputedStyle(element);
          if (style.position === "fixed" || style.display === "none") return false;
          const rect = element.getBoundingClientRect();
          return rect.right > window.innerWidth + 2 || rect.left < -2;
        })
        .slice(0, 8)
        .map((element) => ({
          tag: element.tagName,
          cls: String(element.className).slice(0, 80),
          right: Math.round(element.getBoundingClientRect().right),
        }));
      const tooSmall = [...document.querySelectorAll("p,span,a,button,label,li,td,th")]
        .filter((element) => {
          const text = (element.textContent ?? "").trim();
          if (!text || text.length < 2) return false;
          if (element.closest(".label-caps,[class*='label-caps']")) return false;
          const style = getComputedStyle(element);
          return parseFloat(style.fontSize) < 15.5;
        })
        .slice(0, 10)
        .map((element) => ({
          tag: element.tagName,
          cls: String(element.className).slice(0, 60),
          size: getComputedStyle(element).fontSize,
          text: (element.textContent ?? "").trim().slice(0, 30),
        }));
      return {
        title: document.title,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        overflow,
        tooSmall,
      };
    });
    await page.screenshot({
      path: `${OUT}/${name}-${width}.png`,
      fullPage: false,
    });
    report.push({ name, width, url: page.url().replace(BASE, ""), ...metrics });
  }
}

await browser.close();
fs.writeFileSync(`${OUT}/final-report.json`, JSON.stringify({ report, errors }, null, 2));
console.log(JSON.stringify({ pages: report.length, errors, issues: report.filter((item) => item.overflow.length || item.tooSmall.length) }, null, 2));
