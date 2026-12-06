import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = "shots/v4-acceptance";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`console ${page.url()}: ${m.text()}`);
});
page.on("pageerror", (e) => errors.push(`pageerror ${page.url()}: ${e.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

const trigger = page.getByRole("button", { name: /外观与主题/ });
await trigger.click();
await page.waitForTimeout(300);
const panel = page.locator("#theme-panel");
const metrics = await panel.evaluate((el) => {
  const r = el.getBoundingClientRect();
  return {
    x: r.x,
    y: r.y,
    width: r.width,
    height: r.height,
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    overflowY: getComputedStyle(el).overflowY,
    cards: el.querySelectorAll(".theme-card").length,
    body: document.body.getBoundingClientRect().toJSON(),
  };
});
const themeCards = await panel.locator(".theme-card").evaluateAll((els) =>
  els.map((el) => ({ title: el.getAttribute("title"), pressed: el.getAttribute("aria-pressed") })),
);
await page.screenshot({ path: `${OUT}/baseline-theme-panel.png` });
await page.keyboard.press("Escape");

const routes = [
  "/",
  "/login",
  "/register",
  "/practice",
  "/training",
  "/training/topic",
  "/training/procedural-justice",
  "/simulation",
  "/knowledge",
  "/knowledge/procedural-justice",
  "/knowledge/new",
  "/english/vocabulary",
  "/english/shadowing",
  "/leaderboard",
  "/profile",
  "/settings",
  "/sessions/s_demo_report",
];

const results = [];
for (const route of routes) {
  const before = errors.length;
  const res = await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(700);
  results.push({
    route,
    status: res?.status() ?? 0,
    finalUrl: page.url().replace(BASE, ""),
    title: await page.title(),
    h1: (await page.locator("h1").first().textContent().catch(() => ""))?.trim() ?? "",
    errors: errors.slice(before),
  });
}

const exportRes = await context.request.get(`${BASE}/api/account/export`, { timeout: 20000 }).catch((e) => ({ error: String(e) }));
const exportInfo =
  "status" in exportRes
    ? {
        status: exportRes.status(),
        contentType: exportRes.headers()["content-type"],
        disposition: exportRes.headers()["content-disposition"],
      }
    : exportRes;

const report = { base: BASE, panel: metrics, themeCards, routes: results, export: exportInfo, errors };
fs.writeFileSync(`${OUT}/audit.json`, JSON.stringify(report, null, 2), "utf8");
console.log(JSON.stringify({ panel: metrics, themes: themeCards.length, routes: results.map((r) => [r.route, r.status, r.finalUrl, r.title]), export: exportInfo, errors }, null, 2));
await browser.close();
