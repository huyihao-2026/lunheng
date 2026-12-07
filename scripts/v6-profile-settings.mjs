import { chromium } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const prisma = new PrismaClient();
const browser = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(e.message));

try {
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice");

  await page.goto(`${BASE}/profile`, { waitUntil: "networkidle" });
  await page.locator('textarea[name="bio"], input[name="bio"]').fill("V6 保存测试");
  await page.getByRole("button", { name: /保存修改|保存中/ }).click();
  await page.waitForURL(/\/profile\?saved=profile/, { timeout: 10000 });
  await page.waitForTimeout(3800);
  const profileUrl = page.url();
  await page.reload({ waitUntil: "networkidle" });
  const stillToast = await page.getByText("资料已保存").count();
  const bio = await prisma.user.findUnique({ where: { email: "demo@lunheng.app" }, select: { bio: true } });

  await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
  await page.locator('input[name="dailyMinutes"]').fill("18");
  await page.getByRole("button", { name: /保存设置|保存中/ }).last().click();
  await page.waitForURL(/\/settings\?saved=1/, { timeout: 10000 });
  await page.waitForTimeout(3800);
  const settingsUrl = page.url();
  await page.goto(`${BASE}/practice`, { waitUntil: "networkidle" });
  const goal = await page.getByText("今日目标 18 分钟").count();
  const savedUser = await prisma.user.findUnique({ where: { email: "demo@lunheng.app" }, select: { dailyMinutes: true } });

  await page.goto(`${BASE}/settings`, { waitUntil: "networkidle" });
  await page.locator('input[name="dailyMinutes"]').evaluate((el) => { el.value = "999"; el.removeAttribute("max"); });
  await page.getByRole("button", { name: /保存设置|保存中/ }).last().click();
  await page.waitForTimeout(1800);
  const invalidNotice = await page.getByText(/请检查每日目标/).count();
  const invalidUrl = page.url();
  const bodyText = await page.locator("body").innerText();

  console.log(JSON.stringify({ profileUrl, stillToast, bio: bio?.bio, settingsUrl, goal, savedUser, invalidNotice, invalidUrl, bodyText: bodyText.slice(0, 220), errors }, null, 2));
} finally {
  await prisma.user.update({ where: { email: "demo@lunheng.app" }, data: { bio: "想把话说清楚的人。目前在练「先给判断，再给理由」。", dailyMinutes: 15 } });
  await prisma.$disconnect();
  await browser.close();
}
