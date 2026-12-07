import "server-only";

import { prisma } from "@/lib/db";
import { dateKeyShanghai, safeParseJson } from "@/lib/utils";
import type { Evaluation, EvaluationIssue, EvaluationMetrics, EvaluationScores } from "@/lib/evaluation/types";
import type { SimulationFeedback } from "@/lib/simulation/engine";

function shanghaiDayRange(date: Date) {
  const key = dateKeyShanghai(date);
  return {
    start: new Date(`${key}T00:00:00+08:00`),
    end: new Date(`${key}T23:59:59.999+08:00`),
  };
}

export async function getSessionReport(userId: string, sessionId: string) {
  const session = await prisma.session.findFirst({
    where: { id: sessionId, userId },
    include: {
      concept: true,
      notes: true,
      topic: true,
      scenario: true,
      turns: { orderBy: { seq: "asc" } },
    },
  });
  if (!session || session.status !== "completed") return null;

  const previousFilter = session.conceptId
    ? { conceptId: session.conceptId }
    : session.topicId
      ? { topicId: session.topicId }
      : session.scenarioId
        ? { scenarioId: session.scenarioId }
        : null;

  const [previous, todaySessions] = await Promise.all([
    previousFilter
      ? prisma.session.findFirst({
          where: {
            userId,
            ...previousFilter,
            status: "completed",
            startedAt: { lt: session.startedAt },
            id: { not: session.id },
          },
          orderBy: { startedAt: "desc" },
        })
      : Promise.resolve(null),
    prisma.session.count({
      where: {
        userId,
        startedAt: {
          gte: shanghaiDayRange(session.startedAt).start,
          lte: shanghaiDayRange(session.startedAt).end,
        },
        status: "completed",
      },
    }),
  ]);

  const metrics = safeParseJson<Partial<EvaluationMetrics>>(session.metricsJson, {});
  const scores = safeParseJson<Partial<EvaluationScores>>(session.scoresJson, {});
  const feedback = safeParseJson<{
    issues?: EvaluationIssue[];
    rewrite?: Evaluation["rewrite"];
    nextAction?: string;
    nextActionWhy?: string;
    highlights?: string[];
    tags?: string[];
    inputMode?: string;
    model?: string;
    aiProvider?: "mock" | "openai" | "mock-fallback";
    simulation?: SimulationFeedback;
  }>(session.feedbackJson, {});

  return {
    session,
    previous,
    todayCount: todaySessions,
    metrics,
    scores,
    feedback,
    note: session.notes[0] ?? null,
    delta: previous?.overall != null && session.overall != null ? session.overall - previous.overall : null,
  };
}

export type SessionReportData = NonNullable<Awaited<ReturnType<typeof getSessionReport>>>;
