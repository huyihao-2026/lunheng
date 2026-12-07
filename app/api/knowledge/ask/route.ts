import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/session";
import { buildExtractiveAnswer, retrieveKnowledge } from "@/lib/rag/retrieve";
import { askLibrarian } from "@/lib/ai/librarian";

export const dynamic = "force-dynamic";

const schema = z.object({
  question: z.string().trim().min(3, "问题至少 3 个字").max(300, "问题太长了"),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式不正确" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "问题不合法" }, { status: 400 });
  }

  const user = await requireUser();
  const sources = await retrieveKnowledge(user.id, parsed.data.question);
  const extracted = buildExtractiveAnswer(parsed.data.question, sources);
  const fallbackIndexes = extracted.citations.map((item) => item.index);
  const librarian = await askLibrarian(
    user.id,
    parsed.data.question,
    sources.map((source) => ({ title: source.title, kind: source.kind, content: source.content })),
    { answer: extracted.answer, citations: fallbackIndexes },
  );
  const citations =
    librarian.provider === "openai"
      ? librarian.citationIndexes
          .map((index) => sources[index - 1])
          .filter((source): source is NonNullable<typeof source> => Boolean(source))
          .map((source, position) => ({
            index: librarian.citationIndexes[position] ?? position + 1,
            title: source.title,
            heading: source.heading,
            href: source.href,
            excerpt: source.content.slice(0, 120),
            score: source.score,
          }))
      : extracted.citations;
  return NextResponse.json({
    answer: librarian.provider === "openai" ? librarian.answer : extracted.answer,
    citations,
    mode: librarian.provider === "openai" ? "ai" : extracted.mode,
    provider: librarian.provider,
    retrieval: { vectorWeight: 0.55, keywordWeight: 0.45, count: sources.length },
  });
}
