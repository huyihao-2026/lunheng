// 头像上传端到端验证：Demo 登录 → /profile → 选图 → 预览 → 保存 → 刷新仍在。
// 用法：node scripts/v3-avatar-test.mjs [输出目录]
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const outDir = process.argv[2] ?? "shots/v3-m3";
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "zh-CN" });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto("http://localhost:3000/login", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /直接体验演示账号/ }).first().click();
await page.waitForURL("**/practice", { timeout: 30000 });
await page.goto("http://localhost:3000/profile", { waitUntil: "networkidle" });

const before = await page.locator("section.card").first().locator("img").count();
await page.screenshot({ path: path.join(outDir, "profile-before-1440.png"), fullPage: false });

const sample = "public/themes/bamboo.jpg";
await page.locator('input[type="file"]').setInputFiles(sample);
await page.getByText("预览已更新").waitFor({ timeout: 20000 });
const previewSrc = await page.locator('input[name="avatarUrl"]').inputValue();
await page.screenshot({ path: path.join(outDir, "profile-preview-1440.png") });

await page.getByRole("button", { name: "保存修改" }).click();
await page.waitForURL("**/profile?saved=profile", { timeout: 60000 });
const toastText = await page.locator("[data-sonner-toast]").first().innerText().catch(() => "");
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(outDir, "profile-saved-1440.png") });

// 刷新后仍在？
await page.reload({ waitUntil: "networkidle" });
const persisted = await page.locator('input[name="avatarUrl"]').inputValue();
const imgs = await page.locator("section.card").first().locator("img").count();
await page.screenshot({ path: path.join(outDir, "profile-avatar-1440.png") });

// 移动端
await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: "networkidle" });
await page.screenshot({ path: path.join(outDir, "profile-avatar-390.png"), fullPage: true });

console.log(
  JSON.stringify(
    {
      beforeImages: before,
      previewPrefix: previewSrc.slice(0, 32),
      previewBytes: Math.round((previewSrc.length * 3) / 4),
      persistedPrefix: persisted.slice(0, 32),
      persistedImages: imgs,
      toastText,
      errors,
    },
    null,
    2,
  ),
);
await browser.close();
