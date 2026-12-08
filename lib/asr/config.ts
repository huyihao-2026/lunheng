export type AsrProvider = "whisper" | "browser" | "mock";

export type AsrConfig = {
  provider: AsrProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  configured: boolean;
};

export function getAsrConfig(): AsrConfig {
  const raw = (process.env.ASR_PROVIDER ?? "browser").toLowerCase();
  const provider: AsrProvider = raw === "whisper" || raw === "mock" ? raw : "browser";
  const baseUrl = (process.env.WHISPER_BASE_URL ?? "http://localhost:8000/v1").replace(/\/$/, "");
  const apiKey = process.env.WHISPER_API_KEY ?? "";
  return {
    provider,
    baseUrl,
    apiKey,
    model: process.env.WHISPER_MODEL ?? "whisper-1",
    configured: provider === "whisper" ? Boolean(apiKey && baseUrl) : provider === "mock",
  };
}

export function asrHealthUrl(baseUrl: string) {
  try {
    const origin = new URL(baseUrl).origin;
    return `${origin}/health`;
  } catch {
    return "";
  }
}
