/**
 * V2 新用户真实性审计：不依赖页面文案，直接查库 + 查接口数据。
 * 运行：pnpm exec tsx scripts/audit-new-user.ts [email]
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2] ?? "v2audit68266636@lunheng.app";
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.log(JSON.stringify({ ok: false, reason: "user not found", email }, null, 2));
    process.exitCode = 1;
    return;
  }

  const [
    sessions,
    completedSessions,
    conceptProgress,
    wordProgress,
    reviews,
    dailyStats,
    badges,
    notes,
    words,
    usersWithScore,
  ] = await Promise.all([
    prisma.session.count({ where: { userId: user.id } }),
    prisma.session.count({ where: { userId: user.id, status: "completed" } }),
    prisma.conceptProgress.count({ where: { userId: user.id } }),
    prisma.wordProgress.count({ where: { userId: user.id } }),
    prisma.review.count({ where: { userId: user.id } }),
    prisma.dailyStat.count({ where: { userId: user.id } }),
    prisma.badge.count({ where: { userId: user.id } }),
    prisma.note.count({ where: { userId: user.id } }),
    prisma.word.groupBy({ by: ["level"], _count: true }),
    prisma.user.count({ where: { weeklyScore: { gt: 0 }, publicLeaderboard: true } }),
  ]);

  const ahead = await prisma.user.count({
    where: {
      publicLeaderboard: true,
      OR: [{ weeklyScore: { gt: user.weeklyScore } }, { weeklyScore: user.weeklyScore, streak: { gt: user.streak } }],
    },
  });

  console.log(
    JSON.stringify(
      {
        ok: true,
        email,
        user: {
          name: user.name,
          streak: user.streak,
          longestStreak: user.longestStreak,
          weeklyScore: user.weeklyScore,
          level: user.level,
          englishLevel: user.englishLevel,
          dailyMinutes: user.dailyMinutes,
          isDemo: "isDemo" in user ? user.isDemo : "n/a",
        },
        counts: {
          sessions,
          completedSessions,
          conceptProgress,
          wordProgress,
          reviews,
          dailyStats,
          badges,
          notes,
        },
        books: words,
        leaderboard: { rankedUsers: usersWithScore, ahead, impliedRank: ahead + 1 },
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
