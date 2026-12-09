import { chromium } from "@playwright/test";

const BASE = process.argv[2] || "https://lunheng-gateway.pages.dev";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--disable-gpu", "--hide-scrollbars"],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle", timeout: 60000 });
await page.getByRole("button", { name: /直接体验演示账号|进入演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 60000 });
await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle", timeout: 60000 });
await page.getByRole("button", { name: "开始这场" }).first().click();
await page.waitForURL("**/simulation/**", { timeout: 30000 });
const id = page.url().split("/simulation/")[1].split("?")[0];

const result = await page.evaluate(async (sessionId) => {
  const response = await fetch(`/api/simulation/sessions/${sessionId}/turn`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      answer: "我负责过一个留存项目。我们把新用户引导从五步改成三步，两周后次日留存从31%提升到37%，同时对照了同期活动。",
      durationSec: 35,
      pauses: [],
    }),
  });
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let firstDeltaAt = 0;
  const started = Date.now();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    if (!firstDeltaAt && text.includes('"type":"delta"')) firstDeltaAt = Date.now() - started;
  }
  const events = text.split("\n\n").filter(Boolean).map((line) => line.replace(/^data: /, ""));
  const parsed = events.map((e) => { try { return JSON.parse(e); } catch { return null; } }).filter(Boolean);
  const doneEvent = parsed.find((e) => e.type === "done");
  return {
    status: response.status,
    contentType: response.headers.get("content-type"),
    eventCount: parsed.length,
    firstDeltaMs: firstDeltaAt,
    provider: doneEvent?.provider,
    prefix: doneEvent?.message?.text?.slice(0, 60),
  };
}, id);

console.log(JSON.stringify({ id, ...result, errors }));
await browser.close();
