import { afterEach, describe, expect, it, vi } from "vitest";
import { getAsrConfig } from "@/lib/asr/config";
import { checkAsrHealth } from "@/lib/asr/transcribe";

afterEach(() => vi.unstubAllEnvs());

describe("V12 ASR health", () => {
  it("reports an explicit mock health instead of a fake connected model", async () => {
    vi.stubEnv("ASR_PROVIDER", "mock");
    const health = await checkAsrHealth();
    expect(health).toMatchObject({
      provider: "mock",
      ok: true,
      simulated: true,
    });
  });

  it("uses ASR_MODEL before WHISPER_MODEL", () => {
    vi.stubEnv("ASR_PROVIDER", "whisper");
    vi.stubEnv("ASR_BASE_URL", "http://127.0.0.1:8000");
    vi.stubEnv("ASR_MODEL", "small-zh");
    vi.stubEnv("WHISPER_MODEL", "tiny");
    expect(getAsrConfig().model).toBe("small-zh");
  });

  it("falls back to the whisper default model", () => {
    vi.stubEnv("ASR_PROVIDER", "whisper");
    vi.stubEnv("ASR_BASE_URL", "http://127.0.0.1:8000");
    vi.stubEnv("ASR_MODEL", "");
    vi.stubEnv("WHISPER_MODEL", "");
    expect(getAsrConfig().model).toBe("whisper-1");
  });
});
