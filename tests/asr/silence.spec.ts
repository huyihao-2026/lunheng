import { expect, test } from "@playwright/test";
import path from "node:path";

/**
 * V9 核心验收：11 秒静音不得被 Whisper 幻觉成“我只想要你和我一起去”，
 * 也不得显示“转写完成”；用户仍可切换到文字输入并正常提交。
 */
test.use({
  launchOptions: {
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    args: [
      "--use-fake-ui-for-media-stream",
      "--use-fake-device-for-media-stream",
      `--use-file-for-fake-audio-capture=${path.resolve("tests/fixtures/asr-silence-11s.wav")}`,
      "--autoplay-policy=no-user-gesture-required",
    ],
  },
});

test("11 秒静音不产生幻听文本，并允许改文字提交", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.addInitScript(() => {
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
    await page.waitForURL(/session=/, { timeout: 30_000 });
    await page.waitForLoadState("networkidle");
  }

  const retell = page.getByRole("button", { name: /我已理解，开始复述/ });
  await expect(retell).toBeVisible({ timeout: 30_000 });
  await retell.click();
  await expect(page.getByRole("button", { name: "麦克风", exact: true })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: /^开始录音$/ }).click();
  await page.waitForTimeout(11_000);
  await page.getByRole("button", { name: /^停止录音$/ }).click();

  await expect(page.getByText(/没有检测到人声|当前麦克风没有输入信号/).first()).toBeVisible({ timeout: 30_000 });
  const textarea = page.locator("textarea").first();
  await expect(textarea).toHaveValue("");
  await expect(page.getByText("我只想要你和我一起去")).toHaveCount(0);
  await expect(page.getByText("转写完成")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /提交，生成复盘/ })).toBeDisabled();

  await page.getByRole("button", { name: "文字输入", exact: true }).click();
  await page
    .locator("textarea")
    .first()
    .fill("程序正义要求规则公开、双方可以陈述、裁判者保持中立，这三条缺一不可。");
  await page.getByRole("button", { name: /提交，生成复盘/ }).click();
  await page.waitForURL("**/sessions/**", { timeout: 60_000 });
  await expect(page.getByText("ISSUES / 问题清单")).toBeVisible({ timeout: 30_000 });
  expect(errors).toEqual([]);
});
