import { chromium } from "@playwright/test";

const BASE = "http://localhost:3001";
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
await page.waitForTimeout(5000);

const practiceText = await page.locator("main").innerText();
console.log("PRACTICE_HAS_AI", /AI 选题|规则选题|规则回退/.test(practiceText));
console.log("PRACTICE_REASON", practiceText.split("\n").find((line) => line.includes("优先") || line.includes("掌握") || line.includes("复习")) ?? "");
await page.screenshot({ path: "shots/v7-acceptance/practice-ai-1440.png" });

const start = page.getByRole("button", { name: /开始这 15 分钟/ }).first();
if (await start.count()) {
  await start.click();
  await page.waitForURL("**/training/**", { timeout: 30000 });
  await page.waitForTimeout(5000);
  const trainingText = await page.locator("main").innerText();
  console.log("COACH_CARD", trainingText.includes("COACH"));
  console.log("COACH_MARKER", trainingText.split("\n").find((line) => line === "AI" || line === "规则" || line === "规则回退") ?? "");
  await page.screenshot({ path: "shots/v7-acceptance/coach-ai-1440.png" });
}

await page.goto(`${BASE}/english/shadowing`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /手动输入/ }).click();
const sentence = "Could you walk me through how you got there?";
await page.locator("textarea").fill(sentence);
await page.getByRole("button", { name: /用这段文字评分/ }).click();
await page.waitForTimeout(6000);
const shadowText = await page.locator("main").innerText();
console.log("TUTOR_CARD", shadowText.includes("TUTOR"));
console.log("TUTOR_AI", shadowText.includes("AI"));
await page.screenshot({ path: "shots/v7-acceptance/tutor-ai-1440.png" });

const librarian = await page.evaluate(async () => {
  const response = await fetch("/api/knowledge/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: "程序正义和结果公平有什么区别？" }),
  });
  return { status: response.status, body: await response.json() };
});
console.log("LIBRARIAN", JSON.stringify({ status: librarian.status, provider: librarian.body.provider, mode: librarian.body.mode, citations: librarian.body.citations?.length, answer: String(librarian.body.answer).slice(0, 120) }));

console.log("ERRORS", JSON.stringify(errors));
await browser.close();
