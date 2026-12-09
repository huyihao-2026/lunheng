import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
fs.mkdirSync("shots/v11", { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu", "--hide-scrollbars"],
});
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

await page.goto(`${BASE}/training`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);
await page.screenshot({ path: "shots/v11/mobile-390-training.png", fullPage: true });
console.log("training", page.url(), await page.locator("h1").first().textContent(), "height", await page.evaluate(() => document.body.scrollHeight));

await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle" });
const start = page.getByRole("button", { name: "开始这场" }).first();
if (await start.count()) {
  await start.click();
  await page.waitForURL("**/simulation/**", { timeout: 30000 });
  await page.waitForTimeout(1400);
  const metrics = await page.evaluate(() => {
    const ta = document.querySelector("textarea");
    const submit = Array.from(document.querySelectorAll("button")).find((b) => b.textContent?.includes("提交回答"));
    const mic = document.querySelector('button[aria-label="开始录音"]');
    const tab = document.querySelector('nav[aria-label="底部导航"]');
    const rect = (el) => el ? (() => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), height: Math.round(r.height) }; })() : null;
    return { ta: rect(ta), submit: rect(submit), mic: rect(mic), tab: rect(tab), scrollWidth: document.documentElement.scrollWidth, bodyHeight: document.body.scrollHeight, vh: innerHeight };
  });
  console.log("simulation metrics", JSON.stringify(metrics));
  await page.screenshot({ path: "shots/v11/mobile-390-simulation.png", fullPage: true });
} else {
  console.log("simulation start not found");
}

fs.writeFileSync("shots/v11/audit-errors.json", JSON.stringify(errors, null, 2));
console.log("errors", errors.length, errors.slice(0, 5));
await browser.close();
