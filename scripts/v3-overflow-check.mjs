import { chromium } from "@playwright/test";

const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto("http://localhost:3000/login", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).first().click();
await page.waitForURL("**/practice");
await page.goto("http://localhost:3000/knowledge", { waitUntil: "networkidle" });

const info = await page.evaluate(() => {
  const list = document.querySelector("div.space-y-2\\.5");
  const rows = Array.from(list ? list.children : []).map((el) => ({
    tag: el.tagName,
    w: Math.round(el.getBoundingClientRect().width),
    sw: el.scrollWidth,
    text: (el.textContent || "").trim().slice(0, 40),
  }));
  const wide = Array.from(document.querySelectorAll("body *"))
    .filter((el) => el.getBoundingClientRect().width > 400)
    .slice(0, 10)
    .map((el) => ({
      tag: el.tagName,
      cls: (el.className || "").toString().slice(0, 70),
      w: Math.round(el.getBoundingClientRect().width),
      text: (el.textContent || "").trim().slice(0, 40),
    }));
  return { rows, wide };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
