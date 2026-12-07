import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = "shots/v5-acceptance";
const PREFIX = process.env.AUDIT_PREFIX ?? "before";
fs.mkdirSync(OUT, { recursive: true });

const pages = [
  ["practice", "/practice"],
  ["profile", "/profile"],
  ["settings", "/settings"],
  ["knowledge", "/knowledge"],
  ["leaderboard", "/leaderboard"],
  ["simulation", "/simulation"],
  ["training", "/training"],
  ["topic", "/training/topic"],
  ["vocabulary", "/english/vocabulary"],
  ["shadowing", "/english/shadowing"],
];

const browser =
  process.env.BROWSER === "edge"
    ? await chromium.launch({ channel: "msedge", headless: true })
    : await chromium.launch({
        executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
        headless: true,
      });

const results = [];
for (const [name, path] of pages) {
  for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 800 }, { width: 430, height: 932 }]) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (res) => { if (res.status() === 404) errors.push(`404 ${res.url()}`); });

    await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
    const demo = page.getByRole("button", { name: /直接体验演示账号/ });
    if (await demo.count()) {
      await demo.click();
      await page.waitForURL("**/practice", { timeout: 30000 });
    }
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);

    const metrics = await page.evaluate(() => {
      const header = document.querySelector("header");
      const tab = document.querySelector('nav[aria-label="移动端导航"]');
      const tabs = tab ? [...tab.querySelectorAll("a")] : [];
      return {
        url: location.pathname + location.search,
        bodyHeight: document.body.scrollHeight,
        docHeight: document.documentElement.scrollHeight,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        headerHeight: header ? Math.round(header.getBoundingClientRect().height) : 0,
        tabHeight: tab ? Math.round(tab.getBoundingClientRect().height) : 0,
        tabWidths: tabs.map((a) => Math.round(a.getBoundingClientRect().width)),
        tabLabels: tabs.map((a) => a.textContent?.trim() ?? ""),
        bottomOverlap: (() => {
          if (!tab) return 0;
          const tabTop = tab.getBoundingClientRect().top;
          const last = document.querySelector("main")?.lastElementChild;
          if (!last) return 0;
          return Math.max(0, Math.round(last.getBoundingClientRect().bottom - tabTop));
        })(),
      };
    });
    results.push({ name, viewport: `${viewport.width}x${viewport.height}`, ...metrics, errors });
    if (viewport.width === 390) {
      await page.screenshot({ path: `${OUT}/${PREFIX}-${name}-390.png`, fullPage: false });
      await page.screenshot({ path: `${OUT}/${PREFIX}-${name}-390-full.png`, fullPage: true });
    }
    await context.close();
  }
}
await browser.close();
fs.writeFileSync(`${OUT}/audit-${PREFIX}.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
