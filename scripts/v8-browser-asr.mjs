import { chromium } from "@playwright/test";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const AUDIO = path.resolve("shots/v8-asr-20s-trim.wav");

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: [
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    `--use-file-for-fake-audio-capture=${AUDIO}`,
    "--autoplay-policy=no-user-gesture-required",
  ],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["microphone"] });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript(() => {
  // Core V8 acceptance: no Web Speech API at all.
  for (const key of ["SpeechRecognition", "webkitSpeechRecognition"]) {
    try { Object.defineProperty(window, key, { value: undefined, configurable: true }); } catch { /* noop */ }
  }
});

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.getByRole("button", { name: /开始这 15 分钟/ }).first().click();
await page.waitForURL("**/training/**", { timeout: 30000 });
await page.getByRole("button", { name: /我已理解，开始复述/ }).click();
await page.getByRole("button", { name: "开始录音" }).click();
console.log("recording started");
await page.waitForTimeout(21000);
const recording = await page.locator('[aria-label="实时音量"]').isVisible();
await page.screenshot({ path: "shots/v8-acceptance/recording-20s-1440.png", fullPage: false });
await page.getByRole("button", { name: "停止录音", exact: true }).click();
console.log("stopped", { recording });

const textarea = page.locator("textarea").first();
let text = "";
const start = Date.now();
while (Date.now() - start < 120000) {
  text = (await textarea.inputValue()).trim();
  const done = await page.getByText(/转写完成|已使用分块转写/).count();
  if (text.length >= 10 && done) break;
  await page.waitForTimeout(1500);
}
console.log("transcript", text.length, text.slice(0, 100));
await page.screenshot({ path: "shots/v8-acceptance/transcribed-20s-1440.png", fullPage: false });
if (text.length < 10) throw new Error("transcript too short");
await page.getByRole("button", { name: /提交，生成复盘/ }).click();
await page.waitForURL("**/sessions/**", { timeout: 90000 });
await page.waitForTimeout(800);
await page.screenshot({ path: "shots/v8-acceptance/report-20s-1440.png", fullPage: false });
console.log("report", page.url());
console.log("ERRORS", JSON.stringify(errors));
await browser.close();
