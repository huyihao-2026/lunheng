import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3003";
const sizes = [
  { name: "390", width: 390, height: 844 },
  { name: "360", width: 360, height: 800 },
  { name: "430", width: 430, height: 932 },
];
fs.mkdirSync("shots/v11", { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu", "--hide-scrollbars"],
});
const all = [];
for (const size of sizes) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("DEP0169")) errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice", { timeout: 30000 });

  const t0 = Date.now();
  await page.goto(`${BASE}/training`, { waitUntil: "domcontentloaded" });
  const h1 = page.locator("h1").first();
  await h1.waitFor({ timeout: 10000 });
  const trainingMs = Date.now() - t0;
  const training = await page.evaluate(() => ({
    height: document.body.scrollHeight,
    scrollWidth: document.documentElement.scrollWidth,
    h1: document.querySelector("h1")?.textContent ?? "",
  }));
  await page.screenshot({ path: `shots/v11/mobile-${size.name}-training.png`, fullPage: true });

  await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "开始这场" }).first().click();
  await page.waitForURL("**/simulation/**", { timeout: 30000 });
  await page.waitForTimeout(900);

  const rect = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      top: Math.round(r.top + scrollY),
      bottom: Math.round(r.bottom + scrollY),
      left: Math.round(r.left),
      right: Math.round(r.right),
      width: Math.round(r.width),
      height: Math.round(r.height),
    };
  };
  const metrics = await page.evaluate(() => {
    const visible = (el) => el && el.getBoundingClientRect().width > 0;
    const ta = document.querySelector("textarea");
    const submit = Array.from(document.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "提交" && visible(b),
    ) ?? Array.from(document.querySelectorAll("button")).find((b) => b.textContent?.includes("提交回答") && visible(b));
    const mic = document.querySelector('button[aria-label="开始录音"]');
    const tab = document.querySelector('nav[aria-label="底部导航"]');
    const rr = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        top: Math.round(r.top + scrollY),
        bottom: Math.round(r.bottom + scrollY),
        left: Math.round(r.left),
        right: Math.round(r.right),
        width: Math.round(r.width),
        height: Math.round(r.height),
      };
    };
    return {
      ta: rr(ta),
      submit: rr(submit),
      mic: rr(mic),
      tab: rr(tab),
      scrollWidth: document.documentElement.scrollWidth,
      bodyHeight: document.body.scrollHeight,
      vh: innerHeight,
    };
  });
  await page.screenshot({ path: `shots/v11/mobile-${size.name}-simulation.png`, fullPage: true });
  const tabOverlap = metrics.tab && metrics.submit ? metrics.submit.bottom > metrics.tab.top : null;
  const inputOk = metrics.ta ? metrics.ta.width >= 220 : false;
  all.push({ size: size.name, trainingMs, training, simulation: metrics, tabOverlap, inputOk, errors });
  await context.close();
}
await browser.close();
fs.writeFileSync("shots/v11/mobile-audit.json", JSON.stringify(all, null, 2));
for (const row of all) console.log(JSON.stringify(row));
