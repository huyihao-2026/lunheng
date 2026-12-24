import { expect, test } from "@playwright/test";

/**
 * V8 核心验收：删除浏览器 SpeechRecognition 后，Chrome 仍能用
 * MediaRecorder + AudioWorklet + 本地 ASR 完成 20 秒录音、转写与提交。
 */
test("删除 SpeechRecognition 后仍能录音 20 秒并提交复盘", async ({ page }) => {
  await page.addInitScript(() => {
    // 模拟不支持 Web Speech 的 Chrome / Edge。
    delete (window as unknown as Record<string, unknown>).SpeechRecognition;
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  });

  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).click();
  await page.waitForURL("**/practice");

  await page.goto("/training/procedural-justice", { waitUntil: "networkidle" });
  const begin = page.getByRole("button", { name: /开始这 15 分钟/ });
  if (await begin.count()) {
    await begin.first().click();
    // 首轮会请求 Coach 提示，真实模型偶发需要十几秒，给足超时避免把慢响应误判成按钮失效。
    await page.waitForURL(/session=/, { timeout: 90_000 });
    await page.waitForLoadState("networkidle");
  }

  const retell = page.getByRole("button", { name: /我已理解，开始复述/ });
  await expect(retell).toBeVisible({ timeout: 30_000 });
  await retell.click();
  await expect(page.getByRole("button", { name: "麦克风", exact: true })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: /^开始录音$/ }).click();
  await page.waitForTimeout(20_000);
  await page.getByRole("button", { name: /^停止录音$/ }).click();

  const textarea = page.locator("textarea").first();
  await expect(textarea).not.toHaveValue("", { timeout: 30_000 });
  const transcript = await textarea.inputValue();
  expect(transcript.replace(/\s/g, "").length).toBeGreaterThanOrEqual(10);

  const submit = page.getByRole("button", { name: /提交，生成复盘/ });
  await expect(submit).toBeEnabled({ timeout: 30_000 });
  await submit.click();
  await page.waitForURL("**/sessions/**", { timeout: 60_000 });
  await expect(page.getByText("ISSUES / 问题清单")).toBeVisible({ timeout: 30_000 });
});
