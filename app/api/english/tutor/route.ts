import { NextResponse } from "next/server";
import { z } from "zod";
import { shadowingSentences } from "@/lib/data/shadowing";
import { tutorShadowing } from "@/lib/ai/tutor";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const bodySchema = z.object({
  sentenceId: z.number().int().min(1).max(100),
  transcript: z.string().trim().min(1).max(500),
  scores: z.object({
    accuracy: z.number().min(0).max(100),
    stress: z.number().min(0).max(100),
    fluency: z.number().min(0).max(100),
  }),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "未登录" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是 JSON" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "参数不合法" }, { status: 400 });
  }

  const sentence = shadowingSentences.find((item) => item.id === parsed.data.sentenceId);
  if (!sentence) return NextResponse.json({ error: "句子不存在" }, { status: 404 });

  const tip = await tutorShadowing(user.id, {
    sentence,
    transcript: parsed.data.transcript,
    scores: parsed.data.scores,
  });
  return NextResponse.json(tip);
}
