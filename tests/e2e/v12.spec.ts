import { expect, test } from "@playwright/test";

async function loginDemo(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: /(直接)?体验演示账号/ }).click();
  await page.waitForURL("**/practice**");
}

test("演示排行有 20 人、徽章与 800+ 分，不是 440 人假赛季", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/leaderboard");
  // 演示账号会随真实练习推进分数与名次，不断言固定名次；只断言榜单真实存在且标注演示。
  await expect(page.getByRole("heading", { name: /第\s*\d+\s*名/ })).toBeVisible();
  await expect(page.getByText(/20 位均为演示学员/)).toBeVisible();
  await expect(page.locator("body")).toContainText(/8\d\d 分/);
  expect(await page.getByText("演示", { exact: true }).count()).toBeGreaterThanOrEqual(8);
  await expect(page.getByText("920 分").first()).toBeVisible();
});

test("词汇连续点击三次不崩溃，词条会前进", async ({ page }) => {
  await loginDemo(page);
  await page.goto("/english/vocabulary");
  const title = page.locator("h2").first();
  const before = await title.innerText();
  for (const label of ["认识", "模糊", "不认识"]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await page.waitForTimeout(500);
  }
  const after = await title.innerText();
  expect(after).not.toBe(before);
  await expect(page.getByText("这一页没能加载出来")).toHaveCount(0);
});

test("390 模拟输入框与提交首屏可见，并显示真实 ASR 状态", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginDemo(page);
  await page.goto("/simulation");
  await page.getByRole("button", { name: /开始这场/ }).first().click();
  await page.waitForURL("**/simulation/**", { timeout: 90_000 });
  const textarea = page.locator("main textarea").first();
  await expect(textarea).toBeVisible();
  const box = await textarea.boundingBox();
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(220);
  await expect(page.locator("button:visible").filter({ hasText: /提交/ }).first()).toBeVisible();
  await expect(page.getByText(/ASR whisper/).first()).toBeVisible();
});

test("ASR health 返回可解释 JSON", async ({ request }) => {
  const res = await request.get("/api/asr/health");
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.provider).toBeTruthy();
  expect(body.model).toBeTruthy();
  expect(body.ok).toBe(true);
});
