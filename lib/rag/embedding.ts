/**
 * 确定性 mock embedding：把文本映射为 256 维稀疏词袋向量并 L2 归一化。
 * 无 API Key 时用于 RAG 演示；有 EMBEDDING_API_KEY 时由服务端真实 embedding 覆盖。
 * 该模块不依赖 Prisma / server-only，seed 与运行时共用。
 */

export const MOCK_EMBED_DIM = 256;

function hash32(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function tokenizeForEmbedding(text: string) {
  const normalized = text.toLowerCase().replace(/\s+/g, " ").trim();
  const tokens: string[] = [];
  const cjk = normalized.match(/[\u4e00-\u9fff]/g) ?? [];
  for (let i = 0; i < cjk.length; i++) {
    tokens.push(cjk[i] ?? "");
    if (i + 1 < cjk.length) tokens.push(`${cjk[i]}${cjk[i + 1]}`);
  }
  const latin = normalized.match(/[a-z][a-z'-]{1,}/g) ?? [];
  tokens.push(...latin);
  for (let i = 0; i < latin.length - 1; i++) tokens.push(`${latin[i]}_${latin[i + 1]}`);
  return tokens.filter(Boolean).slice(0, 1200);
}

export function mockEmbedding(text: string, dim = MOCK_EMBED_DIM): number[] {
  const vec = new Array<number>(dim).fill(0);
  const tokens = tokenizeForEmbedding(text);
  const counts = new Map<string, number>();
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);

  for (const [token, count] of counts) {
    const h = hash32(token);
    const idx = h % dim;
    const sign = (h >>> 31) === 1 ? -1 : 1;
    vec[idx] += sign * (1 + Math.log(count));
    const idx2 = (h >>> 8) % dim;
    vec[idx2] += sign * 0.5;
  }

  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => Math.round((v / norm) * 1e6) / 1e6);
}

export function cosineSimilarity(a: number[], b: number[]) {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    dot += x * y;
    na += x * x;
    nb += y * y;
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
