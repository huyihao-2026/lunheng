import { expect, test } from "@playwright/test";

test("演示账号可进入练习、报告、模拟、知识库与排行", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/login");
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await expect(page).toHaveURL(/\/practice/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("15 分钟");
  // 今日概念按日期轮换，不写死标题，只断言今日练习卡存在
  await expect(page.getByText("TODAY'S PRACTICE").first()).toBeVisible();
  await expect(page.getByText("今天要回答").first()).toBeVisible();

  await page.goto("/sessions/s_demo_report");
  await expect(page.getByText("82").first()).toBeVisible();
  await expect(page.getByText("B+").first()).toBeVisible();
  await expect(page.getByText("停顿集中在 1:20–2:05").first()).toBeVisible();

  await page.goto("/simulation");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("面试");
  await expect(page.getByText("产品岗 · 压力面").first()).toBeVisible();

  await page.goto("/knowledge");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("360 个概念");
  await expect(page.getByText("程序正义").first()).toBeVisible();

  await page.goto("/leaderboard");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/第 \d+ 名|未上榜/);
  await expect(page.getByText("演示账号01").first()).toBeVisible();

  await page.goto("/profile");
  await expect(page.getByText("表达学徒").first()).toBeVisible();
  await expect(page.getByText("7/24").first()).toBeVisible();

  expect(errors, errors.join("\n")).toEqual([]);
});

test("未登录访问受保护页会跳登录", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/practice");
  await expect(page).toHaveURL(/\/login/);
});
