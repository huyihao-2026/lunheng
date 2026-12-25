import { defineConfig } from "@playwright/test";
import path from "node:path";
export default defineConfig({
  testDir: "./tests/asr",
  timeout: 180_000,
  expect: { timeout: 60_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "https://vps.lunhengspeech.xyz",
    viewport: { width: 1440, height: 900 },
    ignoreHTTPSErrors: true,
    trace: "off",
    screenshot: "only-on-failure",
    launchOptions: {
      executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
      args: [
        "--host-resolver-rules=MAP vps.lunhengspeech.xyz 154.49.158.32",
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        `--use-file-for-fake-audio-capture=${path.resolve("tests/fixtures/asr-zh-20s.wav")}`,
        "--autoplay-policy=no-user-gesture-required",
      ],
    },
  },
});
