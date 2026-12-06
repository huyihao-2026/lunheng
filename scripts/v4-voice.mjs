import { chromium } from "@playwright/test";
import { parseArgs } from "node:util";
import { mkdirSync } from "node:fs";

const { values } = parseArgs({ options: { base: { type: "string", default: "http://localhost:3001" } } });
const BASE = values.base;
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
mkdirSync("shots/v4-acceptance", { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    "--autoplay-policy=no-user-gesture-required",
  ],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  permissions: ["microphone"],
});
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(`PAGEERROR ${e.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.goto(`${BASE}/practice`, { waitUntil: "networkidle" });
const start = page.getByRole("button", { name: /开始这 15 分钟/ });
if (await start.count()) {
  await start.click();
  await page.waitForURL("**/training/**", { timeout: 30000 });
}
await page.getByRole("button", { name: /我已理解，开始复述/ }).click();
await page.waitForTimeout(400);
const mic = page.getByRole("button", { name: "开始录音" });
await mic.click();
await page.waitForTimeout(1800);
const recordingText = await page.locator("[aria-live=polite]").first().innerText();
await page.waitForTimeout(2400);
await page.screenshot({ path: "shots/v4-acceptance/voice-recording-1440.png", fullPage: false });
const stop = page.getByRole("button", { name: "停止录音", exact: true });
await stop.click();
await page.waitForTimeout(1600);
const recordedText = await page.locator("[aria-live=polite]").first().innerText();
const audioCount = await page.locator("audio[aria-label=试听本次录音]").count();
const audioSrc = audioCount ? await page.locator("audio[aria-label=试听本次录音]").getAttribute("src") : null;
await page.screenshot({ path: "shots/v4-acceptance/voice-recorded-1440.png", fullPage: false });
console.log(JSON.stringify({ recordingText, recordedText, audioCount, audioSrc, errors }, null, 2));

// text fallback remains usable
await page.getByRole("button", { name: "文字输入" }).click();
await page.locator("#transcript").fill("程序正义不是只看结果是否公平，而是看这个结果是怎么产生的。规则是否公开，双方有没有机会陈述，裁判有没有回避自己的利益。");
await page.getByRole("button", { name: "提交，生成复盘" }).click();
await page.waitForURL("**/sessions/**", { timeout: 60000 });
console.log("REPORT", page.url());
console.log("ERRORS", JSON.stringify(errors, null, 2));
await browser.close();
