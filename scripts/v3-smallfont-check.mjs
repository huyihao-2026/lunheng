import { chromium } from "@playwright/test";

const BASE = "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/login`, { waitUntil: "load" });
await page.getByRole("button", { name: /直接体验演示账号/ }).first().click();
await page.waitForURL("**/practice");

const out = {};
for (const path of ["/practice", "/knowledge", "/profile", "/english/vocabulary"]) {
  await page.goto(`${BASE}${path}`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  out[path] = await page.evaluate(() => {
    const rows = [];
    document.querySelectorAll("main *").forEach((el) => {
      if (el.childElementCount !== 0) return;
      const text = (el.textContent || "").trim();
      if (!text) return;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 13) {
        rows.push({
          fs,
          text: text.slice(0, 40),
          cls: (el.className || "").toString().slice(0, 90),
          tag: el.tagName,
        });
      }
    });
    return rows.slice(0, 12);
  });
}
console.log(JSON.stringify(out, null, 2));
await browser.close();
