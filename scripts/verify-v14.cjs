const { chromium } = require("@playwright/test");
const fs = require("fs");

const BASE = process.env.VERIFY_BASE || "http://127.0.0.1:3001";
const OUT = process.env.VERIFY_OUT || "shots/v14";
fs.mkdirSync(OUT, { recursive: true });

async function loginDemo(page) {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  const demo = page.getByRole("button", { name: /直接体验演示账号/ }).first();
  await demo.click();
  await page.waitForURL(/\/practice/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
}

async function checkText(page, label) {
  const body = await page.locator("body").innerText();
  const banned = [
    "怎么练",
    "四种练法",
    "为什么是论衡",
    "一次训练长什么样",
    "值得读满 15 分钟",
    "把面试，提前经历一遍",
    "今天不贪多",
    "今天的概念",
    "RETENTION /",
    "TODAY / 今日进度",
    "WORDFORM /",
    "开始第一次训练",
    "今天只练 15 分钟",
  ];
  const found = banned.filter((text) => body.includes(text));
  console.log(label, "bannedFound=", JSON.stringify(found));
}

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  });

  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const d = await desktop.newPage();
  const errors = [];
  d.on("pageerror", (error) => errors.push(error.message));
  d.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await d.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await checkText(d, "landing");
  await d.screenshot({ path: `${OUT}/landing-desktop.png`, fullPage: false });
  await d.goto(`${BASE}/register`, { waitUntil: "networkidle" });
  await d.screenshot({ path: `${OUT}/register-desktop.png` });
  await loginDemo(d);
  for (const [path, name] of [
    ["/practice", "practice-desktop"],
    ["/training", "training-desktop"],
    ["/simulation", "simulation-desktop"],
    ["/knowledge", "knowledge-desktop"],
    ["/english/vocabulary", "vocabulary-desktop"],
  ]) {
    await d.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await checkText(d, name);
    await d.screenshot({ path: `${OUT}/${name}.png` });
  }
  console.log("desktopErrors", JSON.stringify(errors));

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const m = await mobile.newPage();
  const mobileErrors = [];
  m.on("pageerror", (error) => mobileErrors.push(error.message));
  m.on("console", (message) => {
    if (message.type() === "error") mobileErrors.push(message.text());
  });
  await m.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await checkText(m, "landing-mobile");
  await m.screenshot({ path: `${OUT}/landing-mobile.png` });
  await loginDemo(m);
  for (const [path, name] of [
    ["/practice", "practice-mobile"],
    ["/training", "training-mobile"],
    ["/simulation", "simulation-mobile"],
    ["/knowledge", "knowledge-mobile"],
    ["/english/vocabulary", "vocabulary-mobile"],
  ]) {
    await m.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await checkText(m, name);
    await m.screenshot({ path: `${OUT}/${name}.png` });
  }
  console.log("mobileErrors", JSON.stringify(mobileErrors));

  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
