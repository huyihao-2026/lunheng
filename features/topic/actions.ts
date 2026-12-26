"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { evaluateTranscript } from "@/lib/evaluation/evaluate";
import type { PauseInput } from "@/lib/evaluation/types";
import { dateKeyShanghai } from "@/lib/utils";

const submitSchema = z.object({
  sessionId: z.string().min(1),
  transcript: z.string().trim().min(10, "至少说一句完整的话").max(8000),
  durationSec: z.number().min(0).max(900),
  pauses: z
    .array(
      z.object({
        start: z.number().min(0).max(900),
        end: z.number().min(0).max(900),
        duration: z.number().min(0).max(120),
      }),
    )
    .max(400),
  inputMode: z.enum(["voice", "text"]),
});

export async function startTopicSession(topicId: string) {
  const user = await requireUser();
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  if (!topic) throw new Error("话题不存在。");

  const recent = await prisma.session.findFirst({
    where: {
      userId: user.id,
      topicId: topic.id,
      status: "in_progress",
      startedAt: { gte: new Date(Date.now() - 2 * 60 * 60 * 1000) },
    },
    orderBy: { startedAt: "desc" },
  });
  if (recent) redirect(`/training/topic?session=${recent.id}`);

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      mode: "training",
      status: "in_progress",
      title: topic.title,
      topicId: topic.id,
      traceJson: JSON.stringify([{ type: "topic_start", at: new Date().toISOString(), code: topic.code }]),
    },
  });
  revalidatePath("/training/topic");
  redirect(`/training/topic?session=${session.id}`);
}

export async function startTopicSessionForm(formData: FormData) {
  const topicId = String(formData.get("topicId") ?? "");
  if (!topicId) throw new Error("缺少话题。");
  await startTopicSession(topicId);
}

export async function submitTopicSession(input: {
  sessionId: string;
  transcript: string;
  durationSec: number;
  pauses: PauseInput[];
  inputMode: "voice" | "text";
}) {
  const parsed = submitSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "提交内容不完整" };
  }
  const user = await requireUser();
  const session = await prisma.session.findFirst({
    where: { id: parsed.data.sessionId, userId: user.id },
    include: { topic: true },
  });
  if (!session || !session.topic) throw new Error("话题训练不存在，或不属于当前账号。");
  if (session.status === "completed") redirect(`/sessions/${session.id}`);

  const evaluation = evaluateTranscript({
    topic: session.topic.title,
    transcript: parsed.data.transcript,
    durationSec: parsed.data.durationSec,
    pauses: parsed.data.pauses,
  });
  const now = new Date();
  const durationSec = Math.round(parsed.data.durationSec > 0 ? parsed.data.durationSec : evaluation.metrics.durationSec);
  const trace = (() => {
    try {
      const value = JSON.parse(session.traceJson) as unknown;
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  })();

  const todayKey = dateKeyShanghai(now);

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.session.update({
      where: { id: session.id },
      data: {
        status: "completed",
        transcript: parsed.data.transcript,
        durationSec,
        endedAt: now,
        metricsJson: JSON.stringify(evaluation.metrics),
        scoresJson: JSON.stringify(evaluation.scores),
        feedbackJson: JSON.stringify({
          version: evaluation.version,
          model: evaluation.model,
          issues: evaluation.issues,
          rewrite: evaluation.rewrite,
          nextAction: evaluation.nextAction,
          nextActionWhy: evaluation.nextActionWhy,
          highlights: evaluation.highlights,
          tags: evaluation.tags,
          structure: evaluation.structure,
          angles: (() => {
            try {
              return JSON.parse(session.topic?.anglesJson ?? "[]") as unknown;
            } catch {
              return [];
            }
          })(),
          inputMode: parsed.data.inputMode,
        }),
        traceJson: JSON.stringify([
          ...trace,
          { type: "submit", at: now.toISOString(), inputMode: parsed.data.inputMode, durationSec },
          { type: "evaluate", at: now.toISOString(), engine: evaluation.model },
        ]),
        overall: evaluation.overall,
        grade: evaluation.grade,
        summary: evaluation.summary,
      },
    });

    await tx.turn.create({
      data: {
        sessionId: session.id,
        role: "user",
        text: parsed.data.transcript,
        seq: 0,
        startMs: 0,
        endMs: durationSec * 1000,
        scoresJson: JSON.stringify(evaluation.scores),
      },
    });

    const minutes = Math.max(1, Math.round(durationSec / 60));
    await tx.dailyStat.upsert({
      where: { userId_date: { userId: user.id, date: todayKey } },
      update: { minutes: { increment: minutes }, sessions: { increment: 1 }, xp: { increment: evaluation.overall * 2 } },
      create: {
        userId: user.id,
        date: todayKey,
        minutes,
        sessions: 1,
        xp: evaluation.overall * 2,
        completed: false,
      },
    });

    // 话题训练只记练习量与 XP；按产品规则不单独计入连续打卡，也不刷排行榜分。
    await tx.user.update({
      where: { id: user.id },
      data: { xp: { increment: evaluation.overall * 2 } },
    });

    return { id: updated.id };
  });

  revalidatePath("/practice");
  revalidatePath("/training/topic");
  revalidatePath(`/sessions/${result.id}`);
  redirect(`/sessions/${result.id}`);
}
