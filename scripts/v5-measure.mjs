import { chromium } from "@playwright/test";
const BASE = process.env.BASE_URL ?? "http://localhost:3001";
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
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const out = [];
for (const [name, path] of pages) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice");
  if (path !== "/practice") await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({
    h: document.documentElement.scrollHeight,
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    header: document.querySelector("header")?.getBoundingClientRect().height ?? 0,
    tab: document.querySelector("nav[aria-label='移动导航']")?.getBoundingClientRect().height ?? 0,
  }));
  out.push({ name, ...m });
  await page.close();
}
console.log(JSON.stringify(out, null, 2));
await browser.close();
