import { dedupeTranscript, guardTranscript } from "./guard";

function compact(text: string) {
  return text.replace(/\s+/g, "");
}

/** 合并分块转写；2.5s 分块有 0.2s 重叠，按字符后缀/前缀去重。 */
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
      const overlap = b.slice(0, size);
      const index = left.indexOf(overlap);
      if (index >= 0) return dedupeTranscript(`${left}${right.slice(overlap.length)}`);
      return dedupeTranscript(`${left}${right.slice(overlap.length)}`);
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
