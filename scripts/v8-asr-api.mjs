import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = "http://localhost:3001";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const context = await browser.newContext();
const page = await context.newPage();
await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
const buffer = fs.readFileSync("shots/v8-asr-20s.wav");
const started = Date.now();
const res = await context.request.post(`${BASE}/api/asr`, {
  multipart: {
    audio: { name: "v8-asr-20s.wav", mimeType: "audio/wav", buffer },
    language: "zh",
  },
  timeout: 120000,
});
console.log("status", res.status(), "ms", Date.now() - started);
const body = await res.json();
console.log(JSON.stringify({ ...body, text: String(body.text ?? "").slice(0, 120) }, null, 2));
await browser.close();
