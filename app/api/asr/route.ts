import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { getAsrConfig } from "@/lib/asr/config";
import { AsrError, takeRateLimit, transcribeAudio } from "@/lib/asr/transcribe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_WHOLE_BYTES = 25 * 1024 * 1024;
const MAX_CHUNK_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["audio/webm", "audio/wav", "audio/x-wav", "audio/mpeg", "audio/mp4", "audio/ogg"];

function fail(code: string, message: string, status: number) {
  return NextResponse.json({ code, message }, { status });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return fail("UNAUTHORIZED", "请先登录。", 401);

  const url = new URL(request.url);
  const isChunk = url.searchParams.get("mode") === "chunk";
  const sessionId = (url.searchParams.get("sessionId") ?? "").trim();
  const seqRaw = url.searchParams.get("seq");
  const seq = seqRaw == null ? 0 : Number(seqRaw);

  if (isChunk) {
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(sessionId)) return fail("BAD_SESSION", "转写会话无效。", 400);
    if (!Number.isInteger(seq) || seq < 0 || seq > 9999) return fail("BAD_SEQ", "分块序号无效。", 400);
    if (!takeRateLimit(user.id, 30, 60_000)) {
      return fail("RATE_LIMITED", "转写过于频繁，请稍后重试；录音仍保留。", 429);
    }
  }

  const maxBytes = isChunk ? MAX_CHUNK_BYTES : MAX_WHOLE_BYTES;
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > maxBytes + 1024 * 1024) {
    return fail("AUDIO_TOO_LARGE", isChunk ? "单个语音分块超过 8MB。" : "录音超过 25MB。", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("NO_AUDIO", "没有收到音频。", 400);
  }
  // Node 18 没有全局 File；Next 的 FormData 仍会返回带 arrayBuffer/name 的文件对象。
  // 不要把 `instanceof File` 放在请求路径里，否则 VPS 上会直接 ReferenceError。
  const entry = form.get("audio");
  if (
    !entry ||
    typeof entry === "string" ||
    typeof entry.arrayBuffer !== "function" ||
    entry.size === 0
  ) {
    return fail("NO_AUDIO", "没有收到音频。", 400);
  }
  const file = entry as File;
  if (file.size > maxBytes) {
    return fail("AUDIO_TOO_LARGE", isChunk ? "单个语音分块超过 8MB。" : "录音超过 25MB。", 413);
  }
  const baseType = (file.type.split(";")[0] ?? "").trim().toLowerCase();
  if (!ALLOWED.includes(baseType)) return fail("AUDIO_TYPE", "不支持的音频格式。", 415);

  const config = getAsrConfig();
  if (config.provider === "mock") {
    const text = typeof form.get("mockText") === "string" ? String(form.get("mockText")).slice(0, 2000) : "";
    return NextResponse.json({
      text,
      provider: "mock",
      durationMs: 0,
      seq: isChunk ? seq : undefined,
      note: "mock provider：仅验证链路，不代表真实语音识别。",
    });
  }

  try {
    const result = await transcribeAudio(file, {
      hints: form.getAll("hint").filter((v): v is string => typeof v === "string" && /^[一-龥]{3,12}$/.test(v)).slice(0, 16),
      timeoutMs: isChunk ? 30_000 : 60_000,
      language: typeof form.get("language") === "string" ? String(form.get("language")) : "zh",
      // 分块先保留原始标点/空格，合并由客户端统一补标点，避免重叠去重被标点干扰。
      punctuate: !isChunk,
      // 实时短块不能开 VAD：1.3 秒的分块经常被整段判成静音，造成中间漏字。
      vadFilter: !isChunk,
    });
    return NextResponse.json({
      text: result.text,
      original: result.original,
      provider: result.provider,
      durationMs: result.durationMs,
      ...(isChunk ? { seq } : {}),
    });
  } catch (error) {
    if (error instanceof AsrError) return fail(error.code, error.message, error.status);
    return fail("ASR_FAILED", "转写服务暂时不可用，录音仍保留，可以重试。", 502);
  }
}
