import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
fs.mkdirSync("shots/v6-acceptance", { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console: ${msg.text()}`); });
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice");
await page.waitForTimeout(500);

const ctaPages = [
  ["practice", "/practice", /开始这 15 分钟/],
  ["topic", "/training/topic", /开始陈述/],
  ["vocabulary", "/english/vocabulary", /开始测试/],
  ["settings", "/settings", /保存设置/],
];
const metrics = [];
for (const [name, path, ctaName] of ctaPages) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  const data = await page.evaluate(() => {
    const h1 = document.querySelector("h1");
    const h1Rect = h1?.getBoundingClientRect();
    return {
      h1: h1?.textContent?.trim().slice(0, 40) ?? null,
      h1Font: h1 ? getComputedStyle(h1).fontSize : null,
      h1Height: h1Rect ? Math.round(h1Rect.height) : null,
      h1Top: h1Rect ? Math.round(h1Rect.top) : null,
      titleLines: h1Rect && h1 ? Math.round(h1Rect.height / parseFloat(getComputedStyle(h1).lineHeight || "1")) : null,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      bodyHeight: document.body.scrollHeight,
    };
  });
  const cta = page.getByRole("button", { name: ctaName }).first();
  const box = (await cta.count()) ? await cta.boundingBox() : null;
  metrics.push({ name, ...data, cta: box ? { top: Math.round(box.y), bottom: Math.round(box.y + box.height) } : null });
  await page.screenshot({ path: `shots/v6-acceptance/before-${name}-390.png`, fullPage: false });
}

await page.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
await page.screenshot({ path: "shots/v6-acceptance/before-profile-390.png", fullPage: false });
const save = page.getByRole("button", { name: /保存修改/ });
await save.click();
await page.waitForTimeout(900);
const profileAfter = await page.evaluate(() => ({
  url: location.href,
  button: [...document.querySelectorAll("button")].map((b) => ({ text: b.textContent?.trim(), disabled: b.disabled, busy: b.getAttribute("aria-busy") })).find((b) => b.text?.includes("保存")),
  banners: [...document.querySelectorAll('[role="status"],[role="alert"]')].map((n) => n.textContent?.trim()),
  toasts: [...document.querySelectorAll("[data-sonner-toast]")].map((n) => n.textContent?.trim()),
}));
await page.waitForTimeout(4200);
const profileLate = await page.evaluate(() => ({
  url: location.href,
  button: [...document.querySelectorAll("button")].map((b) => ({ text: b.textContent?.trim(), disabled: b.disabled, busy: b.getAttribute("aria-busy") })).find((b) => b.text?.includes("保存")),
  banners: [...document.querySelectorAll('[role="status"],[role="alert"]')].map((n) => n.textContent?.trim()),
  toasts: [...document.querySelectorAll("[data-sonner-toast]")].map((n) => n.textContent?.trim()),
}));
await page.screenshot({ path: "shots/v6-acceptance/before-profile-after-390.png", fullPage: false });

console.log(JSON.stringify({ metrics, profileAfter, profileLate, errors }, null, 2));
await browser.close();
