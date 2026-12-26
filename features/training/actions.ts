"use server";

import { organizeNote } from "@/lib/voice/editor";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { evaluateTranscript } from "@/lib/evaluation/evaluate";
import { enhanceEvaluation } from "@/lib/ai/judge";
import type { PauseInput } from "@/lib/evaluation/types";
import { dateKeyShanghai } from "@/lib/utils";

const noteSchema = z.object({
  sessionId: z.string().min(1),
  note: z.string().max(8000),
  studySec: z.number().int().min(0).max(7200),
});

const submitSchema = z.object({
  sessionId: z.string().min(1),
  transcript: z.string().trim().min(10, "至少说一句完整的话").max(6000),
  durationSec: z.number().min(0).max(1800),
  pauses: z
    .array(
      z.object({
        start: z.number().min(0).max(7200),
        end: z.number().min(0).max(7200),
        duration: z.number().min(0).max(120),
      }),
    )
    .max(300),
  studySec: z.number().int().min(0).max(7200),
  inputMode: z.enum(["voice", "text"]),
});

async function ownedSession(sessionId: string, userId: string) {
  const session = await prisma.session.findFirst({
    where: { id: sessionId, userId },
    include: { concept: true },
  });
  if (!session) throw new Error("训练记录不存在，或不属于当前账号。");
  return session;
}

export async function saveTrainingNote(input: { sessionId: string; note: string; studySec: number }) {
  const parsed = noteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "笔记格式不正确" };
  const user = await requireUser();
  const session = await ownedSession(parsed.data.sessionId, user.id);
  if (session.status === "completed") return { ok: false, message: "本次训练已结束" };

  const existing = await prisma.note.findFirst({
    where: { sessionId: session.id, userId: user.id },
  });
  const title = session.concept?.title ?? session.title ?? "训练笔记";
  if (existing) {
    await prisma.note.update({
      where: { id: existing.id },
      data: { contentMd: parsed.data.note, title },
    });
  } else if (parsed.data.note.trim()) {
    await prisma.note.create({
      data: {
        userId: user.id,
        sessionId: session.id,
        conceptId: session.conceptId,
        title,
        summary: "训练中写下的笔记",
        contentMd: parsed.data.note,
        mastery: 2,
        sourceMode: "training",
      },
    });
  }
  await prisma.session.update({
    where: { id: session.id },
    data: { studySec: Math.max(session.studySec, parsed.data.studySec) },
  });
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function submitTrainingSession(input: {
  sessionId: string;
  transcript: string;
  durationSec: number;
  pauses: PauseInput[];
  studySec: number;
  inputMode: "voice" | "text";
}) {
  const parsed = submitSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "提交内容不完整" };
  }
  const user = await requireUser();
  const session = await ownedSession(parsed.data.sessionId, user.id);
  if (session.status === "completed") redirect(`/sessions/${session.id}`);

  const topic = session.concept?.title ?? session.title ?? "";
  const definition = session.concept?.oneLiner ?? "";
  const baseEvaluation = evaluateTranscript({
    topic, definition,
    transcript: parsed.data.transcript,
    durationSec: parsed.data.durationSec,
    pauses: parsed.data.pauses,
  });
  const evaluation = baseEvaluation.metrics.hasClaim
    ? await enhanceEvaluation(baseEvaluation, parsed.data.transcript, user.id)
    : baseEvaluation;
  const now = new Date();
  const durationSec = parsed.data.durationSec > 0 ? Math.round(parsed.data.durationSec) : evaluation.metrics.durationSec;
  const studySec = Math.min(7200, Math.max(session.studySec, parsed.data.studySec));

  const trace = (() => {
    try {
      const parsedTrace = JSON.parse(session.traceJson) as unknown;
      return Array.isArray(parsedTrace) ? parsedTrace : [];
    } catch {
      return [];
    }
  })();

  const previousProgress = session.conceptId
    ? await prisma.conceptProgress.findUnique({
        where: { userId_conceptId: { userId: user.id, conceptId: session.conceptId } },
      })
    : null;
  const mastery = previousProgress
    ? Math.round(previousProgress.mastery * 0.65 + evaluation.overall * 0.35)
    : Math.round(evaluation.overall * 0.6);
  const reviewDays = evaluation.overall >= 85 ? 7 : evaluation.overall >= 75 ? 3 : 1;
  const nextReviewAt = new Date(now.getTime() + reviewDays * 24 * 60 * 60 * 1000);

  const todayKey = dateKeyShanghai(now);
  const yesterdayKey = dateKeyShanghai(new Date(now.getTime() - 24 * 60 * 60 * 1000));

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.session.update({
      where: { id: session.id },
      data: {
        status: "completed",
        transcript: parsed.data.transcript,
        durationSec,
        studySec,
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
          inputMode: parsed.data.inputMode,
          aiProvider: evaluation.aiProvider,
        }),
        traceJson: JSON.stringify([
          ...trace,
          { type: "submit", at: now.toISOString(), inputMode: parsed.data.inputMode, durationSec },
          { type: "evaluate", at: now.toISOString(), engine: evaluation.model, provider: evaluation.aiProvider },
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

    const existingNote = await tx.note.findFirst({ where: { sessionId: session.id, userId: user.id } });
    const outline = organizeNote(parsed.data.transcript, topic, definition);
    const suggestions = evaluation.aiProvider === "openai" ? evaluation.rewrite
      .filter(pair => parsed.data.transcript.includes(pair.original) && pair.original !== pair.improved)
      .map(pair => pair.original + "\n建议：" + pair.improved + "\n原因：" + pair.note) : [];
    const contentMd = [outline, suggestions.length ? "【表达建议】\n" + suggestions.join("\n\n") : "",
      existingNote?.contentMd.trim() ? "【我的手记】\n" + existingNote.contentMd : ""].filter(Boolean).join("\n\n");

    if (session.conceptId) {
      await tx.conceptProgress.upsert({
        where: { userId_conceptId: { userId: user.id, conceptId: session.conceptId } },
        update: {
          mastery,
          practiceCount: { increment: 1 },
          lastPracticedAt: now,
          nextReviewAt,
        },
        create: {
          userId: user.id,
          conceptId: session.conceptId,
          mastery,
          practiceCount: 1,
          lastPracticedAt: now,
          nextReviewAt,
        },
      });
      if (existingNote) {
        await tx.note.update({
          where: { id: existingNote.id },
          data: {
            contentMd,
            summary: evaluation.summary,
            mastery: Math.min(5, Math.round(mastery / 20)),
            nextReviewAt,
          },
        });
      } else {
        await tx.note.create({
          data: {
            userId: user.id,
            sessionId: session.id,
            conceptId: session.conceptId,
            title: session.concept?.title ?? session.title ?? "训练笔记",
            summary: evaluation.summary,
            contentMd,
            mastery: Math.min(5, Math.round(mastery / 20)),
            sourceMode: "training",
            nextReviewAt,
          },
        });
      }
    }

    const todayStat = await tx.dailyStat.findUnique({
      where: { userId_date: { userId: user.id, date: todayKey } },
    });
    const minutes = Math.max(1, Math.round((durationSec + studySec) / 60));
    await tx.dailyStat.upsert({
      where: { userId_date: { userId: user.id, date: todayKey } },
      update: { minutes: { increment: minutes }, sessions: { increment: 1 }, xp: { increment: evaluation.overall * 2 }, completed: true },
      create: { userId: user.id, date: todayKey, minutes, sessions: 1, xp: evaluation.overall * 2, completed: true },
    });

    if (!todayStat) {
      const yesterdayStat = await tx.dailyStat.findUnique({
        where: { userId_date: { userId: user.id, date: yesterdayKey } },
      });
      const nextStreak = yesterdayStat?.completed ? user.streak + 1 : 1;
      await tx.user.update({
        where: { id: user.id },
        data: {
          streak: nextStreak,
          longestStreak: Math.max(user.longestStreak, nextStreak),
          weeklyScore: { increment: 8 },
          xp: { increment: evaluation.overall * 2 },
        },
      });
    } else {
      await tx.user.update({
        where: { id: user.id },
        data: { weeklyScore: { increment: 8 }, xp: { increment: evaluation.overall * 2 } },
      });
    }

    const existingBadge = await tx.badge.findFirst({ where: { userId: user.id, type: "first_session" } });
    if (!existingBadge) {
      await tx.badge.create({ data: { userId: user.id, type: "first_session" } });
    }

    return { id: updated.id, overall: evaluation.overall };
  });

  revalidatePath("/practice");
  revalidatePath(`/sessions/${result.id}`);
  redirect(`/sessions/${result.id}`);
}
