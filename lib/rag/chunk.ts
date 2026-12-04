export type TextChunk = { heading: string; content: string; order: number };

/** 300–500 字一块，相邻块保留约 60–80 字重叠。用于资料导入。 */
export function chunkText(text: string, options?: { min?: number; max?: number; overlap?: number; heading?: string }): TextChunk[] {
  const min = options?.min ?? 300;
  const max = options?.max ?? 500;
  const overlap = options?.overlap ?? 70;
  const clean = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!clean) return [];
  if (clean.length <= max) {
    return [{ heading: options?.heading ?? "正文", content: clean, order: 0 }];
  }

  const paragraphs = clean.split(/\n{2,}/).flatMap((p) => splitLongParagraph(p.trim(), max));
  const chunks: string[] = [];
  let current = "";

  for (const p of paragraphs) {
    if (!p) continue;
    if (!current) {
      current = p;
      continue;
    }
    if (current.length + p.length + 2 <= max) {
      current += `\n\n${p}`;
      continue;
    }
    if (current.length >= min) {
      chunks.push(current);
      const tail = current.slice(-overlap);
      current = `${tail}\n\n${p}`;
    } else {
      current += `\n\n${p}`;
      chunks.push(current);
      current = current.slice(-overlap);
    }
  }
  if (current.trim()) {
    if (chunks.length && current.length < min) {
      const last = chunks.pop() ?? "";
      chunks.push(`${last}\n\n${current}`.slice(0, max + overlap));
    } else {
      chunks.push(current);
    }
  }

  return chunks.map((content, order) => ({
    heading: options?.heading ?? `第 ${order + 1} 段`,
    content: content.trim(),
    order,
  }));
}

function splitLongParagraph(text: string, max: number) {
  if (text.length <= max) return [text];
  const sentences = text.split(/(?<=[。！？!?])/);
  const parts: string[] = [];
  let buf = "";
  for (const s of sentences) {
    if (!s) continue;
    if ((buf + s).length > max && buf) {
      parts.push(buf);
      buf = s;
    } else {
      buf += s;
    }
  }
  if (buf) parts.push(buf);
  return parts;
}
