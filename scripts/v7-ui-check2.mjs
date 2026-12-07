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

await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
const settingsText = await page.locator("main").innerText();
console.log("AI_STATUS", settingsText.includes("DeepSeek 已连接"));
await page.screenshot({ path: "shots/v7-acceptance/settings-ai-1440.png" });

await page.goto(`${BASE}/english/shadowing`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /手动输入/ }).click();
await page.locator("textarea").fill("Could you walk me through how you got there?");
await page.getByRole("button", { name: /用这段文字评分/ }).click();
await page.waitForTimeout(5000);
const tutorText = await page.locator("main").innerText();
const tutorSection = tutorText.split("TUTOR / 这遍怎么改")[1]?.split("NEXT /")[0] ?? "";
console.log("TUTOR_SECTION", JSON.stringify(tutorSection.trim().slice(0, 220)));
await page.screenshot({ path: "shots/v7-acceptance/tutor-ai-1440.png" });

await page.goto(`${BASE}/knowledge/procedural-justice`, { waitUntil: "networkidle" });
const input = page.getByPlaceholder(/问你的资料/);
await input.fill("程序正义和结果公平有什么区别？");
await page.getByRole("button", { name: "提问" }).click();
await page.waitForTimeout(5000);
const knowledgeText = await page.locator("main").innerText();
console.log("LIBRARIAN_UI_AI", knowledgeText.includes("AI 综合"));
console.log("LIBRARIAN_UI_CITE", knowledgeText.includes("基于你的"));
await page.screenshot({ path: "shots/v7-acceptance/librarian-ai-1440.png" });

console.log("ERRORS", JSON.stringify(errors));
await browser.close();
