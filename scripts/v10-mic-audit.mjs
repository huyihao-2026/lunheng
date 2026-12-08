/**
 * V10 麦克风审计脚本：用“数字静音”输入设备复现 peak=0% 的误导文案。
 *
 * 用法：
 *   node scripts/v10-mic-audit.mjs                 # 默认静音设备
 *   AUDIO=shots/asr-speech.wav node scripts/v10-mic-audit.mjs   # 有声设备对照
 *
 * 输出：shots/v10/*.png + stdout 的 JSON 证据。
 */
import { chromium } from "@playwright/test";
import path from "node:path";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const AUDIO = path.resolve(process.env.AUDIO ?? "shots/asr-silence-11s.wav");
const TAG = process.env.TAG ?? (process.env.AUDIO ? "speech" : "silent");
const RECORD_MS = Number(process.env.RECORD_MS ?? 8000);
const OUT = path.resolve("shots/v10");

if (!fs.existsSync(AUDIO)) throw new Error(`missing audio fixture: ${AUDIO}`);
fs.mkdirSync(OUT, { recursive: true });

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
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });

await page.getByRole("button", { name: /开始这 15 分钟/ }).first().click();
await page.waitForURL("**/training/**", { timeout: 30000 });
await page.waitForLoadState("networkidle");

const devices = await page.evaluate(async () => {
  const list = await navigator.mediaDevices.enumerateDevices();
  return list
    .filter((d) => d.kind === "audioinput")
    .map((d) => ({ deviceId: d.deviceId.slice(-8), label: d.label }));
});

await page.getByRole("button", { name: /我已理解，开始复述/ }).click();
await page.waitForTimeout(500);

const recordBtn = page.getByRole("button", { name: "开始录音", exact: true });
await recordBtn.click();
await page.waitForTimeout(RECORD_MS);

const recordingShot = path.join(OUT, `mic-${TAG}-recording.png`);
await page.screenshot({ path: recordingShot, fullPage: false });

const statsWhileRecording = await page.evaluate(() => {
  const text = document.body.innerText;
  const pick = (re) => text.match(re)?.[1] ?? null;
  return {
    elapsed: pick(/已录\s*([0-9.]+)s/),
    voiced: pick(/人声\s*([0-9.]+)s/),
    peakPercent: pick(/输入峰值\s*(\d+)%/),
    skipped: pick(/已跳过静音\s*(\d+)\s*段/),
    hasDeviceSilentCopy: text.includes("当前麦克风没有输入信号"),
    hasNoSpeechCopy: text.includes("没有检测到人声"),
    body: text,
  };
});

await page.getByRole("button", { name: "停止录音", exact: true }).click();
await page.waitForTimeout(6000);

const finalShot = path.join(OUT, `mic-${TAG}-after-stop.png`);
await page.screenshot({ path: finalShot, fullPage: false });

const afterStop = await page.evaluate(() => {
  const text = document.body.innerText;
  return {
    hasDeviceSilentCopy: text.includes("当前麦克风没有输入信号"),
    hasNoSpeechCopy: text.includes("没有检测到人声"),
    hasTranscribed: text.includes("转写完成"),
    submitDisabled: (() => {
      const btn = [...document.querySelectorAll("button")].find((b) => b.textContent?.includes("提交，生成复盘"));
      return btn ? btn.disabled : null;
    })(),
    body: text,
  };
});

const result = {
  tag: TAG,
  audio: AUDIO,
  recordMs: RECORD_MS,
  devices,
  statsWhileRecording: {
    elapsed: statsWhileRecording.elapsed,
    voiced: statsWhileRecording.voiced,
    peakPercent: statsWhileRecording.peakPercent,
    skipped: statsWhileRecording.skipped,
    hasDeviceSilentCopy: statsWhileRecording.hasDeviceSilentCopy,
    hasNoSpeechCopy: statsWhileRecording.hasNoSpeechCopy,
  },
  afterStop: {
    hasDeviceSilentCopy: afterStop.hasDeviceSilentCopy,
    hasNoSpeechCopy: afterStop.hasNoSpeechCopy,
    hasTranscribed: afterStop.hasTranscribed,
    submitDisabled: afterStop.submitDisabled,
  },
  screenshots: [recordingShot, finalShot],
  consoleErrors: errors,
};

console.log(JSON.stringify(result, null, 2));
fs.writeFileSync(path.join(OUT, `mic-${TAG}-evidence.json`), JSON.stringify({ ...result, body: afterStop.body }, null, 2));

await context.close();
await browser.close();
