import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await expect(page).toHaveURL(/\/practice/);
}

test("资料与设置分离，保存后练习页读取新目标", async ({ page }) => {
  const prisma = new PrismaClient();
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginDemo(page);

    await page.goto("/profile");
    await expect(page.getByTestId("account-tabs")).toBeVisible();
    await expect(page.getByRole("link", { name: "学习设置" }).first()).toHaveAttribute("href", "/settings");
    await expect(page.locator('input[name="dailyMinutes"]')).toHaveCount(0);

    await page.getByRole("link", { name: "学习设置" }).first().click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.locator('input[name="dailyMinutes"]')).toBeVisible();
    await expect(page.locator("[aria-current='page']")).toContainText("学习设置");

    await page.locator('input[name="dailyMinutes"]').fill("18");
    await page.getByRole("button", { name: /保存设置/ }).last().click();
    await expect(page).toHaveURL(/\/settings\?saved=1/);

    await page.goto("/practice");
    await expect(page.getByRole("button", { name: /开始这 18 分钟/ })).toBeVisible();

    const saved = await prisma.user.findUnique({ where: { email: "demo@lunheng.app" } });
    // 远程/容器使用不同数据卷，只有本机数据库才做直接断言；页面行为仍已在上方验证。
    const target = new URL(process.env.BASE_URL ?? "http://localhost:3000");
    if (["localhost", "127.0.0.1"].includes(target.hostname)) {
      expect(saved?.dailyMinutes).toBe(18);
    }
  } finally {
    await prisma.user.update({ where: { email: "demo@lunheng.app" }, data: { dailyMinutes: 15 } });
    await prisma.$disconnect();
  }
});

test("知识库首屏 12 条并可加载更多", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/knowledge");
  await expect(page.getByTestId("concept-row")).toHaveCount(12);
  await page.getByRole("link", { name: /加载更多/ }).click();
  await expect(page.getByTestId("concept-row")).toHaveCount(24);
});

test("360 宽无横向滚动，今日提醒可见", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await loginDemo(page);

  await expect(page.getByText("今天要回答")).toBeVisible();
  const size = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    bodyHeight: document.body.scrollHeight,
  }));
  expect(size.scrollWidth).toBe(size.clientWidth);
  expect(size.bodyHeight).toBeLessThan(1900);

  for (const path of ["/knowledge", "/simulation", "/training", "/english/vocabulary"]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
