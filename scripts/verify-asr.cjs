const fs = require("fs");
const { chromium } = require("@playwright/test");

async function postAudio(page, filePath, name) {
  const base64 = fs.readFileSync(filePath).toString("base64");
  return page.evaluate(
    async ({ base64, name }) => {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      const form = new FormData();
      form.append("audio", new File([bytes], name, { type: "audio/wav" }));
      const response = await fetch("/api/asr", { method: "POST", body: form });
      return { status: response.status, body: await response.json() };
    },
    { base64, name },
  );
}

(async () => {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  });
  const page = await browser.newPage();
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:3000/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /直接体验演示账号/ }).first().click();
  await page.waitForURL(/\/practice/, { timeout: 30_000 });
  const speech = await postAudio(page, "shots/asr-speech.wav", "speech.wav");
  console.log("SPEECH", JSON.stringify(speech));
  const silence = await postAudio(page, "shots/asr-silence-11s.wav", "silence.wav");
  console.log("SILENCE", JSON.stringify(silence));
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
