import { expect, test } from "@playwright/test";

const CHROME_LOGIN = { email: "demo@lunheng.app", password: "Lunheng2026!" };

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice");
}

test("新用户看到的是真实空态", async ({ page }) => {
  const email = `e2e${Date.now()}@lunheng.app`;
  await page.goto("/register");
  await page.fill("#name", "空态测试");
  await page.fill("#email", email);
  await page.fill("#password", "Audit2026!");
  await page.getByRole("button", { name: "创建账号" }).click();
  await page.waitForURL("**/onboarding");
  await page.getByRole("button", { name: /把话说清楚/ }).click();
  await page.getByRole("button", { name: /继续/ }).click();
  await page.getByRole("button", { name: /继续/ }).click();
  await page.getByRole("button", { name: /开始今天的/ }).click();
  await page.waitForURL("**/practice**");

  await expect(page.getByText("今天还没开始")).toBeVisible();
  await expect(page.getByText("暂无趋势")).toBeVisible();

  await page.goto("/leaderboard");
  await expect(page.getByRole("heading", { name: "未上榜" })).toBeVisible();
  await expect(page.getByText("还没有可排行的学习者")).toBeVisible();

  await page.goto("/english/vocabulary");
  await expect(page.getByRole("heading", { name: /第 1 组/ })).toBeVisible();
  await expect(page.getByText("今天该复习 0 个")).toBeVisible();
  await expect(page.getByText("暂无连续错词")).toBeVisible();

  await page.goto("/knowledge");
  await expect(page.getByText("本周新增 0")).toBeVisible();
  await expect(page.getByText("图谱从你的练习里长出来")).toBeVisible();
});

test("主题切换写入 html 并在刷新后保持", async ({ page }) => {
  await loginDemo(page);
  await page.getByRole("button", { name: /外观与主题/ }).first().click();
  await expect(page.getByRole("dialog", { name: /外观/ })).toBeVisible();
  await page.locator('#theme-panel [data-theme-row="bamboo"]').click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "bamboo");
  // V3：选择主题后面板保持打开，需要手动关闭
  await expect(page.locator("#theme-panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "bamboo");
  await page.getByRole("button", { name: /外观与主题/ }).first().click();
  await page.locator('#theme-panel [data-theme-row="mono"]').click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "mono");
});

test("390 宽下主要页面无横向滚动", async ({ page }) => {
  await loginDemo(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ["/practice", "/english/vocabulary", "/knowledge", "/leaderboard", "/simulation", "/profile"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} 横向溢出`).toBeLessThanOrEqual(1);
  }
});
