import { prisma } from "@/lib/db";
import { evaluateTranscript } from "@/lib/evaluation/evaluate";
import { buildSimulationFeedback, scenarioFromRow } from "@/lib/simulation/engine";
import { dateKeyShanghai } from "@/lib/utils";

export async function finalizeSimulationSession(userId: string, sessionId: string) {
  const session = await prisma.session.findFirst({
    where: { id: sessionId, userId, mode: "simulation" },
    include: { scenario: true, turns: { orderBy: { seq: "asc" } } },
  });
  if (!session || !session.scenario) throw new Error("面试不存在，或不属于当前账号。");
  if (session.status === "completed") return { id: session.id, already: true as const };

  const scenario = scenarioFromRow(session.scenario);
  const userTurns = session.turns.filter((t) => t.role === "user" && t.text.trim());
  const answers = userTurns.map((t) => t.text);
  if (!answers.length) throw new Error("还没有回答，至少完成一轮再结束。");
  const questions = userTurns.map((turn) => {
    const prior = session.turns.filter((t) => t.role === "interviewer" && t.seq < turn.seq).at(-1);
    if (!prior) return scenario.questions[0]?.q ?? "面试提问";
    const marker = prior.text.lastIndexOf("第一个问题：");
    return marker >= 0 ? prior.text.slice(marker + "第一个问题：".length).trim() : prior.text;
  });

  const now = new Date();
  const durationSec = Math.min(900, Math.max(30, Math.round((now.getTime() - session.startedAt.getTime()) / 1000)));
  const evaluation = evaluateTranscript({ transcript: answers.join("\n"), durationSec, pauses: [] });
  const feedback = buildSimulationFeedback(scenario, questions, answers, evaluation);

  const todayKey = dateKeyShanghai(now);
  const minutes = Math.max(1, Math.round(durationSec / 60));

  await prisma.$transaction(async (tx) => {
    await tx.session.update({
      where: { id: session.id },
      data: {
        status: "completed",
        endedAt: now,
        durationSec,
        transcript: answers.join("\n"),
        metricsJson: JSON.stringify(evaluation.metrics),
        scoresJson: JSON.stringify({
          clarity: evaluation.scores.clarity,
          structure: evaluation.scores.structure,
          diction: evaluation.scores.diction,
          fluency: evaluation.scores.fluency,
          six: evaluation.scores.six,
          simulation: feedback.radar,
        }),
        feedbackJson: JSON.stringify({
          version: evaluation.version,
          model: evaluation.model,
          tags: [feedback.radar[0]?.label ?? "面试", feedback.radar[1]?.label ?? "表达"],
          summary: evaluation.summary,
          issues: evaluation.issues,
          rewrite: evaluation.rewrite,
          nextAction: evaluation.nextAction,
          nextActionWhy: evaluation.nextActionWhy,
          highlights: evaluation.highlights,
          structure: evaluation.structure,
          simulation: feedback,
        }),
        overall: evaluation.overall,
        grade: evaluation.grade,
        summary: feedback.recommendation,
        traceJson: JSON.stringify([
          ...(() => {
            try {
              const parsed = JSON.parse(session.traceJson) as unknown;
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return [];
            }
          })(),
          { type: "finish", at: now.toISOString(), rounds: answers.length, engine: evaluation.model },
        ]),
      },
    });

    await tx.dailyStat.upsert({
      where: { userId_date: { userId, date: todayKey } },
      update: {
        minutes: { increment: minutes },
        sessions: { increment: 1 },
        xp: { increment: evaluation.overall * 2 },
        completed: true,
      },
      create: {
        userId,
        date: todayKey,
        minutes,
        sessions: 1,
        xp: evaluation.overall * 2,
        completed: true,
      },
    });

    await tx.user.update({
      where: { id: userId },
      data: { xp: { increment: evaluation.overall * 2 }, weeklyScore: { increment: 5 } },
    });
  });

  return { id: session.id, already: false as const, overall: evaluation.overall };
}
