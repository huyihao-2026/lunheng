import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function GET() {
  const user = await requireUser();
  const [sessions, notes, progress, stats, badges] = await Promise.all([
    prisma.session.findMany({
      where: { userId: user.id },
      orderBy: { startedAt: "desc" },
      select: {
        id: true,
        mode: true,
        title: true,
        status: true,
        startedAt: true,
        durationSec: true,
        studySec: true,
        overall: true,
        grade: true,
        summary: true,
        transcript: true,
      },
    }),
    prisma.note.findMany({
      where: { userId: user.id },
      select: { id: true, title: true, summary: true, mastery: true, createdAt: true },
    }),
    prisma.conceptProgress.findMany({
      where: { userId: user.id },
      select: { conceptId: true, mastery: true, practiceCount: true, nextReviewAt: true },
    }),
    prisma.dailyStat.findMany({ where: { userId: user.id }, orderBy: { date: "asc" } }),
    prisma.badge.findMany({ where: { userId: user.id }, select: { type: true, earnedAt: true } }),
  ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    note: "论衡学习记录导出。录音与音频不在导出范围内。",
    user: {
      name: user.name,
      email: user.email,
      school: user.school,
      major: user.major,
      level: user.level,
      streak: user.streak,
      weeklyScore: user.weeklyScore,
      createdAt: user.createdAt,
    },
    sessions,
    notes,
    conceptProgress: progress,
    dailyStats: stats,
    badges,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="lunheng-learning-records.json"`,
      "Cache-Control": "no-store",
    },
  });
}
