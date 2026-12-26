/**
 * ASR 幻听防护：服务端只能做粗过滤，真正的“静音”判断在客户端 VAD。
 * 这里拦截三类明显不是用户说话的输出：
 * 1. 已知 Whisper 中文幻听句（静音/噪声时反复出现）
 * 2. 同一短语连续重复 3 次以上
 * 3. 无意义符号/极短输出
 * 正常口语里重复“就是就是”不会被 4 字以上整段重复规则误伤。
 */

const KNOWN_HALLUCINATIONS = [
  "我只想要你和我一起去",
  "请不吝点赞",
  "订阅",
  "字幕由",
  "字幕by索兰娅",
  "字幕by索兰亚",
  "谢谢观看",
  "谢谢大家",
  "明镜与点点",
  "下次再见",
];

function compact(text: string) {
  return text.replace(/[\s，。！？、,.!?;；:："'“”‘’…—-]/g, "");
}

export type TranscriptGuardResult =
  | { ok: true; text: string }
  | { ok: false; reason: "empty" | "hallucination" | "repeated" };

export function guardTranscript(raw: string): TranscriptGuardResult {
  const text = raw.trim();
  const body = compact(text);
  if (body.length < 2) return { ok: false, reason: "empty" };

  // Whisper can hallucinate fan-subtitle credits on short/noisy clips.
  // Drop the credit fragment even when it is mixed with otherwise valid speech.
  const withoutSubtitleCredit = text.replace(/字幕\s*(?:by|ＢＹ)\s*索兰娅[，。！？、,.!?；;：:]*/giu, "").trim();
  if (withoutSubtitleCredit !== text && compact(withoutSubtitleCredit).length >= 2) {
    return { ok: true, text: withoutSubtitleCredit };
  }

  for (const phrase of KNOWN_HALLUCINATIONS) {
    if (body.length <= phrase.length * 2 + 4 && body.includes(phrase)) {
      return { ok: false, reason: "hallucination" };
    }
  }

  // 同一短语连续出现 >= 3 次（4–32 字）
  if (/(.{4,32}?)\1{2,}/u.test(body)) {
    return { ok: false, reason: "repeated" };
  }

  return { ok: true, text };
}

/** 把重复段合并：连续相同分句只保留一句；反复出现的整段短语只保留一次。 */
export function dedupeTranscript(raw: string) {
  const text = raw.trim();
  if (!text) return "";
  const segments = text.match(/[^，。！？、,.!?;；]+[，。！？、,.!?;；]?/g) ?? [text];
  const out: string[] = [];
  for (const segment of segments) {
    const current = segment.trim();
    if (!current) continue;
    const prev = out[out.length - 1]?.replace(/[，。！？、,.!?;；]$/, "");
    const next = current.replace(/[，。！？、,.!?;；]$/, "");
    if (prev && next && prev === next) continue;
    out.push(current);
  }
  return out
    .join("")
    .replace(/(.{4,32}?)\1{2,}/gu, "$1")
    .replace(/[，,]{2,}/g, "，")
    .trim();
}
