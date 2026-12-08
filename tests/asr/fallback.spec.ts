import { expect, test } from "@playwright/test";

/**
 * V8 降级：ASR 服务不可用时，录音仍保留，用户可以重试或改文字提交。
 */
test("ASR 不可用时保留录音并允许改文字提交", async ({ page }) => {
  await page.addInitScript(() => {
    delete (window as unknown as Record<string, unknown>).SpeechRecognition;
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  });
  await page.route("**/api/asr**", async (route) => {
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ code: "ASR_FAILED", message: "转写服务暂时不可用" }),
    });
  });

  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice");
  await page.goto("/training/procedural-justice", { waitUntil: "networkidle" });
  const begin = page.getByRole("button", { name: /开始这 15 分钟/ });
  if (await begin.count()) {
    await begin.first().click();
    await page.waitForURL(/session=/, { timeout: 30_000 });
  }
  await page.getByRole("button", { name: /我已理解，开始复述/ }).click();
  await page.getByRole("button", { name: "麦克风", exact: true }).click();
  await page.getByRole("button", { name: /^开始录音$/ }).click();
  await page.waitForTimeout(4000);
  await page.getByRole("button", { name: /^停止录音$/ }).click();

  await expect(page.getByText("转写待重试", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("转写服务暂时不可用").first()).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("button", { name: /重试转写/ })).toBeVisible();
  await expect(page.locator("audio")).toBeVisible();

  await page.getByRole("button", { name: "文字输入", exact: true }).click();
  await page.locator("textarea").first().fill("程序正义关心结果如何产生，而不是只看结果是否公平。");
  await page.getByRole("button", { name: /提交，生成复盘/ }).click();
  await page.waitForURL("**/sessions/**", { timeout: 60_000 });
  await expect(page.getByText("ISSUES / 问题清单")).toBeVisible({ timeout: 30_000 });
});
