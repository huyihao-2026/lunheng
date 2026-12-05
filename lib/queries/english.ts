import { prisma } from "@/lib/db";

export const ENGLISH_TARGETS = ["CET4", "CET6"] as const;
export type EnglishTarget = (typeof ENGLISH_TARGETS)[number];

export const TARGET_LABEL: Record<EnglishTarget, string> = {
  CET4: "CET4 · 四级核心",
  CET6: "CET6 · 六级进阶",
};

export type VocabWord = {
  id: string;
  lemma: string;
  ipa: string;
  pos: string;
  level: string;
  book: string;
  meaningZh: string;
  meaningEn: string;
  exampleEn: string;
  exampleZh: string;
  collocations: string[];
  derivatives: string[];
  chinglishTip: string;
  mnemonic: string;
  frequency: number;
  status: "new" | "review" | "mastered";
  ease: number;
  lapses: number;
  reps: number;
};

export type VocabularyHome = {
  target: EnglishTarget;
  targetLabel: string;
  groupNo: number;
  groupCount: number;
  groupSize: number;
  bookTotal: number;
  words: VocabWord[];
  learned: number;
  dueCount: number;
  weak: { lemma: string; lapses: number }[];
  retention: number;
  retentionDelta: number | null;
  totalWords: number;
  counts: { target: EnglishTarget; count: number }[];
  todayReviewed: number;
  weeklyCounts: number[];
  consecutiveWrong: number;
  streak: number;
  quizReady: boolean;
};

function parseList(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function isTarget(value: string | null | undefined): value is EnglishTarget {
  return value === "CET4" || value === "CET6";
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function getVocabularyHome(
  userId: string,
  opts: { target?: string; group?: string; size?: string } = {},
): Promise<VocabularyHome> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { englishTarget: true, wordGroupSize: true, streak: true },
  });

  const target: EnglishTarget = isTarget(opts.target)
    ? opts.target
    : isTarget(user?.englishTarget)
      ? user.englishTarget
      : "CET4";
  const groupSize = clamp(Number(opts.size) || user?.wordGroupSize || 20, 5, 50);

  const bookWords = await prisma.word.findMany({
    where: { level: target },
    include: { progress: { where: { userId }, take: 1 } },
    orderBy: [{ frequency: "desc" }, { lemma: "asc" }],
  });

  const bookTotal = bookWords.length;
  const groupCount = Math.max(1, Math.ceil(bookTotal / groupSize));
  const rawGroup = Number(opts.group);
  const groupNo = Number.isFinite(rawGroup) ? clamp(Math.trunc(rawGroup), 1, groupCount) : 1;
  const group = bookWords.slice((groupNo - 1) * groupSize, groupNo * groupSize).map((w) => {
    const p = w.progress[0];
    return {
      id: w.id,
      lemma: w.lemma,
      ipa: w.ipa,
      pos: w.pos,
      level: w.level,
      book: w.book,
      meaningZh: w.meaningZh,
      meaningEn: w.meaningEn,
      exampleEn: w.exampleEn,
      exampleZh: w.exampleZh,
      collocations: parseList(w.collocationsJson),
      derivatives: parseList(w.derivativesJson),
      chinglishTip: w.chinglishTip,
      mnemonic: w.mnemonic,
      frequency: w.frequency,
      status: (p?.status as VocabWord["status"] | undefined) ?? "new",
      ease: p?.ease ?? 2.5,
      lapses: p?.lapses ?? 0,
      reps: p?.reps ?? 0,
    } satisfies VocabWord;
  });

  const allProgress = await prisma.wordProgress.findMany({
    where: { userId, word: { level: target } },
    include: { word: true },
    orderBy: { lapses: "desc" },
  });
  const dueCount = allProgress.filter((p) => p.dueAt && p.dueAt <= new Date()).length;
  const weak = allProgress
    .filter((p) => p.lapses > 0)
    .slice(0, 3)
    .map((p) => ({ lemma: p.word.lemma, lapses: p.lapses }));
  const learned = group.filter((w) => w.status !== "new").length;
  const avgEase = allProgress.length ? allProgress.reduce((sum, p) => sum + p.ease, 0) / allProgress.length : 0;
  const retention = allProgress.length ? Math.round(clamp(39 + avgEase * 16, 40, 96)) : 0;

  const today = startOfToday();
  const weekStart = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
  const [todayReviews, weekReviews, counts] = await Promise.all([
    prisma.review.findMany({
      where: { userId, createdAt: { gte: today }, word: { level: target } },
      select: { wordId: true },
    }),
    prisma.review.findMany({
      where: { userId, createdAt: { gte: weekStart }, word: { level: target } },
      select: { createdAt: true },
    }),
    prisma.word.groupBy({ by: ["level"], _count: { _all: true } }),
  ]);

  const weeklyCounts = Array.from({ length: 7 }).map((_, i) => {
    const day = new Date(today.getTime() - (6 - i) * 24 * 60 * 60 * 1000);
    const end = new Date(day.getTime() + 24 * 60 * 60 * 1000);
    return weekReviews.filter((r) => r.createdAt >= day && r.createdAt < end).length;
  });

  const targetCounts = ENGLISH_TARGETS.map((t) => ({
    target: t,
    count: counts.find((c) => c.level === t)?._count._all ?? 0,
  }));

  return {
    target,
    targetLabel: TARGET_LABEL[target],
    groupNo,
    groupCount,
    groupSize,
    bookTotal,
    words: group,
    learned,
    dueCount,
    weak,
    retention,
    retentionDelta: null,
    totalWords: bookTotal,
    counts: targetCounts,
    todayReviewed: new Set(todayReviews.map((r) => r.wordId)).size,
    weeklyCounts,
    consecutiveWrong: allProgress.filter((p) => p.lapses >= 2).length,
    streak: user?.streak ?? 0,
    quizReady: group.length >= 5,
  };
}
