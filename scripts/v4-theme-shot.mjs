import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--disable-gpu", "--hide-scrollbars"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.waitForTimeout(800);
await page.screenshot({ path: "shots/v4-acceptance/practice-1440.png" });

await page.getByRole("button", { name: /外观与主题/ }).click();
await page.waitForTimeout(400);
const panel = page.locator("#theme-panel");
const metrics = await panel.evaluate((el) => {
  const rows = [...el.querySelectorAll("[data-theme-row]")].filter((n) => n instanceof HTMLElement);
  return {
    rect: el.getBoundingClientRect().toJSON(),
    scrollHeight: el.scrollHeight,
    clientHeight: el.clientHeight,
    innerScrollHeight: el.querySelector(".theme-panel-scroll")?.scrollHeight,
    innerClientHeight: el.querySelector(".theme-panel-scroll")?.clientHeight,
    rows: rows.length,
    rowHeights: rows.map((r) => Math.round(r.getBoundingClientRect().height)),
    visibleRows: rows.filter((r) => {
      const b = r.getBoundingClientRect();
      const p = el.getBoundingClientRect();
      return b.top >= p.top && b.bottom <= p.bottom;
    }).length,
  };
});
console.log(JSON.stringify({ metrics, errors }, null, 2));
await page.screenshot({ path: "shots/v4-acceptance/theme-panel-1440.png" });

await page.mouse.move(1100, 500);
await page.mouse.wheel(0, 140);
await page.waitForTimeout(450);
console.log("after wheel", await page.locator("html").getAttribute("data-theme"));
await page.screenshot({ path: "shots/v4-acceptance/theme-panel-wheel.png" });
await page.keyboard.press("Escape");

await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(300);
await page.screenshot({ path: "shots/v4-acceptance/practice-390.png" });
await page.getByRole("button", { name: /外观与主题/ }).click();
await page.waitForTimeout(350);
const mobile = await page.locator("#theme-panel").evaluate((el) => ({
  rect: el.getBoundingClientRect().toJSON(),
  scrollWidth: el.scrollWidth,
  clientWidth: el.clientWidth,
  scrollHeight: el.scrollHeight,
  rows: el.querySelectorAll("[data-theme-row]").length,
}));
console.log("mobile", JSON.stringify(mobile));
await page.screenshot({ path: "shots/v4-acceptance/theme-panel-390.png" });
await browser.close();
