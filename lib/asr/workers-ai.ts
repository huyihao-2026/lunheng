/**
 * Workers AI 语音转写：把录音交给 Cloudflare Workers AI 的 Whisper 模型。
 *
 * 用法（仅在 Cloudflare 运行时）：
 *   const env = await getCfEnv();
 *   const text = await transcribeWithWorkersAi(env.AI, bytes, { language: "zh" });
 *
 * `@cf/openai/whisper-large-v3-turbo` 的输入是 base64 audio，输出 { text }。
 * 不同账户可用的模型不同，因此支持按优先级回退；全部失败时抛 AsrError。
 */

import { guardTranscript } from "@/lib/voice/guard";
import type { AiLike } from "@/lib/cf/env";
import { AsrError } from "./errors";

export const WORKERS_AI_MODELS = ["@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"] as const;

type WhisperOutput = { text?: unknown; result?: { text?: unknown } };

function readText(output: unknown): string {
  if (!output || typeof output !== "object") return "";
  const shaped = output as WhisperOutput;
  const direct = typeof shaped.text === "string" ? shaped.text : "";
  const nested = typeof shaped.result?.text === "string" ? shaped.result.text : "";
  return (direct || nested).trim();
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function transcribeWithWorkersAi(
  ai: AiLike,
  bytes: Uint8Array,
  options: { language?: string; timeoutMs?: number; model?: string } = {},
): Promise<{ text: string; model: string; durationMs: number }> {
  const started = Date.now();
  const audio = toBase64(bytes);
  const timeoutMs = options.timeoutMs ?? 60_000;
  let lastError: unknown = null;

  const preferred = options.model?.startsWith("@cf/") ? options.model : "";
  const models = preferred
    ? [preferred, ...WORKERS_AI_MODELS.filter((model) => model !== preferred)]
    : [...WORKERS_AI_MODELS];

  for (const model of models) {
    try {
      const output = await Promise.race([
        ai.run(model, {
          audio,
          language: options.language ?? "zh",
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeoutMs)),
      ]);
      const text = readText(output);
      const guarded = guardTranscript(text);
      if (!guarded.ok) {
        throw new AsrError(
          "ASR_HALLUCINATION",
          guarded.reason === "repeated" ? "检测到重复的幻听文本，请重新录音。" : "没有识别到有效语音，请重新录音。",
          422,
        );
      }
      return { text: guarded.text, model, durationMs: Date.now() - started };
    } catch (error) {
      if (error instanceof AsrError) throw error;
      lastError = error;
    }
  }

  if (lastError instanceof Error && /no such model|not found|not supported/i.test(lastError.message)) {
    throw new AsrError("ASR_NOT_CONFIGURED", "当前账户没有可用的 Whisper 模型，请改用文字输入。", 501);
  }
  throw new AsrError("ASR_FAILED", "Workers AI 转写失败，录音仍保留，可以重试。", 502);
}
