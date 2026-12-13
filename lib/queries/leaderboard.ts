import { prisma } from "@/lib/db";
import { safeParseJson } from "@/lib/utils";

export type LeaderboardScope = "all" | "friends" | "level";

export type LeaderRow = {
  id: string;
  rank: number | null;
  name: string;
  avatarSeed: string;
  avatarUrl: string | null;
  school: string | null;
  level: number;
  streak: number;
  weeklyScore: number;
  isMe: boolean;
  isDemo: boolean;
  badges: string[];
};

export type LeaderboardData = {
  scope: LeaderboardScope;
  isDemoSeason: boolean;
  demoCount: number;
  rank: number | null;
  total: number;
  percentile: number | null;
  gapToPrevious: number | null;
  top: LeaderRow[];
  around: LeaderRow[];
  me: LeaderRow;
  streak: number;
  longestStreak: number;
  monthDone: number;
  todayMinutes: number;
  days: { date: string; label: string; done: boolean; today: boolean }[];
  compare: {
    hasPrevious: boolean;
    minutes: number;
    minutesDelta: number;
    sessions: number;
    sessionsDelta: number;
    avgScore: number;
    avgScoreDelta: number;
    fillerPerMin: number;
    fillerDelta: number;
  };
  observation: string | null;
  observationAction: string | null;
};

function dayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export async function getLeaderboard(
  userId: string,
  scope: LeaderboardScope = "all",
  includeDemo = false,
): Promise<LeaderboardData> {
  const [me, users, friendLinks] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.user.findMany({
      where: {
        publicLeaderboard: true,
        ...(includeDemo ? {} : { isDemo: false }),
      },
      select: {
        id: true,
        name: true,
        avatarSeed: true,
        avatarUrl: true,
        school: true,
        level: true,
        streak: true,
        weeklyScore: true,
        isDemo: true,
        _count: { select: { sessions: { where: { status: "completed" } } } },
      },
      orderBy: [{ weeklyScore: "desc" }, { streak: "desc" }, { id: "asc" }],
    }),
    prisma.friend.findMany({ where: { userId }, select: { friendId: true } }),
  ]);

  const friendIds = new Set([userId, ...friendLinks.map((f) => f.friendId)]);
  const eligible = users.filter((u) => u.weeklyScore > 0 || u._count.sessions > 0);
  let pool = eligible;
  if (scope === "friends") pool = eligible.filter((u) => friendIds.has(u.id));
  if (scope === "level") pool = eligible.filter((u) => u.level === me.level);
  pool = [...pool].sort(
    (a, b) => b.weeklyScore - a.weeklyScore || b.streak - a.streak || a.id.localeCompare(b.id),
  );

  const myIndex = pool.findIndex((u) => u.id === userId);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const previous = myIndex > 0 ? pool[myIndex - 1] : undefined;

  const badgesFor = (user: { streak: number; level: number }, rank: number | null) => {
    const badges: string[] = [];
    if (rank !== null && rank <= 8) badges.push("本季前 8");
    if (user.streak >= 30) badges.push("全勤 30 天");
    return badges;
  };

  const toRow = (u: (typeof users)[number], rank: number | null): LeaderRow => ({
    id: u.id,
    rank,
    name: u.name,
    avatarSeed: u.avatarSeed,
    avatarUrl: u.avatarUrl,
    school: u.school,
    level: u.level,
    streak: u.streak,
    weeklyScore: u.weeklyScore,
    isMe: u.id === userId,
    isDemo: u.isDemo,
    badges: badgesFor(u, rank),
  });

  const meRow: LeaderRow = {
    id: me.id,
    rank: myRank,
    name: me.name,
    avatarSeed: me.avatarSeed,
    avatarUrl: me.avatarUrl,
    school: me.school,
    level: me.level,
    streak: me.streak,
    weeklyScore: me.weeklyScore,
    isMe: true,
    isDemo: me.isDemo,
    badges: badgesFor(me, myRank),
  };

  const top = pool.slice(0, 8).map((u, i) => toRow(u, i + 1));
  const around =
    myIndex >= 0
      ? pool
          .slice(Math.max(0, myIndex - 1), Math.min(pool.length, myIndex + 2))
          .map((u, i) => toRow(u, Math.max(0, myIndex - 1) + i + 1))
      : [];

  const now = new Date();
  const stats = await prisma.dailyStat.findMany({
    where: { userId, date: { gte: dayKey(new Date(now.getTime() - 20 * 86400000)) } },
    orderBy: { date: "asc" },
  });
  const statByDate = new Map(stats.map((s) => [s.date, s]));

  const days = Array.from({ length: 21 }).map((_, i) => {
    const date = new Date(now.getTime() - (20 - i) * 86400000);
    const key = dayKey(date);
    return {
      date: key,
      label: "一二三四五六日"[date.getDay() === 0 ? 6 : date.getDay() - 1] ?? "",
      done: Boolean(statByDate.get(key)?.completed),
      today: i === 20,
    };
  });

  const sessions = await prisma.session.findMany({
    where: { userId, status: "completed" },
    orderBy: { startedAt: "desc" },
    take: 40,
  });
  const nowMs = now.getTime();
  const week = sessions.filter((s) => nowMs - s.startedAt.getTime() < 7 * 86400000);
  const lastWeek = sessions.filter((s) => {
    const d = nowMs - s.startedAt.getTime();
    return d >= 7 * 86400000 && d < 14 * 86400000;
  });

  const minutesOf = (rows: typeof sessions) =>
    Math.round(rows.reduce((sum, s) => sum + s.durationSec + s.studySec, 0) / 60);
  const avgOf = (rows: typeof sessions) =>
    rows.length ? Math.round((rows.reduce((sum, s) => sum + (s.overall ?? 0), 0) / rows.length) * 10) / 10 : 0;
  const fillerOf = (rows: typeof sessions) => {
    const withMetrics = rows.filter((s) => s.metricsJson && s.metricsJson !== "{}");
    if (!withMetrics.length) return 0;
    const vals = withMetrics.map((s) => {
      const m = safeParseJson<Record<string, number>>(s.metricsJson, {});
      return typeof m.fillerPerMin === "number" ? m.fillerPerMin : 0;
    });
    return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
  };

  const latest = sessions[0];
  const latestMetrics = safeParseJson<Record<string, number>>(latest?.metricsJson ?? "{}", {});
  const pausePerMin = latestMetrics.pausePerMin ?? 0;
  const hasSessions = sessions.length > 0;
  const observation = hasSessions
    ? me.isDemo
      ? `演示观察 · 这是一个用于展示的示例账号，最近一次每分钟停 ${pausePerMin} 次。`
      : pausePerMin >= 3
        ? `你的短板不是不练，是「停顿没有落对地方」：最近一次每分钟停 ${pausePerMin} 次。`
        : "你的表达已经能站住，下一步不是加内容，而是把「结论 → 例子 → 代价」固定成顺序。"
    : null;
  const observationAction = hasSessions
    ? pausePerMin >= 3
      ? "下一次复述，在例子前主动停 1 秒，只盯这一个动作。"
      : "下一次复述，开头先说结论，再补例子。"
    : null;

  return {
    scope,
    isDemoSeason: includeDemo && users.some((u) => u.isDemo),
    demoCount: users.filter((u) => u.isDemo).length,
    rank: myRank,
    total: pool.length,
    percentile: myRank
      ? Math.round(((pool.length - myRank) / Math.max(1, pool.length)) * 1000) / 10
      : null,
    gapToPrevious: previous ? Math.max(0, previous.weeklyScore - me.weeklyScore + 1) : null,
    top,
    around,
    me: meRow,
    streak: me.streak,
    longestStreak: me.longestStreak,
    monthDone: stats.filter((s) => s.completed).length,
    todayMinutes: statByDate.get(dayKey(now))?.minutes ?? 0,
    days,
    compare: {
      hasPrevious: lastWeek.length > 0,
      minutes: minutesOf(week),
      minutesDelta: lastWeek.length ? Math.round(((minutesOf(week) - minutesOf(lastWeek)) / Math.max(1, minutesOf(lastWeek))) * 100) : 0,
      sessions: week.length,
      sessionsDelta: week.length - lastWeek.length,
      avgScore: avgOf(week),
      avgScoreDelta: Math.round((avgOf(week) - avgOf(lastWeek)) * 10) / 10,
      fillerPerMin: fillerOf(week),
      fillerDelta: Math.round((fillerOf(week) - fillerOf(lastWeek)) * 10) / 10,
    },
    observation,
    observationAction,
  };
}
