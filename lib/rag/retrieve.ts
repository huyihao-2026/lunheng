import "server-only";

import { prisma } from "@/lib/db";
import { cosineSimilarity, mockEmbedding, tokenizeForEmbedding } from "./embedding";

export const VECTOR_WEIGHT = 0.55;
export const KEYWORD_WEIGHT = 0.45;

export type RetrievedSource = {
  id: string;
  kind: "note" | "concept";
  title: string;
  heading: string;
  content: string;
  href: string;
  score: number;
  vectorScore: number;
  keywordScore: number;
};

function keywordScore(query: string, text: string) {
  const terms = [...new Set(tokenizeForEmbedding(query))].filter((t) => t.length >= 2 || /[\u4e00-\u9fff]/.test(t));
  if (!terms.length) return 0;
  const hay = text.toLowerCase();
  let hits = 0;
  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const n = hay.match(new RegExp(escaped, "g"))?.length ?? 0;
    if (n > 0) hits += 1 + Math.log(n);
  }
  return hits / Math.sqrt(Math.max(1, terms.length * 6));
}

function normalize(values: number[]) {
  const max = Math.max(...values, 1e-6);
  return values.map((v) => v / max);
}

export async function retrieveKnowledge(userId: string, question: string, k = 5): Promise<RetrievedSource[]> {
  const [chunks, concepts] = await Promise.all([
    prisma.noteChunk.findMany({
      where: { note: { userId } },
      include: { note: { select: { id: true, title: true, conceptId: true, concept: { select: { slug: true } } } } },
      take: 400,
    }),
    prisma.concept.findMany({
      where: { reviewed: true },
      select: { id: true, slug: true, title: true, oneLiner: true, contentJson: true, domain: true },
      take: 128,
    }),
  ]);

  const queryEmbedding = mockEmbedding(question);
  const noteSources = chunks.map((chunk) => {
    const embedding = safeEmbedding(chunk.embeddingJson);
    const vectorScore = embedding.length ? cosineSimilarity(queryEmbedding, embedding) : 0;
    const keyword = keywordScore(question, `${chunk.heading} ${chunk.content}`);
    return {
      id: `chunk_${chunk.id}`,
      kind: "note" as const,
      title: chunk.note.title,
      heading: chunk.heading,
      content: chunk.content,
      href: chunk.note.concept?.slug ? `/knowledge/${chunk.note.concept.slug}` : `/knowledge/notes/${chunk.note.id}`,
      vectorScore: Math.max(0, vectorScore),
      keywordScore: keyword,
      score: 0,
    };
  });

  const conceptSources = concepts.map((concept) => {
    const body = `${concept.oneLiner} ${safeContent(concept.contentJson).slice(0, 360)}`;
    const keyword = keywordScore(question, `${concept.title} ${concept.domain} ${body}`);
    return {
      id: `concept_${concept.id}`,
      kind: "concept" as const,
      title: concept.title,
      heading: concept.domain,
      content: body,
      href: `/knowledge/${concept.slug}`,
      vectorScore: Math.max(0, cosineSimilarity(queryEmbedding, mockEmbedding(`${concept.title} ${body}`))),
      keywordScore: keyword,
      score: 0,
    };
  });

  const all = [...noteSources, ...conceptSources];
  if (!all.length) return [];
  const vectors = normalize(all.map((s) => s.vectorScore));
  const keywords = normalize(all.map((s) => s.keywordScore));
  all.forEach((s, i) => {
    s.score = Math.round((VECTOR_WEIGHT * (vectors[i] ?? 0) + KEYWORD_WEIGHT * (keywords[i] ?? 0)) * 1000) / 1000;
  });

  const notes = all.filter((s) => s.kind === "note").sort((a, b) => b.score - a.score).slice(0, Math.max(2, k - 2));
  const relatedConcepts = all
    .filter((s) => s.kind === "concept")
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  return [...notes, ...relatedConcepts].sort((a, b) => b.score - a.score).slice(0, k);
}

function safeEmbedding(json: string) {
  try {
    const value: unknown = JSON.parse(json);
    if (!Array.isArray(value)) return [];
    return value.filter((v): v is number => typeof v === "number");
  } catch {
    return [];
  }
}

function safeContent(json: string) {
  try {
    const value: unknown = JSON.parse(json);
    if (!value || typeof value !== "object") return "";
    const obj = value as { definition?: unknown; why?: unknown };
    return [typeof obj.definition === "string" ? obj.definition : "", typeof obj.why === "string" ? obj.why : ""].join(" ");
  } catch {
    return "";
  }
}

function splitSentences(text: string) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[。！？!?])/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

function bestSentence(content: string, question: string) {
  const terms = [...new Set(tokenizeForEmbedding(question))].filter((t) => t.length >= 2 || /[\u4e00-\u9fff]/.test(t));
  let best = "";
  let bestScore = -1;
  for (const sentence of splitSentences(content)) {
    if (sentence.length > 190) continue;
    let score = 0;
    for (const term of terms) if (sentence.includes(term)) score += 1;
    score += Math.min(4, sentence.length / 40);
    if (score > bestScore) {
      bestScore = score;
      best = sentence;
    }
  }
  return best || splitSentences(content)[0] || content.slice(0, 160);
}

export function buildExtractiveAnswer(question: string, sources: RetrievedSource[]) {
  if (!sources.length) {
    return {
      answer:
        "你的资料库里还没有可引用的内容。先完成一次训练，或到「导入资料」粘贴一篇笔记，再回来提问。",
      citations: [],
      mode: "empty" as const,
    };
  }
  const top = sources.slice(0, 3);
  const picked: { text: string; cite: number; title: string; kind: "note" | "concept" }[] = [];
  for (const [i, source] of top.entries()) {
    const sentence = bestSentence(source.content, question);
    if (!sentence) continue;
    if (picked.some((p) => sentence.includes(p.text.slice(0, 18)))) continue;
    picked.push({ text: sentence, cite: i + 1, title: source.title, kind: source.kind });
  }
  const lead = picked[0];
  const second = picked[1];
  const sourceLabel = lead?.kind === "note" ? `你的笔记《${lead.title}》` : `概念卡「${lead?.title ?? ""}」`;
  const answer = [
    lead ? `先给一个直接回答：${lead.text} [${lead.cite}]` : "",
    second ? `再补一句边界：${second.text} [${second.cite}]` : "",
    lead ? `如果要讲给别人，可以按「判断 → 理由 → 例子 → 代价」四步展开。这条回答主要来自${sourceLabel}。` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    answer,
    citations: top.map((s, i) => ({
      index: i + 1,
      title: s.title,
      heading: s.heading,
      href: s.href,
      excerpt: s.content.slice(0, 120),
      score: s.score,
    })),
    mode: "extractive" as const,
  };
}
