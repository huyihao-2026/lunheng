import { chromium } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3003";
const SHOTS = "shots/v12";
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const errors = [];
const makePage = async (viewport = { width: 1440, height: 900 }) => {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      !message.text().includes("DEP0169") &&
      !message.text().includes("net::ERR_FAILED") // deliberately aborted in the review-failure probe
    ) {
      errors.push(`console: ${message.text()}`);
    }
  });
  return { context, page };
};
const loginDemo = async (page) => {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.getByRole("button", { name: /体验演示账号/ }).click({ noWaitAfter: true, timeout: 120_000 });
  await page.waitForURL("**/practice**", { timeout: 120_000 });
  await page.waitForTimeout(800);
};
const nextWord = async (page) => page.locator("h2").first().innerText().catch(() => "<none>");

const result = {};

// 1. Leaderboard: 8 visible rows, demo season, badges, demo rank 6.
{
  const { context, page } = await makePage();
  await loginDemo(page);
  await page.goto(`${BASE}/leaderboard`, { waitUntil: "networkidle", timeout: 90_000 });
  await page.waitForTimeout(500);
  const heading = await page.locator("h1").first().innerText();
  const rows = await page.locator("main .rounded-inner").filter({ hasText: /连续 \d+ 天/ }).count();
  const body = await page.locator("main").innerText();
  const fullBody = await page.locator("body").innerText();
  result.leaderboard = {
    heading,
    rows,
    hasDemoBanner: fullBody.includes("演示赛季 · 以下均为演示学员"),
    hasBadges: body.includes("本季前 8") && body.includes("全勤 30 天"),
    hasDemoScore: heading.includes("第 6 名") && body.includes("812"),
    scores: [...body.matchAll(/(\d{3})\s*分/g)].slice(0, 8).map((m) => Number(m[1])),
  };
  await page.screenshot({ path: `${SHOTS}/leaderboard-demo-1440.png` });
  await context.close();
}

// 2. Vocabulary: 10 sequential reviews + 5 rapid clicks.
{
  const { context, page } = await makePage();
  await loginDemo(page);
  let posts = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/english/vocabulary")) posts += 1;
  });
  await page.goto(`${BASE}/english/vocabulary`, { waitUntil: "networkidle", timeout: 90_000 });
  const before = await nextWord(page);
  const sequence = [before];
  for (let i = 0; i < 10; i += 1) {
    const button = page.locator("button:visible").filter({ hasText: "认识" }).last();
    await button.click({ timeout: 15_000 });
    await page.waitForTimeout(700);
    sequence.push(await nextWord(page));
  }
  const afterTen = await nextWord(page);
  const tenBody = await page.locator("main").innerText();
  await page.screenshot({ path: `${SHOTS}/vocab-10-clicks-1440.png` });
  result.vocabSequential = {
    before,
    afterTen,
    uniqueWords: new Set(sequence).size,
    posts,
    crashed: /这一页没能加载|Application error|Something went wrong/.test(tenBody),
    daily: tenBody.match(/今日已学\s*(\d+)/)?.[1] ?? null,
  };

  const beforeRapid = await nextWord(page);
  await page.evaluate(() => {
    const buttons = [...document.querySelectorAll("button")].filter(
      (button) => button.textContent?.trim() === "认识" && button.offsetParent !== null,
    );
    const target = buttons[buttons.length - 1];
    if (!target) return;
    for (let i = 0; i < 5; i += 1) target.click();
  });
  await page.waitForTimeout(2500);
  const rapidBody = await page.locator("main").innerText();
  result.vocabRapid = {
    beforeRapid,
    afterRapid: await nextWord(page),
    posts,
    postsForRapid: posts - (result.vocabSequential.posts ?? 0),
    crashed: /这一页没能加载|Application error|Something went wrong/.test(rapidBody),
  };
  await page.screenshot({ path: `${SHOTS}/vocab-rapid-5-1440.png` });
  await context.close();
}

// 3. New user sees real empty leaderboard.
{
  const { context, page } = await makePage();
  const email = `v12${Date.now()}@lunheng.app`;
  await page.goto(`${BASE}/register`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.fill("#name", "V12 空态");
  await page.fill("#email", email);
  await page.fill("#password", "Audit2026!");
  await page.getByRole("button", { name: "创建账号" }).click();
  await page.waitForURL("**/onboarding", { timeout: 90_000 });
  await page.getByRole("button", { name: /把话说清楚/ }).click();
  await page.getByRole("button", { name: /继续/ }).click();
  await page.getByRole("button", { name: /继续/ }).click();
  await page.getByRole("button", { name: /开始今天的/ }).click();
  await page.waitForURL("**/practice**", { timeout: 90_000 });
  await page.goto(`${BASE}/leaderboard`, { waitUntil: "networkidle", timeout: 90_000 });
  const body = await page.locator("main").innerText();
  result.newUserLeaderboard = {
    empty: body.includes("还没有真实学习者") && body.includes("未上榜"),
    noFakeDemo: !body.includes("440") && !body.includes("第 128 名"),
  };
  await page.screenshot({ path: `${SHOTS}/leaderboard-new-1440.png` });
  await context.close();
}

// 4. Mobile simulation: persistent ASR provider/model/status, composer visible.
{
  const { context, page } = await makePage({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto(`${BASE}/simulation`, { waitUntil: "networkidle", timeout: 90_000 });
  await page.getByRole("button", { name: /开始这场/ }).first().click({ timeout: 60_000 });
  await page.waitForURL(/\/simulation\/[^/]+$/, { timeout: 90_000 });
  await page.waitForTimeout(1200);
  const statusText = await page.locator('[role="status"]').first().innerText().catch(() => "");
  const submit = await page.getByRole("button", { name: /^提交$/ }).boundingBox().catch(() => null);
  const input = await page.locator("textarea:visible").first().boundingBox().catch(() => null);
  result.simulation390 = {
    statusText,
    hasProvider: /whisper|workers-ai|mock/i.test(statusText),
    hasLatency: /\d+ms/.test(statusText),
    inputWidth: input?.width ?? 0,
    submitVisible: Boolean(submit),
    pageHeight: await page.evaluate(() => document.documentElement.scrollHeight),
    errors,
  };
  await page.screenshot({ path: `${SHOTS}/simulation-390-status.png`, fullPage: true });
  await context.close();
}

// 5. Action failure fallback: abort POST, preserve UI and show retry.
{
  const { context, page } = await makePage();
  await loginDemo(page);
  await page.goto(`${BASE}/english/vocabulary`, { waitUntil: "networkidle", timeout: 90_000 });
  await page.route("**/english/vocabulary", (route) =>
    route.request().method() === "POST" ? route.abort("failed") : route.continue(),
  );
  const before = await nextWord(page);
  await page.locator("button:visible").filter({ hasText: "认识" }).last().click({ timeout: 15_000 });
  await page.waitForTimeout(1800);
  const body = await page.locator("main").innerText();
  result.vocabFailure = {
    before,
    after: await nextWord(page),
    toast: body.includes("网络连接中断") || body.includes("保存失败") || body.includes("进度已回滚"),
    crashed: /这一页没能加载|Application error/.test(body),
  };
  await page.screenshot({ path: `${SHOTS}/vocab-action-failure-1440.png` });
  await context.close();
}

result.health = await fetch(`${BASE}/api/asr/health`).then(async (response) => ({ status: response.status, body: await response.json() }));
result.errors = errors;
console.log(JSON.stringify(result, null, 2));
fs.writeFileSync(`${SHOTS}/verify.json`, JSON.stringify(result, null, 2));
await browser.close();
