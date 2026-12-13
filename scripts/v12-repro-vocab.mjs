import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
fs.mkdirSync("shots/v12", { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`console: ${m.text()}`);
});
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.waitForTimeout(1000);
await page.getByRole("button", { name: /体验演示账号/ }).click({ noWaitAfter: true, timeout: 120000 });
await page.waitForTimeout(8000);
console.log("after demo login", page.url(), (await page.locator("body").innerText()).slice(0, 180).replace(/\n/g, " | "));
await page.goto(`${BASE}/english/vocabulary`, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.waitForTimeout(2000);
const heading = await page.locator("h1").first().innerText().catch(() => "<none>");
console.log("vocab loaded", heading);
if (heading.includes("没能加载")) {
  console.log("BODY", (await page.locator("body").innerText()).slice(0, 600));
  console.log("ERRORS", JSON.stringify(errors));
  await page.screenshot({ path: "shots/v12/repro-vocab-page-error.png", fullPage: false });
  await browser.close();
  process.exit(0);
}
if (heading === "<none>") {
  console.log("URL", page.url());
  console.log("BODY", (await page.locator("body").innerText()).slice(0, 800));
  console.log("ERRORS", JSON.stringify(errors));
  await page.screenshot({ path: "shots/v12/repro-vocab-unknown.png", fullPage: false });
  await browser.close();
  process.exit(0);
}
console.log("word", await page.locator("h2").first().innerText());
console.log("nextStatus", await page.getByText(/选择后自动进入下一个词/).count());

const clickQuality = async (name) => {
  const button = page.locator("button:visible").filter({ hasText: name }).last();
  console.log(`clicking ${name}: visible=${await button.isVisible().catch(() => false)}`);
  await button.click({ timeout: 5000 }).catch((e) => errors.push(`click ${name}: ${e.message}`));
  await page.waitForTimeout(1500);
  console.log(`after ${name}`, {
    url: page.url(),
    h1: await page.locator("h1").first().innerText().catch(() => "<none>"),
    h2: await page.locator("h2").first().innerText().catch(() => "<none>"),
    body: (await page.locator("body").innerText()).slice(0, 120).replace(/\n/g, " | "),
    errors,
  });
  await page.screenshot({ path: `shots/v12/repro-vocab-${name}.png`, fullPage: false });
};

await clickQuality("认识");
await clickQuality("模糊");
await clickQuality("不认识");
console.log("ERRORS", JSON.stringify(errors));
await browser.close();
