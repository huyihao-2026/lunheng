import "server-only";

import { prisma } from "@/lib/db";
import { dateKeyShanghai, safeParseJson } from "@/lib/utils";

type SessionMetrics = {
  pauseCount?: number;
  pausePerMin?: number;
  fillerCount?: number;
  fillerPerMin?: number;
  speechRate?: number;
  structureScore?: number;
};

export type PracticeHomeData = Awaited<ReturnType<typeof getPracticeHome>>;

export async function getPracticeHome(userId: string) {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);

  const [due, fallback, sessions, stats, recentSessions, todayFull, completedTrainingCount] = await Promise.all([
    prisma.conceptProgress.findMany({
      where: { userId, concept: { depth: "deep" } },
      include: { concept: true },
      orderBy: [{ nextReviewAt: "asc" }, { mastery: "asc" }],
      take: 12,
    }),
    // 新用户的第一课从生活里能观察到的概念开始，而不是最抽象的正义理论。
    prisma.concept
      .findFirst({ where: { slug: "survivorship-bias", depth: "deep", reviewed: true } })
      .then((starter) =>
        starter ??
        prisma.concept.findFirst({
          where: { depth: "deep", reviewed: true },
          orderBy: { order: "asc" },
        }),
      ),
    prisma.session.findMany({
      where: { userId, startedAt: { gte: weekAgo } },
      select: { id: true, startedAt: true, status: true, conceptId: true, mode: true },
    }),
    prisma.dailyStat.findMany({
      where: { userId },
      orderBy: { date: "asc" },
    }),
    prisma.session.findMany({
      where: { userId, status: "completed" },
      orderBy: { startedAt: "desc" },
      take: 12,
      select: { id: true, startedAt: true, overall: true, metricsJson: true, mode: true },
    }),
    prisma.session.findFirst({
      where: {
        userId,
        mode: "training",
        conceptId: { not: null },
        status: "completed",
        startedAt: { lte: now },
      },
      orderBy: { startedAt: "desc" },
      include: { concept: true },
    }),
    prisma.session.count({
      where: { userId, mode: "training", conceptId: { not: null }, status: "completed" },
    }),
  ]);

  const todayKey = dateKeyShanghai(now);
  const monthKey = todayKey.slice(0, 7);
  const dayOfWeek = now.getDay();
  const mondayOffset = (dayOfWeek + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - mondayOffset);

  const todaySession = sessions.find(
    (s) =>
      s.startedAt <= now &&
      dateKeyShanghai(s.startedAt) === todayKey &&
      s.status !== "failed" &&
      Boolean(s.conceptId),
  );

  const dueNow = due.filter((d) => !d.nextReviewAt || d.nextReviewAt <= now);
  const candidate = dueNow[0] ?? due[0];
  const todayTraining =
    todayFull && dateKeyShanghai(todayFull.startedAt) === todayKey ? todayFull : null;
  const todayConcept = todayTraining?.concept || candidate?.concept || fallback;

  const sevenDays = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = dateKeyShanghai(d);
    const stat = stats.find((s) => s.date === key);
    return {
      key,
      date: d,
      label: ["一", "二", "三", "四", "五", "六", "日"][i] ?? "",
      done: Boolean(stat?.completed),
      minutes: stat?.minutes ?? 0,
      future: key > todayKey,
    };
  });

  const weekDone = sevenDays.filter((d) => d.done && !d.future).length;

  const metrics = recentSessions
    .filter((s) => s.startedAt >= weekAgo)
    .map((s) => safeParseJson<SessionMetrics>(s.metricsJson, {}));
  const pauseVals = metrics.map((m) => m.pausePerMin).filter((n): n is number => typeof n === "number");
  const fillerVals = metrics.map((m) => m.fillerPerMin).filter((n): n is number => typeof n === "number");
  const structureVals = metrics.map((m) => m.structureScore).filter((n): n is number => typeof n === "number");
  const avg = (arr: number[]) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0);

  const monthStats = stats.filter((s) => s.date.startsWith(monthKey));
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const monthDone = monthStats.filter((s) => s.completed).length;

  return {
    todayConcept,
    // 当天已练过时保持原题，否则可从本次查询的候选中直接选题。
    candidateConcepts: todayTraining?.concept ? [] : due.slice(0, 10).map((item) => item.concept),
    todaySessionId: todaySession?.id ?? null,
    todayReportId: todaySession?.status === "completed" ? todaySession.id : null,
    completedTrainingCount,
    streak: await prisma.user.findUnique({ where: { id: userId }, select: { streak: true, longestStreak: true } }),
    weekDone,
    sevenDays,
    monthDone,
    daysInMonth,
    expression: {
      structure: structureVals[0] ?? avg(structureVals),
      pause: pauseVals[0] ?? 0,
      filler: Math.ceil(fillerVals[0] ?? 0),
      trend: recentSessions
        .filter((s) => s.startedAt >= weekAgo)
        .slice(0, 7)
        .reverse()
        .map((s) => ({ id: s.id, score: s.overall ?? 0, date: s.startedAt.toISOString() })),
    },
    totalConcepts: await prisma.concept.count({ where: { reviewed: true } }),
    curatorCandidates: due.slice(0, 10).map((item) => ({
      slug: item.concept.slug,
      title: item.concept.title,
      domain: item.concept.domain,
      mastery: item.mastery,
      reason:
        !item.nextReviewAt || item.nextReviewAt <= now
          ? "已到复习时间"
          : `掌握度 ${item.mastery}% · 最近练得少`,
    })),
  };
}
