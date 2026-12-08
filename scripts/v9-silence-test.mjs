import { chromium } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const VIEWPORT_WIDTH = Number(process.env.VIEWPORT_WIDTH ?? 1440);
const VIEWPORT_HEIGHT = Number(process.env.VIEWPORT_HEIGHT ?? 900);
const SHOT_SUFFIX = process.env.SHOT_SUFFIX ?? "1440";
const AUDIO = path.resolve("shots/asr-silence-11s.wav");
if (!fs.existsSync(AUDIO)) throw new Error(`missing fixture ${AUDIO}`);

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
const context = await browser.newContext({ viewport: { width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT }, permissions: ["microphone"] });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript(() => {
  for (const key of ["SpeechRecognition", "webkitSpeechRecognition"]) {
    try { Object.defineProperty(window, key, { value: undefined, configurable: true }); } catch { /* noop */ }
  }
});

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.getByRole("button", { name: /开始这 15 分钟/ }).first().click();
await page.waitForURL("**/training/**", { timeout: 30000 });
await page.getByRole("button", { name: /我已理解，开始复述/ }).click();
await page.getByRole("button", { name: "开始录音" }).click();
await page.waitForTimeout(12000);
await page.screenshot({ path: `shots/v9-asr/silence-recording-${SHOT_SUFFIX}.png`, fullPage: false });
await page.getByRole("button", { name: "停止录音", exact: true }).click();

const noSpeech = page.getByText(/没有检测到人声|没有识别到有效语音|请检查输入设备/).first();
await noSpeech.waitFor({ timeout: 30000 });
const textarea = page.locator("textarea").first();
const text = (await textarea.inputValue()).trim();
const body = await page.locator("body").innerText();
if (/我只想要你和我一起去/.test(body)) throw new Error("silence hallucination leaked to UI");
if (/转写完成/.test(body)) throw new Error("silence incorrectly reported as transcribed");
if (await page.getByRole("button", { name: /提交，生成复盘/ }).isEnabled()) throw new Error("silence submit should be disabled");
await page.screenshot({ path: `shots/v9-asr/silence-blocked-${SHOT_SUFFIX}.png`, fullPage: false });
console.log("silence blocked", { textLength: text.length });

await page.getByRole("button", { name: "文字输入", exact: true }).click();
await page.locator("textarea").first().fill("今天我想用文字说明程序正义：规则公开、双方可以陈述、裁判中立。");
await page.getByRole("button", { name: /提交，生成复盘/ }).click();
await page.waitForURL("**/sessions/**", { timeout: 60000 });
await page.waitForTimeout(1000);
await page.screenshot({ path: `shots/v9-asr/silence-text-fallback-${SHOT_SUFFIX}.png`, fullPage: false });
console.log("fallback report", page.url());
console.log("ERRORS", JSON.stringify(errors));
await browser.close();
