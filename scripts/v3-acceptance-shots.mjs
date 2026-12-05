/**
 * V3 验收截图（§14 命名）。
 * 只截真实页面；Docker 相关三张必须在容器实跑后补，这里不生成。
 *
 * 用法：node scripts/v3-acceptance-shots.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = "shots/v3-acceptance";
mkdirSync(OUT, { recursive: true });

const errors = [];
const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
});

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

function watch(page, tag) {
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`${tag}: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`${tag}: ${e.message}`));
}

const shot = async (page, name) => {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log("shot", name);
};

// ---------- 公共页 ----------
const pub = await desktop.newPage();
watch(pub, "public");
await pub.goto(`${BASE}/`, { waitUntil: "load" });
await shot(pub, "v3-landing-desktop");
await pub.goto(`${BASE}/login`, { waitUntil: "load" });
await shot(pub, "v3-login-desktop");

const pubM = await mobile.newPage();
watch(pubM, "public-mobile");
await pubM.goto(`${BASE}/`, { waitUntil: "load" });
await shot(pubM, "v3-landing-mobile");
await pubM.close();
await pub.close();

// ---------- 演示账号 ----------
const app = await desktop.newPage();
watch(app, "app");
await app.goto(`${BASE}/login`, { waitUntil: "load" });
await app.getByRole("button", { name: /直接体验演示账号/ }).first().click();
await app.waitForURL("**/practice", { timeout: 30000 });
await shot(app, "v3-practice-desktop");

// 主题面板 + 三套深色
await app.getByRole("button", { name: /外观与主题/ }).first().click();
await app.locator("#theme-panel").waitFor({ state: "visible" });
await shot(app, "v3-theme-panel");

for (const [id, name] of [
  ["bamboo", "v3-theme-dark-bamboo"],
  ["forest", "v3-theme-dark-forest"],
  ["mountain", "v3-theme-dark-mountain"],
]) {
  if ((await app.locator("#theme-panel").count()) === 0) {
    await app.getByRole("button", { name: /外观与主题/ }).first().click();
    await app.locator("#theme-panel").waitFor({ state: "visible" });
  }
  await app.locator(`#theme-panel [data-theme-row="${id}"]`).click();
  await app.waitForTimeout(500);
  await app.keyboard.press("Escape"); // 面板保持打开的交互已由 v3-theme-panel-test.mjs 验证；截图时关掉
  await app.waitForTimeout(600);
  await app.screenshot({ path: `${OUT}/${name}.png` });
  console.log("shot", name);
}
if ((await app.locator("#theme-panel").count()) > 0) await app.keyboard.press("Escape");

// 回到默认纯白，后续页面按默认主题验收
await app.getByRole("button", { name: /外观与主题/ }).first().click();
await app.locator('#theme-panel [data-theme-row="mono"]').click();
await app.keyboard.press("Escape");
await app.waitForTimeout(500);

await app.goto(`${BASE}/knowledge`, { waitUntil: "load" });
await shot(app, "v3-knowledge-list");
await app.goto(`${BASE}/simulation`, { waitUntil: "load" });
await shot(app, "v3-simulation-list");
await app.goto(`${BASE}/profile`, { waitUntil: "load" });
await shot(app, "v3-profile-avatar");

// 深色移动端（竹影）
const appM = await mobile.newPage();
watch(appM, "app-mobile");
await appM.goto(`${BASE}/login`, { waitUntil: "load" });
await appM.getByRole("button", { name: /直接体验演示账号/ }).first().click();
await appM.waitForURL("**/practice", { timeout: 30000 });
await appM.getByRole("button", { name: /外观与主题/ }).first().click();
await appM.locator("#theme-panel").waitFor({ state: "visible" });
await shot(appM, "v3-theme-panel-mobile");
await appM.locator('#theme-panel [data-theme-row="bamboo"]').click();
await appM.waitForTimeout(700);
await appM.screenshot({ path: `${OUT}/v3-theme-dark-bamboo-390.png` });
console.log("shot v3-theme-dark-bamboo-390");

await browser.close();
console.log(JSON.stringify({ errors }, null, 2));
