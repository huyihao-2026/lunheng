const { chromium } = require("@playwright/test");

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    args: ["--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("http://127.0.0.1:3001/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).first().click();
  await page.waitForURL(/\/practice/, { timeout: 30_000 });
  await page.getByRole("button", { name: "打开白噪音与轻音乐" }).click();
  await page.getByRole("button", { name: "开始播放" }).click();
  await page.waitForTimeout(1200);
  console.log("playing_label=", await page.getByText("正在播放").count());
  console.log("pause_button=", await page.getByRole("button", { name: "暂停" }).count());
  await page.screenshot({ path: "shots/verify-audio.png" });
  console.log("ERRORS", JSON.stringify(errors));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
