import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await expect(page).toHaveURL(/\/practice/);
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("TODAY'S PRACTICE").first()).toBeVisible();
}

test("资料保存后提示自动消失并在刷新后不再出现", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/profile?saved=profile");
  await expect(page.getByText("资料已保存")).toBeVisible();
  await expect(page).toHaveURL(/\/profile$/, { timeout: 5000 });
  await expect(page.getByText("资料已保存")).toHaveCount(0, { timeout: 6000 });

  await page.reload();
  await expect(page.getByText("资料已保存")).toHaveCount(0);
});

test("资料表单与保存按钮同属一个 form", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/profile");
  const formId = await page
    .getByRole("button", { name: /保存修改/ })
    .first()
    .evaluate((el) => el.closest("form")?.id ?? null);
  expect(formId).toBe("profile-form");
});

test("学习设置非法值不白屏并回到可编辑页面", async ({ page }) => {
  const prisma = new PrismaClient();
  try {
    await loginDemo(page);
    await page.goto("/settings");
    const input = page.locator('input[name="dailyMinutes"]');
    await input.evaluate((el) => el.removeAttribute("max"));
    await input.fill("999");
    await page.getByRole("button", { name: /保存设置/ }).last().click();
    await expect(page).toHaveURL(/\/settings\/invalid/);
    await expect(page.getByRole("heading", { name: "学习设置未保存" })).toBeVisible();
    await expect(page.getByText(/每日目标时长需要是 5–120 分钟/)).toBeVisible();

    const untouched = await prisma.user.findUnique({ where: { email: "demo@lunheng.app" } });
    expect(untouched?.dailyMinutes).toBe(15);
  } finally {
    await prisma.user.update({ where: { email: "demo@lunheng.app" }, data: { dailyMinutes: 15 } });
    await prisma.$disconnect();
  }
});

test("390 宽主操作在首屏且不被底栏遮挡", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);

  const tabTop = await page.locator("nav[aria-label='移动端导航']").evaluate((el) => el.getBoundingClientRect().top);

  const cases = [
    { path: "/practice", name: /开始这 15 分钟/, label: "practice" },
    { path: "/training/topic", name: /开始陈述/, label: "topic" },
    { path: "/english/vocabulary", name: "认识", label: "vocabulary" },
    { path: "/settings", name: /保存设置/, label: "settings" },
    { path: "/english/shadowing", name: "跟读这句", label: "shadowing" },
  ];

  for (const item of cases) {
    await page.goto(item.path, { waitUntil: "networkidle" });
    const button = page.getByRole("button", { name: item.name }).last();
    await expect(button, item.label).toBeVisible();
    const box = await button.boundingBox();
    expect(box, item.label).not.toBeNull();
    expect(Math.round(box!.y + box!.height), item.label).toBeLessThanOrEqual(Math.round(tabTop));
    expect(Math.round(box!.y), item.label).toBeGreaterThanOrEqual(0);
  }
});
