import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/session";
import { buildExtractiveAnswer, retrieveKnowledge } from "@/lib/rag/retrieve";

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
  const result = buildExtractiveAnswer(parsed.data.question, sources);
  return NextResponse.json({
    ...result,
    retrieval: { vectorWeight: 0.55, keywordWeight: 0.45, count: sources.length },
  });
}
