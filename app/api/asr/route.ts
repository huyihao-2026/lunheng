import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BYTES = 25 * 1024 * 1024;
const ALLOWED = ["audio/webm", "audio/wav", "audio/x-wav", "audio/mpeg", "audio/mp4", "audio/ogg"];

type AsrErrorCode = "ASR_NOT_CONFIGURED" | "ASR_TIMEOUT" | "ASR_FAILED" | "AUDIO_TOO_LARGE" | "AUDIO_TYPE" | "NO_AUDIO";

function fail(code: AsrErrorCode, message: string, status: number) {
  return NextResponse.json({ code, message }, { status });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ code: "UNAUTHORIZED", message: "请先登录。" }, { status: 401 });

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BYTES + 1024 * 1024) return fail("AUDIO_TOO_LARGE", "录音超过 25MB。", 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("NO_AUDIO", "没有收到音频。", 400);
  }
  const file = form.get("audio");
  if (!(file instanceof File) || file.size === 0) return fail("NO_AUDIO", "没有收到音频。", 400);
  if (file.size > MAX_BYTES) return fail("AUDIO_TOO_LARGE", "录音超过 25MB。", 413);
  const baseType = (file.type.split(";")[0] ?? "").trim().toLowerCase();
  if (!ALLOWED.includes(baseType)) return fail("AUDIO_TYPE", "不支持的音频格式。", 415);

  const provider = (process.env.ASR_PROVIDER ?? "browser").toLowerCase();

  if (provider === "browser") {
    return fail("ASR_NOT_CONFIGURED", "当前使用浏览器实时转写，未配置服务端 ASR。", 501);
  }

  if (provider === "mock") {
    if (process.env.NODE_ENV === "production" && process.env.DEMO_MODE !== "1") {
      return fail("ASR_NOT_CONFIGURED", "演示转写只在本地或 demo 模式可用。", 501);
    }
    const text = typeof form.get("mockText") === "string" ? String(form.get("mockText")).slice(0, 2000) : "";
    return NextResponse.json({
      text,
      provider: "mock",
      durationMs: 0,
      note: "mock provider：仅验证链路，不代表真实语音识别。",
    });
  }

  if (provider !== "whisper") {
    return fail("ASR_NOT_CONFIGURED", "ASR_PROVIDER 配置无效。", 501);
  }

  const key = process.env.WHISPER_API_KEY;
  if (!key) return fail("ASR_NOT_CONFIGURED", "缺少 WHISPER_API_KEY。", 501);

  const base = (process.env.WHISPER_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.WHISPER_MODEL ?? "whisper-1";
  const outbound = new FormData();
  outbound.append("file", file, file.name || "recording.webm");
  outbound.append("model", model);
  outbound.append("language", "zh");
  outbound.append("response_format", "json");

  const started = Date.now();
  try {
    const response = await fetch(`${base}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: outbound,
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      return fail("ASR_FAILED", `转写服务返回 ${response.status}：${detail}`, 502);
    }
    const data = (await response.json()) as { text?: unknown };
    const parsed = z.object({ text: z.string() }).safeParse(data);
    if (!parsed.success) return fail("ASR_FAILED", "转写服务返回格式异常。", 502);
    return NextResponse.json({ text: parsed.data.text, provider: "whisper", durationMs: Date.now() - started });
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "TimeoutError" || name === "AbortError") return fail("ASR_TIMEOUT", "转写超时，录音仍保留，可以重试。", 504);
    return fail("ASR_FAILED", "转写服务暂时不可用，录音仍保留，可以重试。", 502);
  }
}
