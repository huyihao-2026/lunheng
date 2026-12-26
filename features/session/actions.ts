"use server";

import { organizeNote } from "@/lib/voice/editor";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { safeParseJson } from "@/lib/utils";
import type { Evaluation } from "@/lib/evaluation/types";

export async function saveSessionToLibrary(sessionId: string) {
  const user = await requireUser();
  const session = await prisma.session.findFirst({
    where: { id: sessionId, userId: user.id, status: "completed" },
    include: { concept: true },
  });
  if (!session) return { ok: false, message: "没有找到这次训练" };

  const existing = await prisma.note.findFirst({ where: { sessionId: session.id, userId: user.id } });
  if (existing) return { ok: true, message: "已经在知识库里了" };

  const feedback = safeParseJson<{ issues?: { title: string; advice: string }[] }>(session.feedbackJson, {});
  const issueText = (feedback.issues ?? []).map((i) => `- ${i.title}：${i.advice}`).join("\n");
  const note = await prisma.note.create({
    data: {
      userId: user.id,
      sessionId: session.id,
      conceptId: session.conceptId,
      title: session.title ?? "训练笔记",
      summary: session.summary ?? "来自一次训练复盘",
      contentMd: [
        "## 这次说了什么",
        organizeNote(session.transcript, session.concept?.title ?? session.title ?? "", session.concept?.oneLiner),
        "",
        "## 复盘提醒",
        issueText || "下次先给判断，再给理由。",
        "",
        "## 下次只改一件事",
        safeParseJson<{ nextAction?: string }>(session.feedbackJson, {}).nextAction ?? "",
      ].join("\n"),
      mastery: 3,
      sourceMode: "report",
      nextReviewAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });
  revalidatePath("/knowledge");
  return { ok: true, message: "已存入知识库", noteId: note.id };
}

export async function getReportExport(sessionId: string) {
  const user = await requireUser();
  const session = await prisma.session.findFirst({
    where: { id: sessionId, userId: user.id },
    include: { concept: true },
  });
  if (!session) return null;
  const evaluation = {
    scores: safeParseJson<Evaluation["scores"] | Record<string, never>>(session.scoresJson, {}),
    feedback: safeParseJson<Record<string, unknown>>(session.feedbackJson, {}),
  };
  const lines = [
    `# ${session.title ?? "训练复盘"}`,
    "",
    `- 日期：${session.startedAt.toISOString()}`,
    `- 得分：${session.overall ?? "—"}（${session.grade ?? "—"}）`,
    `- 时长：${session.durationSec} 秒`,
    "",
    "## 总评",
    session.summary ?? "",
    "",
    "## 原声转写",
    session.transcript,
    "",
    "## 四维得分",
    `- 清晰度：${(evaluation.scores as Record<string, number>).clarity ?? "—"}`,
    `- 结构：${(evaluation.scores as Record<string, number>).structure ?? "—"}`,
    `- 用词：${(evaluation.scores as Record<string, number>).diction ?? "—"}`,
    `- 流畅：${(evaluation.scores as Record<string, number>).fluency ?? "—"}`,
    "",
    "## 问题清单",
    ...((evaluation.feedback.issues as { title: string; evidence: string; advice: string }[] | undefined) ?? []).map(
      (i) => `- **${i.title}**：${i.evidence} 建议：${i.advice}`,
    ),
    "",
    "## 下次只改一件事",
    String(evaluation.feedback.nextAction ?? ""),
    "",
    "_由论衡 Lunheng 生成 · 演示数据_",
  ];
  return { filename: `lunheng-${session.id}.md`, content: lines.join("\n") };
}
