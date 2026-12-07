import { chromium } from "@playwright/test";

const BASE = "http://localhost:3003";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));

await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).click();
await page.waitForURL("**/practice", { timeout: 30000 });
const practice = await page.locator("main").innerText();
console.log("practice-rule", practice.includes("规则") && !practice.includes("AI 选题"));

const knowledge = await page.evaluate(async () => {
  const response = await fetch("/api/knowledge/ask", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: "程序正义和结果公平有什么区别？" }),
  });
  return { status: response.status, json: await response.json() };
});
console.log("librarian", knowledge.status, knowledge.json.provider, knowledge.json.mode);

const tutor = await page.evaluate(async () => {
  const response = await fetch("/api/english/tutor", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      sentenceId: 1,
      transcript: "Could you walk me through how you got there?",
      scores: { accuracy: 88, stress: 76, fluency: 84 },
    }),
  });
  return { status: response.status, json: await response.json() };
});
console.log("tutor", tutor.status, tutor.json.provider);

await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
const settings = await page.locator("main").innerText();
console.log("settings-offline", settings.includes("未连接") || settings.includes("规则模式"));

await page.goto(`${BASE}/practice`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /开始这 15 分钟/ }).first().click();
await page.waitForURL("**/training/**", { timeout: 30000 });
const startRetell = page.getByRole("button", { name: /我已理解，开始复述/ });
await startRetell.waitFor({ timeout: 10000 });
await startRetell.click();
await page.waitForTimeout(500);
const training = await page.locator("main").innerText();
console.log("coach-rule", training.includes("COACH") && training.includes("规则"));

console.log("ERRORS", JSON.stringify(errors));
await browser.close();
