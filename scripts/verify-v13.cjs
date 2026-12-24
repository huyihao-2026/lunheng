const { chromium } = require("@playwright/test");

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (msg) => {
    if (msg.type() === "error") console.log("[console.error]", msg.text());
  });
  page.on("pageerror", (err) => console.log("[pageerror]", err.message));
  await page.goto("http://127.0.0.1:3001/login", { waitUntil: "networkidle" });
  const demo = page.getByRole("button", { name: /直接体验演示账号/ }).first();
  if (await demo.count()) {
    await demo.click();
    await page.waitForURL(/\/practice/, { timeout: 30_000 }).catch(() => {});
    await page.waitForLoadState("networkidle");
  } else {
    await page.goto("http://127.0.0.1:3001/practice");
  }
  await page.waitForLoadState("networkidle");
  console.log("URL1", page.url());
  console.log("BODY1", (await page.locator("main").innerText()).slice(0, 1200));
  await page.screenshot({ path: "shots/verify-v13-practice.png" });
  const start = page.getByRole("button", { name: /开始这 15 分钟|继续这 15 分钟/ }).first();
  if (await start.count()) {
    await start.click();
    await page.waitForURL(/\/training\//, { timeout: 30_000 });
    await page.waitForLoadState("networkidle");
    const t0 = (await page.locator("main").innerText()).match(/\d{2}:\d{2}\s*剩余/)?.[0];
    console.log("URL2", page.url());
    console.log("TIMER0", t0);
    await page.waitForTimeout(4000);
    const t1 = (await page.locator("main").innerText()).match(/\d{2}:\d{2}\s*剩余/)?.[0];
    console.log("TIMER1", t1);
    await page.reload({ waitUntil: "networkidle" });
    const t2 = (await page.locator("main").innerText()).match(/\d{2}:\d{2}\s*剩余/)?.[0];
    console.log("TIMER_RELOAD", t2);
    console.log("BODY2", (await page.locator("main").innerText()).slice(0, 900));
    await page.screenshot({ path: "shots/verify-v13-training.png" });
  }
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
