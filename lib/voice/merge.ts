import { dedupeTranscript, guardTranscript } from "./guard";

function compact(text: string) {
  return text.replace(/[\s，。！？、,.!?;；:："'“”‘’…—-]/g, "");
}

/** 去掉原文开头 count 个“有效字符”，标点和空白不计数。 */
function dropCompactPrefix(text: string, count: number) {
  let removed = 0;
  let index = 0;
  while (index < text.length && removed < count) {
    if (!/[\s，。！？、,.!?;；:："'“”‘’…—-]/.test(text[index])) removed++;
    index++;
  }
  return text.slice(index);
}

/** 合并分块转写；1.4s 分块有 0.35s 重叠，按字符后缀/前缀去重（忽略标点与空白）。 */
export function mergeTranscript(base: string, next: string) {
  const left = base.trim();
  const right = next.trim();
  if (!left) {
    const guarded = guardTranscript(right);
    return guarded.ok ? guarded.text : "";
  }
  if (!right) return left;
  if (!guardTranscript(right).ok) return left;

  const a = compact(left);
  const b = compact(right);
  const max = Math.min(56, a.length, b.length);
  const min = /[\u4e00-\u9fff]/.test(a) ? 4 : 8;
  for (let size = max; size >= min; size--) {
    if (a.slice(-size) === b.slice(0, size)) {
      return dedupeTranscript(`${left}${dropCompactPrefix(right, size)}`);
    }
  }

  const needsSpace = /[A-Za-z0-9]$/.test(left) && /^[A-Za-z0-9]/.test(right);
  return dedupeTranscript(`${left}${needsSpace ? " " : ""}${right}`);
}

/**
 * Whisper sometimes restarts the clip when the recording ends mid-sentence.
 * Drop a trailing fragment that repeats the beginning of the same transcript.
 */
export function stripTrailingRepeat(text: string) {
  const source = text.trim().replace(/[。！？!?，,、；;：:\s]+$/u, "");
  const compacted = compact(source);
  const max = Math.min(40, Math.floor(compacted.length / 2));
  for (let size = max; size >= 4; size--) {
    const suffix = compacted.slice(-size);
    if (compacted.startsWith(suffix)) {
      return source.slice(0, -size).trim();
    }
  }
  return source;
}
