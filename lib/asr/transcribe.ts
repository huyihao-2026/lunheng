import { z } from "zod";
import { asrHealthUrl, getAsrConfig } from "./config";
import { guardTranscript } from "@/lib/voice/guard";
import { getCfEnv, hasWorkersAi } from "@/lib/cf/env";
import { AsrError } from "./errors";
import { normalizeZhTranscript } from "./postprocess";

export { AsrError } from "./errors";
export type { AsrErrorCode } from "./errors";

const responseSchema = z.object({ text: z.string() });

export async function transcribeAudio(
  file: File,
  options: {
    timeoutMs?: number;
    language?: string;
    hints?: string[];
    punctuate?: boolean;
    /** 实时短分块关闭 VAD，避免 1 秒左右的词被服务端当作静音直接丢掉。 */
    vadFilter?: boolean;
  } = {},
): Promise<{ text: string; original?: string; provider: "sherpa" | "whisper" | "mock" | "workers-ai"; durationMs: number }> {
  const config = getAsrConfig();
  const started = Date.now();

  if (config.provider === "browser") {
    throw new AsrError("ASR_NOT_CONFIGURED", "服务端 ASR 未配置。", 501);
  }

  if (config.provider === "mock") {
    if (process.env.NODE_ENV === "production" && process.env.DEMO_MODE !== "1") {
      throw new AsrError("ASR_NOT_CONFIGURED", "演示转写只在本地或 demo 模式可用。", 501);
    }
    return { text: "", provider: "mock", durationMs: 0 };
  }

  if (config.provider === "workers-ai") {
    const env = await getCfEnv();
    if (!hasWorkersAi(env)) {
      throw new AsrError("ASR_NOT_CONFIGURED", "Workers AI 绑定不可用，请改用文字输入。", 501);
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { transcribeWithWorkersAi } = await import("./workers-ai");
    const result = await transcribeWithWorkersAi(env.AI, bytes, {
      language: options.language ?? "zh",
      timeoutMs: options.timeoutMs,
      model: config.model,
    });
    const guarded = guardTranscript(result.text);
    return {
      text: guarded.ok ? options.language === "en" ? guarded.text : normalizeZhTranscript(guarded.text, { punctuate: options.punctuate !== false }) : "",
      provider: "workers-ai",
      durationMs: result.durationMs,
    };
  }

  const budget = options.timeoutMs ?? 60_000;
  if (config.provider === "sherpa" && (options.language ?? "zh") === "zh") {
    const form = new FormData();
    form.append("audio", file, file.name || "recording.webm");
    form.append("hints", (options.hints ?? []).join(" "));
    form.append("final", String(options.punctuate !== false));
    try {
      const response = await fetch(config.sherpaUrl + "/transcribe", {
        method: "POST", body: form, signal: AbortSignal.timeout(Math.min(budget, options.punctuate === false ? 4500 : 38000)),
      });
      if (response.ok) {
        const data = responseSchema.extend({ original: z.string() }).parse(await response.json());
        const clean = guardTranscript(data.text);
        const before = guardTranscript(data.original);
        if (clean.ok && before.ok) {
          const text = normalizeZhTranscript(clean.text, { punctuate: false });
          const original = normalizeZhTranscript(before.text, { punctuate: false });
          if (text && original) return { text, original: text !== original ? original : undefined, provider: "sherpa", durationMs: Date.now() - started };
        }
      }
    } catch {
      // The original audio is still available for Whisper; share the request deadline.
    }
    if (!config.apiKey) throw new AsrError("ASR_FAILED", "中文转写未成功，请检查录音后重试。", 502);
  }

  if (!config.apiKey) {
    throw new AsrError("ASR_NOT_CONFIGURED", "缺少 WHISPER_API_KEY。", 501);
  }

  const outbound = new FormData();
  outbound.append("file", file, file.name || "recording.webm");
  outbound.append("model", config.model);
  outbound.append("language", options.language ?? "zh");
  outbound.append("response_format", "json");
  // 本地 faster-whisper 支持这些扩展参数；OpenAI 兼容服务会忽略未知字段。
  outbound.append("vad_filter", options.vadFilter === false ? "false" : "true");
  outbound.append("condition_on_previous_text", "false");
  // 短分块更怕被 no_speech 判定吞掉；整段仍用默认阈值拦截静音。
  outbound.append("no_speech_threshold", options.vadFilter === false ? "0.9" : "0.6");
  outbound.append("temperature", "0");
  // 注意：不在 initial_prompt 里写“请使用简体中文”等指令。
  // Whisper 会把部分提示词当正文转写出来，用户会看到“请使用简体中文”混在录音里。
  // 简体转换与标点统一在 postprocess 中完成，模型只负责听写。

  try {
    const response = await fetch(`${config.baseUrl}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}` },
      body: outbound,
      signal: AbortSignal.timeout(Math.max(1, budget - (Date.now() - started))),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      throw new AsrError("ASR_FAILED", `转写服务返回 ${response.status}：${detail}`, 502);
    }
    const data = (await response.json()) as unknown;
    const parsed = responseSchema.safeParse(data);
    if (!parsed.success) {
      throw new AsrError("ASR_FAILED", "转写服务返回格式异常。", 502);
    }
    const guarded = guardTranscript(parsed.data.text);
    if (!guarded.ok) {
      throw new AsrError(
        "ASR_HALLUCINATION",
        guarded.reason === "repeated" ? "检测到重复的幻听文本，请重新录音。" : "没有识别到有效语音，请重新录音。",
        422,
      );
    }
    return {
      text: options.language === "en" ? guarded.text : normalizeZhTranscript(guarded.text, { punctuate: options.punctuate !== false }),
      provider: "whisper",
      durationMs: Date.now() - started,
    };
  } catch (error) {
    if (error instanceof AsrError) throw error;
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      throw new AsrError("ASR_TIMEOUT", "转写超时，录音仍保留，可以重试。", 504);
    }
    throw new AsrError("ASR_FAILED", "转写服务暂时不可用，录音仍保留，可以重试。", 502);
  }
}

export async function checkAsrHealth(): Promise<{
  provider: string;
  model: string;
  ok: boolean;
  latencyMs: number;
  error?: string;
  simulated?: boolean;
}> {
  const config = getAsrConfig();
  if (config.provider === "mock") {
    return {
      provider: config.provider,
      model: config.model,
      ok: true,
      latencyMs: 0,
      simulated: true,
    };
  }
  if (config.provider === "workers-ai") {
    const started = Date.now();
    try {
      const env = await getCfEnv();
      const ok = hasWorkersAi(env);
      return {
        provider: config.provider,
        model: config.model,
        ok,
        latencyMs: Date.now() - started,
        ...(ok ? {} : { error: "WORKERS_AI_UNAVAILABLE" }),
      };
    } catch {
      return {
        provider: config.provider,
        model: config.model,
        ok: false,
        latencyMs: Date.now() - started,
        error: "WORKERS_AI_UNAVAILABLE",
      };
    }
  }
  if (config.provider === "sherpa") {
    const started = Date.now();
    try {
      const result = await fetch(config.sherpaUrl + "/health", { signal: AbortSignal.timeout(1500), cache: "no-store" });
      if (result.ok) return { provider: "sherpa", model: "Paraformer + CT-Transformer", ok: true, latencyMs: Date.now() - started };
    } catch { /* Check the fallback below. */ }
  }
  const provider = "whisper";
  if (!config.configured || !config.apiKey) {
    return { provider: config.provider, model: config.model, ok: false, latencyMs: 0, error: "ASR_UNCONFIGURED" };
  }
  const url = asrHealthUrl(config.baseUrl);
  if (!url) return { provider, model: config.model, ok: false, latencyMs: 0, error: "ASR_BASE_URL_INVALID" };
  const started = Date.now();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2_500) });
    return {
      provider,
      model: config.model,
      ok: response.ok,
      latencyMs: Date.now() - started,
      ...(response.ok ? {} : { error: `WHISPER_HTTP_${response.status}` }),
    };
  } catch {
    return {
      provider,
      model: config.model,
      ok: false,
      latencyMs: Date.now() - started,
      error: "WHISPER_UNREACHABLE",
    };
  }
}

const buckets = new Map<string, number[]>();

export function takeRateLimit(userId: string, limit = 30, windowMs = 60_000) {
  const now = Date.now();
  const recent = (buckets.get(userId) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) {
    buckets.set(userId, recent);
    return false;
  }
  recent.push(now);
  buckets.set(userId, recent);
  if (buckets.size > 5000) {
    for (const [key, stamps] of buckets) {
      if (!stamps.some((stamp) => now - stamp < windowMs)) buckets.delete(key);
    }
  }
  return true;
}
