import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.BASE_URL ?? "http://localhost:3002";
const isPublicDomain = baseURL.includes("lunhengspeech.xyz");

/**
 * 生产/预发验证专用：不启动 dev server，避免与 `next start` 共用 `.next` 造成静态资源 404。
 * 用法：BASE_URL=http://localhost:3002 npx playwright test --config=playwright.prod.config.ts
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL,
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      executablePath: process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          args: isPublicDomain
            ? [
                "--host-resolver-rules=MAP lunhengspeech.xyz 154.49.158.32, MAP www.lunhengspeech.xyz 154.49.158.32",
                "--disable-quic",
                "--disable-http2",
                "--no-proxy-server",
              ]
            : [],
    },
  },
});
