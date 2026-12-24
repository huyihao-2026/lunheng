const { chromium } = require("@playwright/test");

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  await page.goto("http://127.0.0.1:3001/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).first().click();
  await page.waitForURL(/\/practice/, { timeout: 30_000 });
  await page.goto("http://127.0.0.1:3001/simulation", { waitUntil: "networkidle" });
  console.log("SIM_PAGE", (await page.locator("main").innerText()).slice(0, 1000));
  await page.screenshot({ path: "shots/verify-sim-list.png" });
  await page.getByRole("button", { name: /开始这场/ }).first().click();
  await page.waitForURL(/\/simulation\/[^/]+$/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  await page.locator("textarea:visible").first().waitFor({ state: "visible", timeout: 30_000 });
  console.log("SIM_ROOM", (await page.locator("main").innerText()).slice(0, 1400));
  await page.screenshot({ path: "shots/verify-sim-room.png" });
  const input = page.locator("textarea:visible").first();
  for (let round = 1; round <= 4; round += 1) {
    await input.fill("我在学生会负责过一次招新，报名人数比去年少了三成。我先查了渠道数据，发现公众号阅读量下降，于是把宣传挪到宿舍群和线下摆摊，最后报名回升了两成。");
    await page.locator("button:visible", { hasText: /提交回答/ }).first().click();
    await page.waitForTimeout(12_000);
    const body = await page.locator("main").innerText();
    console.log(`ROUND${round}`, body.slice(-700));
    if (!input.isVisible()) break;
  }
  await page.screenshot({ path: "shots/verify-sim-after.png" });
  console.log("ERRORS", JSON.stringify(errors));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
