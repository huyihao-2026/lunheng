import { chromium } from "@playwright/test";
const browser = await chromium.launch({ executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
await page.goto("http://localhost:3000/login");
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice");
await page.goto("http://localhost:3000/english/vocabulary", { waitUntil: "networkidle" });
console.log((await page.locator("body").innerText()).slice(0, 400));
await browser.close();
