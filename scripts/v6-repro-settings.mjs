import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
const errors = [];
page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console: ${msg.text()}`); });
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
const responses = [];
page.on("response", (r) => { if (r.url().includes("/settings")) responses.push({ status: r.status(), url: r.url() }); });

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice");
await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
await page.waitForTimeout(400);
await page.screenshot({ path: "shots/v6-acceptance/before-settings-dirty-390.png", fullPage: false });
await page.getByRole("button", { name: /保存设置/ }).first().click();
await page.waitForTimeout(1800);
const after = await page.evaluate(() => ({
  url: location.href,
  title: document.title,
  bodyText: document.body.innerText.slice(0, 500),
  hasErrorBoundary: Boolean(document.querySelector("next-error")),
  buttons: [...document.querySelectorAll("button")].map((b) => b.textContent?.trim()).slice(0, 10),
}));
await page.screenshot({ path: "shots/v6-acceptance/before-settings-dirty-after-390.png", fullPage: false });
console.log(JSON.stringify({ responses, errors, after }, null, 2));
await browser.close();
