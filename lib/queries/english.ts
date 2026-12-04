import { prisma } from "@/lib/db";

export const ENGLISH_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type EnglishLevel = (typeof ENGLISH_LEVELS)[number];

export const LEVEL_LABEL: Record<EnglishLevel, string> = {
  A1: "A1 · 基础高频",
  A2: "A2 · 日常高频",
  B1: "B1 · 进阶表达",
  B2: "B2 · CET-6 · 学术高频",
  C1: "C1 · 学术写作",
  C2: "C2 · 精确表达",
};

const LEVEL_INDEX: Record<EnglishLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 3, C1: 4, C2: 5 };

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

function parseList(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

const CURATED_B2 = [
  "ubiquitous",
  "paradigm",
  "coherent",
  "mitigate",
  "empirical",
  "arbitrary",
  "consensus",
  "inherent",
  "plausible",
  "ambiguous",
  "compelling",
  "constitute",
  "derive",
  "diminish",
  "attribute",
  "verify",
  "integrate",
  "regulate",
  "expand",
  "decline",
];

export async function getVocabularyHome(userId: string, requestedLevel?: string) {
  const level = (ENGLISH_LEVELS as readonly string[]).includes(requestedLevel ?? "")
    ? (requestedLevel as EnglishLevel)
    : "B2";

  const words = await prisma.word.findMany({
    include: { progress: { where: { userId }, take: 1 } },
    orderBy: [{ level: "asc" }, { frequency: "desc" }],
  });

  const levelWords = words.filter((w) => w.level === level);
  const nextLevel = ENGLISH_LEVELS[ENGLISH_LEVELS.indexOf(level) + 1];
  const fallback = nextLevel ? words.filter((w) => w.level === nextLevel) : [];
  const orderedLevel = [...levelWords].sort((a, b) => {
    const ai = CURATED_B2.indexOf(a.lemma);
    const bi = CURATED_B2.indexOf(b.lemma);
    if (ai !== bi) {
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    }
    return b.frequency - a.frequency;
  });
  const group = [...orderedLevel, ...fallback].slice(0, 20).map((w) => {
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

  const progress = await prisma.wordProgress.findMany({
    where: { userId },
    include: { word: true },
    orderBy: { lapses: "desc" },
  });
  const dueCount = progress.filter((p) => p.dueAt && p.dueAt <= new Date()).length;
  const weak = progress.filter((p) => p.lapses > 0).slice(0, 3);
  const learned = group.filter((w) => w.status !== "new").length;
  const avgEase = progress.length ? progress.reduce((sum, p) => sum + p.ease, 0) / progress.length : 2.5;
  const retention = Math.round(Math.max(40, Math.min(96, 39 + avgEase * 16)));

  const counts = ENGLISH_LEVELS.map((l) => ({
    level: l,
    count: words.filter((w) => w.level === l).length,
  }));

  return {
    level,
    levelLabel: LEVEL_LABEL[level],
    groupNo: LEVEL_INDEX[level],
    words: group,
    totalWords: words.length,
    learned,
    dueCount,
    weak: weak.map((p) => ({ lemma: p.word.lemma, lapses: p.lapses })),
    retention,
    counts,
    todayReviewed: learned,
    quizReady: group.length >= 8,
  };
}
