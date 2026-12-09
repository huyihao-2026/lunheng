import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3003";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu"],
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("DEP0169")) errors.push(m.text());
});
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

const runs = [];
for (let i = 0; i < 10; i++) {
  const started = Date.now();
  const res = await page.goto(`${BASE}/training`, { waitUntil: "domcontentloaded" });
  await page.locator("h1").first().waitFor({ timeout: 10000 });
  runs.push({ status: res?.status() ?? 0, ms: Date.now() - started, height: await page.evaluate(() => document.body.scrollHeight) });
}
const ok = runs.every((r) => r.status === 200 && r.ms < 3000);
console.log(JSON.stringify({ runs, ok, errors }));
await browser.close();
process.exit(ok && errors.length === 0 ? 0 : 1);
