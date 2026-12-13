export type AsrProvider = "whisper" | "browser" | "mock" | "workers-ai";

export type AsrConfig = {
  provider: AsrProvider;
  baseUrl: string;
  apiKey: string;
  model: string;
  configured: boolean;
};

export function getAsrConfig(): AsrConfig {
  const raw = (process.env.ASR_PROVIDER ?? "browser").toLowerCase();
  const provider: AsrProvider =
    raw === "whisper" || raw === "mock" || raw === "workers-ai" ? raw : "browser";
  const baseUrl = (process.env.WHISPER_BASE_URL ?? "http://localhost:8000/v1").replace(/\/$/, "");
  const apiKey = process.env.WHISPER_API_KEY ?? "";
  const defaultModel = provider === "workers-ai" ? "@cf/openai/whisper-large-v3-turbo" : "whisper-1";
  const model = process.env.ASR_MODEL?.trim() || process.env.WHISPER_MODEL?.trim() || defaultModel;
  return {
    provider,
    baseUrl,
    apiKey,
    model,
    configured:
      provider === "whisper"
        ? Boolean(apiKey && baseUrl)
        : provider === "mock" || provider === "workers-ai",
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
