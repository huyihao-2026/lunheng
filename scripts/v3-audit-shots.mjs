/**
 * V3 审计/验收截图脚本。
 * 用法：node scripts/v3-audit-shots.mjs [输出目录] [新用户邮箱后缀]
 * 默认：shots/v3-before
 */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = process.argv[2] ?? "shots/v3-before";
const stamp = process.argv[3] ?? Date.now().toString().slice(-8);
const email = `v3audit${stamp}@lunheng.app`;
const PASSWORD = "Audit2026!";

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--disable-gpu", "--hide-scrollbars"],
});

const errors = [];
const report = { email, shots: [], errors };

function watch(page) {
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
}

async function shot(page, name, width, height) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(450);
  const path = `${OUT}/${name}-${width}.png`;
  await page.screenshot({ path, fullPage: false });
  report.shots.push(path);
  console.log("shot", path, page.url());
}

// ---------- 公开页 ----------
const pub = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const pubPage = await pub.newPage();
watch(pubPage);
await pubPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
await shot(pubPage, "landing", 1440, 900);
await shot(pubPage, "landing", 390, 844);
await pubPage.goto(`${BASE}/login`, { waitUntil: "networkidle" });
await shot(pubPage, "login", 1440, 900);
await shot(pubPage, "login", 390, 844);
await pubPage.goto(`${BASE}/register`, { waitUntil: "networkidle" });
await shot(pubPage, "register", 1440, 900);
await pub.close();

// ---------- Demo 账号 ----------
const demoCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const demo = await demoCtx.newPage();
watch(demo);
await demo.goto(`${BASE}/login`, { waitUntil: "networkidle" });
const demoBtn = demo.getByRole("button", { name: /演示/ });
await demoBtn.click();
await demo.waitForURL("**/practice", { timeout: 40000 });
await demo.waitForTimeout(800);
for (const [name, path] of [
  ["demo-practice", "/practice"],
  ["demo-training", "/training"],
  ["demo-simulation", "/simulation"],
  ["demo-vocabulary", "/english/vocabulary"],
  ["demo-shadowing", "/english/shadowing"],
  ["demo-knowledge", "/knowledge"],
  ["demo-leaderboard", "/leaderboard"],
  ["demo-profile", "/profile"],
]) {
  await demo.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await shot(demo, name, 1440, 900);
  await shot(demo, name, 390, 844);
}
await demoCtx.close();

// ---------- 新注册用户 ----------
const newCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await newCtx.newPage();
watch(page);
await page.goto(`${BASE}/register`, { waitUntil: "networkidle" });
await page.fill("#name", "审计新用户");
await page.fill("#email", email);
await page.fill("#password", PASSWORD);
await page.getByRole("button", { name: "创建账号" }).click();
await page.waitForURL("**/onboarding", { timeout: 40000 });
await page.getByRole("button", { name: /把话说清楚/ }).click();
await page.getByRole("button", { name: /继续/ }).click();
await page.getByRole("button", { name: /继续/ }).click();
await page.getByRole("button", { name: /开始今天的/ }).click();
await page.waitForURL("**/practice**", { timeout: 40000 });
await page.waitForTimeout(900);

for (const [name, path] of [
  ["new-practice", "/practice"],
  ["new-training", "/training"],
  ["new-simulation", "/simulation"],
  ["new-vocabulary", "/english/vocabulary"],
  ["new-shadowing", "/english/shadowing"],
  ["new-knowledge", "/knowledge"],
  ["new-leaderboard", "/leaderboard"],
  ["new-profile", "/profile"],
]) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await shot(page, name, 1440, 900);
  await shot(page, name, 390, 844);
}
await newCtx.close();

await browser.close();
writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 2));
console.log("EMAIL", email);
console.log("SHOTS", report.shots.length);
console.log("ERRORS", JSON.stringify([...new Set(errors)].slice(0, 20), null, 2));
