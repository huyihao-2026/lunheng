import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3003";
const SHOTS = path.join(process.cwd(), "shots", "v12");
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});

await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
await page.getByRole("button", { name: /体验演示账号/ }).click({ noWaitAfter: true });
await page.waitForURL("**/practice**", { timeout: 90_000 });

const health = await context.request.get(`${BASE}/api/asr/health`);
const healthBody = await health.json().catch(() => null);

const files = [
  ["normal-zh", "tests/fixtures/asr-zh-20s.wav"],
  ["silence-11s", "shots/asr-silence-11s.wav"],
  ["empty-1s", "shots/v12-asr-empty-1s.wav"],
];
const results = [];
for (const [name, rel] of files) {
  const started = Date.now();
  const res = await context.request.post(`${BASE}/api/asr`, {
    multipart: {
      audio: {
        name: `${name}.wav`,
        mimeType: "audio/wav",
        buffer: fs.readFileSync(path.join(process.cwd(), rel)),
      },
      language: "zh",
    },
    timeout: 90_000,
  });
  const body = await res.json().catch(async () => ({ raw: await res.text() }));
  results.push({ name, status: res.status(), elapsedMs: Date.now() - started, body });
}

const oversizedStarted = Date.now();
const oversized = await context.request.post(`${BASE}/api/asr`, {
  multipart: {
    audio: {
      name: "too-large.wav",
      mimeType: "audio/wav",
      buffer: Buffer.alloc(26 * 1024 * 1024, 1),
    },
    language: "zh",
  },
  timeout: 120_000,
});
results.push({
  name: "oversized-26mb",
  status: oversized.status(),
  elapsedMs: Date.now() - oversizedStarted,
  body: await oversized.json().catch(async () => ({ raw: (await oversized.text()).slice(0, 200) })),
});

await page.goto(`${BASE}/settings`, { waitUntil: "networkidle", timeout: 90_000 });
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(SHOTS, "settings-health-1440.png") });

const output = { health: { status: health.status(), body: healthBody }, results, errors };
fs.writeFileSync(path.join(SHOTS, "asr-results.json"), JSON.stringify(output, null, 2));
console.log(JSON.stringify(output, null, 2));
await browser.close();
