/**
 * 论衡种子脚本：零网络、确定性。生成 360 概念、30 话题、8 场景、120 词、Demo 演示账号与可选 440 演示学员。
 * 运行：pnpm db:seed
 */
import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { mockEmbedding } from "../lib/rag/embedding";
import { deepConceptsA } from "./seed-data/concepts-deep-a";
import { deepConceptsB } from "./seed-data/concepts-deep-b";
import { briefConceptsA } from "./seed-data/concepts-brief-a";
import { briefConceptsB } from "./seed-data/concepts-brief-b";
import { briefConceptsC } from "./seed-data/concepts-brief-c";
import { additionalConcepts } from "./seed-data/concepts";
import { topicSeeds } from "./seed-data/topics";
import { scenarioSeeds } from "./seed-data/scenarios";
import { wordSeeds } from "./seed-data/words";
import { cet6ExtraWords } from "./seed-data/words-cet6-extra";
import { TARGET_DOMAIN_COUNTS, type ConceptSeed, type Domain } from "./seed-data/types";

const prisma = new PrismaClient();

const NOW = new Date();
const DAY = 24 * 60 * 60 * 1000;

function daysAgo(n: number, hour = 20, minute = 0) {
  const d = new Date(NOW.getTime() - n * DAY);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261227);

function pick<T>(arr: readonly T[], i: number): T {
  return arr[i % arr.length] as T;
}

function shanghaiDateKey(d: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** 让七个分类的计数与产品文案一致（多标签，一个概念可属 2–3 类）。 */
function normalizeDomains(concepts: ConceptSeed[]) {
  const all = concepts;
  const domainOrder = Object.keys(TARGET_DOMAIN_COUNTS) as Domain[];
  for (const domain of domainOrder) {
    const target = TARGET_DOMAIN_COUNTS[domain];
    let count = all.filter((c) => c.domains.includes(domain)).length;
    let guard = 0;
    while (count < target && guard++ < 500) {
      const candidate = all.find(
        (c) =>
          !c.domains.includes(domain) &&
          c.domains.length < 3 &&
          (c.domain === "社会学" || c.domain === "逻辑与论证" || c.domain === "经济学" || c.domain === "心理学" || c.domain === "语言学" || c.domain === "英语表达"),
      );
      if (!candidate) break;
      candidate.domains.push(domain);
      count++;
    }
    guard = 0;
    while (count > target && guard++ < 500) {
      const candidate = [...all]
        .reverse()
        .find((c) => c.domain !== domain && c.domains.includes(domain) && c.domains.length > 1);
      if (!candidate) break;
      candidate.domains = candidate.domains.filter((d) => d !== domain);
      count--;
    }
  }
  return all;
}

const SURNAMES = "陈林周苏程何顾许江柯沈李王张刘黄赵吴徐孙马朱胡郭何高罗郑梁谢宋唐韩冯邓曹彭曾萧田董潘蔡蒋余杜叶程魏苏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤".split("");
const GIVEN = "知远慕之苏晚一鸣以宁清许未照柯言屿衡之介然闻溪照野临川见山怀瑾握瑜望舒既明南星北辰清和景行思齐子衿青梧知微观澜持盈若谷".split("");
const GIVEN2 = ["", "", "", "之", "然", "言", "舟", "川", "年", "生"];

function makeNames(n: number) {
  const names = new Set<string>(["演示账号01"]);
  let i = 0;
  while (names.size < n && i < n * 20) {
    const s = pick(SURNAMES, i * 7 + 3);
    const g = pick(GIVEN, i * 11 + 5) + (i % 3 === 0 ? pick(GIVEN2, i) : "");
    names.add(`${s}${g}`);
    i++;
  }
  return [...names];
}

function demoTranscript() {
  return [
    "程序正义呢，它其实……不是去看结果到底公不公平，就是看这个过程……能不能被大家接受。",
    "就是比如说分蛋糕，就是切的人最后拿，这个制度就让自私的人不得不公平。",
    "然后我觉得它跟结果公平最大的区别，就是它不管结果，只管规则是不是公开的。",
    "嗯，但是程序正义也有一个问题，就是它可能很慢，成本很高，就是有时候明明结果很明显，还要走一遍流程。",
    "所以我的结论是，程序正义不是万能的，但是在大家没法就结果达成一致的时候，它是唯一还能让人服气的办法。",
  ].join("");
}

function demoFeedback() {
  return {
    version: "seed-v1",
    tags: ["结构清晰", "论证偏薄"],
    highlights: ["定义说得清楚，能用自己的话复述", "分蛋糕的例子准确，和概念贴合"],
    issues: [
      {
        severity: "high",
        title: "停顿集中在 1:20–2:05",
        evidence: "连续 14 秒空白，发生在「与实质正义的分野」这一段。",
        advice: "先说结论，再补区分。",
      },
      {
        severity: "medium",
        title: "「就是」出现 17 次",
        evidence: "平均每 13 秒一次，多为填充词而非实义。",
        advice: "换成「也就是说」或直接停顿。",
      },
      {
        severity: "medium",
        title: "语速 236 字/分，偏快",
        evidence: "例子部分几乎无停顿，听感仓促。",
        advice: "例子前停 1 秒。",
      },
    ],
    rewrite: [
      {
        original: "程序正义呢，它其实……不是去看结果到底公不公平，就是看这个过程……能不能被大家接受。",
        improved:
          "程序正义关心的不是结果是否公平，而是这个结果是怎么产生的：规则是否公开，双方有没有机会说话，裁判有没有回避私利。",
        note: "先给判断，再给限定。",
      },
      {
        original: "就是比如说分蛋糕，就是切的人最后拿，这个制度就让自私的人不得不公平。",
        improved:
          "举个最日常的例子：两个人分一块蛋糕，让切的人最后拿。没有人被要求无私，但结果不得不公平。代价是它更慢、更贵，它让分歧不必靠力气解决。",
        note: "例子前停 1 秒，例子后补代价。",
      },
    ],
    nextAction: "在举例子之前，主动停 1 秒，然后说「举个例子」。",
    nextActionWhy: "这一个动作能同时降低停顿频率与语速，是最省力的改进点。",
    structure: ["定义", "分野", "例子", "代价", "结论"],
  };
}

function demoMetrics() {
  return {
    pauseCount: 14,
    longestPauseSec: 14.2,
    pauseWindow: "1:20–2:05",
    pausePerMin: 4.2,
    fillerCount: 17,
    fillerPerMin: 5.1,
    topFiller: "就是",
    fillerBreakdown: { 就是: 17, 然后: 6, 其实: 4 },
    speechRate: 236,
    speechRateRange: [180, 220],
    structureScore: 84,
    structureMarkers: ["定义", "比如说", "但是", "所以"],
    vocabularyDiversity: 0.41,
    repetition: [{ phrase: "就是", count: 17 }],
    charCount: 306,
    sentenceCount: 11,
    avgSentenceLength: 27.8,
    conclusionFirst: false,
    hedgingCount: 7,
  };
}

const SCORE_JSON = {
  clarity: 86,
  structure: 88,
  diction: 74,
  fluency: 80,
  six: { structure: 88, argument: 79, diction: 74, fluency: 80, logic: 85, stability: 76 },
};

async function main() {
  console.log("清理旧数据…");
  await prisma.turn.deleteMany();
  await prisma.noteChunk.deleteMany();
  await prisma.review.deleteMany();
  await prisma.note.deleteMany();
  await prisma.session.deleteMany();
  await prisma.conceptProgress.deleteMany();
  await prisma.wordProgress.deleteMany();
  await prisma.dailyStat.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.aiCallLog.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.friend.deleteMany();
  await prisma.concept.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.scenario.deleteMany();
  await prisma.word.deleteMany();
  await prisma.user.deleteMany();

  const rawConcepts = [
    ...deepConceptsA,
    ...deepConceptsB,
    ...briefConceptsA,
    ...briefConceptsB,
    ...briefConceptsC,
    ...additionalConcepts,
  ];
  if (rawConcepts.length !== 360) {
    throw new Error(`概念数量应为 360，实际 ${rawConcepts.length}`);
  }
  const slugSet = new Set<string>();
  const titleSet = new Set<string>();
  for (const concept of rawConcepts) {
    if (slugSet.has(concept.slug)) throw new Error(`重复 slug：${concept.slug}`);
    if (titleSet.has(concept.title)) throw new Error(`重复标题：${concept.title}`);
    if (!concept.sources.length) throw new Error(`缺少来源：${concept.slug}`);
    slugSet.add(concept.slug);
    titleSet.add(concept.title);
  }
  if (rawConcepts.filter((concept) => concept.depth === "deep").length < 60) {
    throw new Error("深度精讲不足 60 篇");
  }
  let nextOrder = 129;
  for (const concept of rawConcepts) {
    if (!concept.order) concept.order = nextOrder++;
    if (!concept.domains.includes(concept.domain)) concept.domains.unshift(concept.domain);
  }
  const concepts = normalizeDomains(rawConcepts);

  console.log("写入 360 个概念…");
  await prisma.concept.createMany({
    data: concepts.map((c) => ({
      slug: c.slug,
      title: c.title,
      titleEn: c.titleEn,
      domain: c.domain,
      domainsJson: JSON.stringify(c.domains),
      difficulty: c.difficulty,
      depth: c.depth,
      oneLiner: c.oneLiner,
      contentJson: JSON.stringify(c.content),
      sourcesJson: JSON.stringify(c.sources),
      tagsJson: JSON.stringify(c.tags),
      reviewed: true,
      order: c.order,
    })),
  });
  const conceptRows = await prisma.concept.findMany();
  const conceptBySlug = new Map(conceptRows.map((c) => [c.slug, c]));

  console.log("写入话题 / 面试场景 / 单词…");
  await prisma.topic.createMany({
    data: topicSeeds.map((t) => ({
      code: t.code,
      title: t.title,
      category: t.category,
      difficulty: t.difficulty,
      background: t.background,
      requirement: t.requirement,
      anglesJson: JSON.stringify(t.angles),
      followUpsJson: JSON.stringify(t.followUps),
      safetyLevel: t.safetyLevel,
    })),
  });
  await prisma.scenario.createMany({
    data: scenarioSeeds.map((s) => ({
      slug: s.slug,
      title: s.title,
      role: s.role,
      persona: s.persona,
      orgStyle: s.orgStyle,
      jd: s.jd,
      mode: s.mode,
      language: s.language,
      rubricJson: JSON.stringify(s.rubric),
      questionBankJson: JSON.stringify(s.questionBank),
      pressureMovesJson: JSON.stringify(s.pressureMoves),
      closing: s.closing,
    })),
  });
  const cet4Core = new Set([
    "derive",
    "verify",
    "attribute",
    "constitute",
    "diminish",
    "expand",
    "decline",
    "regulate",
    "integrate",
  ]);
  const cet4Lemmas = new Set(wordSeeds.filter((w) => ["A1", "A2", "B1"].includes(w.level)).map((w) => w.lemma));
  for (const lemma of cet4Core) cet4Lemmas.add(lemma);
  const normalizedWords = [...wordSeeds, ...cet6ExtraWords].map((w) => {
    const isCet4 = cet4Lemmas.has(w.lemma);
    return {
      ...w,
      level: isCet4 ? "CET4" : "CET6",
      book: isCet4 ? "CET4 · 四级核心" : "CET6 · 六级进阶",
    };
  });
  if (normalizedWords.length !== 120 || normalizedWords.filter((w) => w.level === "CET4").length !== 60) {
    throw new Error(`词书应为 120 词（CET4 60 / CET6 60），实际 ${normalizedWords.length}`);
  }
  await prisma.word.createMany({
    data: normalizedWords.map((w) => ({
      lemma: w.lemma,
      ipa: w.ipa,
      pos: w.pos,
      level: w.level,
      book: w.book,
      meaningZh: w.meaningZh,
      meaningEn: w.meaningEn,
      exampleEn: w.exampleEn,
      exampleZh: w.exampleZh,
      collocationsJson: JSON.stringify(w.collocations),
      derivativesJson: JSON.stringify(w.derivatives),
      chinglishTip: w.chinglishTip,
      mnemonic: w.mnemonic,
      frequency: w.frequency,
    })),
  });

  console.log("写入用户与排行…");
  const passwordHash = await bcrypt.hash("Lunheng2026!", 8);
  const demo = await prisma.user.create({
    data: {
      id: "u_demo",
      email: "demo@lunheng.app",
      name: "演示账号01",
      passwordHash,
      avatarSeed: "",
      school: "中山大学",
      major: "传播学",
      grade: "大三",
      city: "广州",
      gender: "男",
      bio: "想把话说清楚的人。目前在练「先给判断，再给理由」。",
      goalsJson: JSON.stringify(["表达", "面试", "英语"]),
      settingsJson: JSON.stringify({ reminder: "21:00", autoReview: true, publicLeaderboard: true }),
      level: 7,
      dailyMinutes: 15,
      streak: 12,
      longestStreak: 21,
      xp: 4680,
      weeklyScore: 812,
      englishLevel: "CET6",
      englishTarget: "CET6",
      wordGroupSize: 20,
      conceptDifficulty: "严肃",
      isDemo: true,
      createdAt: daysAgo(86),
    },
  });

  const includeDemoPopulation = process.env.SEED_DEMO === "1";
  if (includeDemoPopulation) {
  const totalUsers = 440;
  const names = makeNames(totalUsers + 20);
  const demoName = "演示账号01";
  const TOP8 = [
    { name: "林知远", score: 1284, streak: 41 },
    { name: "周慕之", score: 1196, streak: 33 },
    { name: "苏晚", score: 1142, streak: 28 },
    { name: "程一鸣", score: 1038, streak: 25 },
    { name: "何以宁", score: 986, streak: 22 },
    { name: "顾清", score: 942, streak: 19 },
    { name: "许未", score: 908, streak: 17 },
    { name: "江照", score: 874, streak: 15 },
  ];
  const reserved = new Set([demoName, ...TOP8.map((t) => t.name), "柯言"]);
  const otherNames = names.filter((n) => !reserved.has(n)).slice(0, totalUsers - 1);

  const usersData: Prisma.UserCreateManyInput[] = [];
  for (let i = 0; i < otherNames.length; i++) {
    const rank = i + 1;
    let weeklyScore: number;
    if (rank <= 8) {
      weeklyScore = TOP8[rank - 1]?.score ?? 860;
    } else if (rank < 127) {
      weeklyScore = Math.round(862 - ((862 - 831) * (rank - 9)) / 118 + (rand() - 0.5) * 4);
    } else if (rank === 127) {
      weeklyScore = 829;
    } else {
      weeklyScore = Math.min(809, Math.round(806 - (rank - 128) * 1.9 + (rand() - 0.5) * 10));
    }
    const streak =
      rank <= 8
        ? TOP8[rank - 1]?.streak ?? 10
        : rank === 127
          ? 11
          : Math.max(0, Math.round(12 + (rand() - 0.35) * 16));
    usersData.push({
      id: `u_${rank.toString().padStart(3, "0")}`,
      email: `learner${rank}@lunheng.app`,
      name: rank <= 8 ? (TOP8[rank - 1]?.name ?? otherNames[i] ?? `学习者${rank}`) : rank === 127 ? "柯言" : (otherNames[i] ?? `学习者${rank}`),
      passwordHash,
      avatarSeed: "",
      school: rank % 7 === 0 ? "中山大学" : null,
      goalsJson: JSON.stringify(["表达"]),
      level: Math.max(1, Math.min(9, Math.round(weeklyScore / 150))),
      streak,
      longestStreak: Math.max(streak, Math.round(streak * 1.6)),
      xp: weeklyScore * 5,
      weeklyScore,
      englishLevel: "CET4",
      englishTarget: "CET4",
      wordGroupSize: 20,
      conceptDifficulty: "严肃",
      publicLeaderboard: true,
      isDemo: true,
    });
  }
  await prisma.user.createMany({ data: usersData });

  await prisma.friend.createMany({
    data: ["u_001", "u_002", "u_003", "u_005", "u_007", "u_010", "u_014", "u_021"].map((friendId) => ({
      userId: demo.id,
      friendId,
    })),
  });
  }

  console.log("写入 Demo 学习进度…");
  const dueConcepts = new Set(["cunzai", "queren-pianwu", "gongdi-beiju"]);
  const progressData: Prisma.ConceptProgressCreateManyInput[] = concepts.map((c, i) => {
    const key = c.slug;
    const isProgram = key === "procedural-justice";
    const due = i % 9 === 0 || dueConcepts.has(key);
    return {
      userId: demo.id,
      conceptId: conceptBySlug.get(key)?.id ?? conceptRows[i]?.id ?? "",
      mastery: isProgram ? 86 : 38 + ((i * 13) % 55),
      practiceCount: i < 36 ? 1 + ((i * 3) % 5) : 0,
      lastPracticedAt: i < 36 ? daysAgo(1 + (i % 12), 20, 10) : null,
      nextReviewAt: isProgram
        ? new Date(NOW.getTime() + 3 * DAY)
        : due
          ? daysAgo(1)
          : new Date(NOW.getTime() + ((i % 9) + 1) * DAY),
    };
  });
  await prisma.conceptProgress.createMany({ data: progressData });

  const words = await prisma.word.findMany({ orderBy: { id: "asc" } });
  const cet6Words = words.filter((w) => w.level === "CET6");
  const curatedCet6 = [
    "ubiquitous",
    "paradigm",
    "coherent",
    "mitigate",
    "empirical",
    "arbitrary",
    "consensus",
    "inherent",
    "constitute",
    "derive",
    "diminish",
    "attribute",
    "verify",
    "integrate",
  ];
  const orderedCet6 = [...cet6Words].sort((a, b) => {
    const ai = curatedCet6.indexOf(a.lemma);
    const bi = curatedCet6.indexOf(b.lemma);
    if (ai === -1 && bi === -1) return b.frequency - a.frequency;
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
  const vocabGroup = orderedCet6.slice(0, 20);
  const lapsesByLemma: Record<string, number> = { arbitrary: 4, mitigate: 3, empirical: 2 };
  const masteredLemmas = new Set(["consensus", "inherent"]);
  await prisma.wordProgress.createMany({
    data: vocabGroup.map((w, i) => ({
      userId: demo.id,
      wordId: w.id,
      status: masteredLemmas.has(w.lemma) ? "mastered" : i < 2 || (i >= 8 && i < 14) ? "new" : "review",
      ease: 2.5 - (lapsesByLemma[w.lemma] ?? 0) * 0.08,
      interval: i < 8 ? 0 : 1 + (i % 3),
      dueAt: i < 12 ? daysAgo(1) : new Date(NOW.getTime() + ((i % 5) + 1) * DAY),
      reps: 2,
      lapses: lapsesByLemma[w.lemma] ?? 0,
    })),
  });

  console.log("写入 Demo 训练记录与复盘…");
  const program = conceptBySlug.get("procedural-justice");
  const sunk = conceptBySlug.get("sunk-cost");
  const confirm = conceptBySlug.get("confirmation-bias");
  const commons = conceptBySlug.get("tragedy-of-the-commons");

  const s1 = await prisma.session.create({
    data: {
      id: "s_demo_report",
      userId: demo.id,
      mode: "training",
      status: "completed",
      title: "程序正义",
      conceptId: program?.id,
      startedAt: daysAgo(0, 14, 32),
      endedAt: new Date(daysAgo(0, 14, 36).getTime() + 18000),
      durationSec: 258,
      studySec: 900,
      transcript: demoTranscript(),
      metricsJson: JSON.stringify(demoMetrics()),
      scoresJson: JSON.stringify(SCORE_JSON),
      feedbackJson: JSON.stringify(demoFeedback()),
      overall: 82,
      grade: "B+",
      summary: "你能把定义说清楚，也用对了例子；但没有交代这套程序的代价，收尾偏仓促。",
      traceJson: JSON.stringify([
        { type: "brief", minutes: 15, at: daysAgo(0, 14, 20).toISOString() },
        { type: "record", seconds: 258, at: daysAgo(0, 14, 32).toISOString() },
        { type: "evaluate", at: daysAgo(0, 14, 35).toISOString() },
      ]),
    },
  });

  await prisma.session.createMany({
    data: [
      {
        id: "s_demo_program_prev",
        userId: demo.id,
        mode: "training",
        status: "completed",
        title: "程序正义",
        conceptId: program?.id,
        startedAt: daysAgo(2, 20, 10),
        endedAt: new Date(daysAgo(2, 20, 14).getTime() + 12000),
        durationSec: 242,
        studySec: 900,
        transcript: "程序正义就是程序要公平，结果公不公平是另一回事。比如说分蛋糕，切的人最后拿。",
        metricsJson: JSON.stringify({
          pauseCount: 19,
          pausePerMin: 4.7,
          fillerCount: 21,
          topFiller: "就是",
          speechRate: 228,
          structureScore: 72,
        }),
        scoresJson: JSON.stringify({
          clarity: 78,
          structure: 74,
          diction: 72,
          fluency: 74,
          six: { structure: 74, argument: 70, diction: 72, fluency: 74, logic: 76, stability: 68 },
        }),
        feedbackJson: JSON.stringify({ nextAction: "例子之后补一句：这套程序的代价是什么。" }),
        overall: 76,
        grade: "B",
        summary: "知道定义，但把它说成了一句口号；例子之后没有回到概念。",
      },
      {
        id: "s_demo_sunk1",
        userId: demo.id,
        mode: "training",
        status: "completed",
        title: "沉没成本",
        conceptId: sunk?.id,
        startedAt: daysAgo(1, 21, 6),
        endedAt: new Date(daysAgo(1, 21, 9).getTime() + 38000),
        durationSec: 218,
        studySec: 720,
        transcript: "沉没成本就是已经花掉、收不回来的钱。比如电影看到一半发现很难看，但票已经买了，很多人还是会看完。",
        metricsJson: JSON.stringify({
          pauseCount: 9,
          pausePerMin: 2.5,
          fillerCount: 6,
          topFiller: "然后",
          speechRate: 204,
          structureScore: 76,
        }),
        scoresJson: JSON.stringify({
          clarity: 78,
          structure: 76,
          diction: 72,
          fluency: 79,
          six: { structure: 76, argument: 70, diction: 72, fluency: 79, logic: 74, stability: 80 },
        }),
        feedbackJson: JSON.stringify({ nextAction: "把「比如」换成「举个真实发生过的例子」。" }),
        overall: 76,
        grade: "B",
        summary: "例子贴近生活，但停在「钱」的层面，没有把它推到处事决策。",
      },
      {
        id: "s_demo_sunk2",
        userId: demo.id,
        mode: "training",
        status: "completed",
        title: "沉没成本",
        conceptId: sunk?.id,
        startedAt: daysAgo(1, 21, 10),
        endedAt: new Date(daysAgo(1, 21, 12).getTime() + 20000),
        durationSec: 200,
        studySec: 0,
        transcript: "沉没成本的关键不是钱，是「不甘心」。理性决策只看未来，但人会为过去辩护。",
        metricsJson: JSON.stringify({
          pauseCount: 4,
          pausePerMin: 1.2,
          fillerCount: 2,
          topFiller: "就是",
          speechRate: 192,
          structureScore: 91,
        }),
        scoresJson: JSON.stringify({
          clarity: 90,
          structure: 91,
          diction: 84,
          fluency: 88,
          six: { structure: 91, argument: 86, diction: 84, fluency: 88, logic: 90, stability: 85 },
        }),
        feedbackJson: JSON.stringify({ nextAction: "补一个反例：什么时候「坚持」反而是对的。" }),
        overall: 91,
        grade: "A-",
        summary: "把「不甘心」单独拎出来，比第一次清楚得多。",
      },
      {
        id: "s_demo_confirm",
        userId: demo.id,
        mode: "training",
        status: "completed",
        title: "确认偏误",
        conceptId: confirm?.id,
        startedAt: daysAgo(3, 20, 42),
        endedAt: new Date(daysAgo(3, 20, 46).getTime() + 10000),
        durationSec: 240,
        studySec: 840,
        transcript: "确认偏误就是人只找支持自己的证据。",
        metricsJson: JSON.stringify({
          pauseCount: 11,
          pausePerMin: 3.1,
          fillerCount: 9,
          topFiller: "就是",
          speechRate: 222,
          structureScore: 72,
        }),
        scoresJson: JSON.stringify({
          clarity: 74,
          structure: 72,
          diction: 70,
          fluency: 75,
          six: { structure: 72, argument: 68, diction: 70, fluency: 75, logic: 73, stability: 71 },
        }),
        feedbackJson: JSON.stringify({ nextAction: "给一个你自己犯过的确认偏误。" }),
        overall: 74,
        grade: "B-",
        summary: "定义准确，但缺一个让人记住的例子。",
      },
      {
        id: "s_demo_commons",
        userId: demo.id,
        mode: "training",
        status: "completed",
        title: "公地悲剧",
        conceptId: commons?.id,
        startedAt: daysAgo(5, 19, 30),
        endedAt: new Date(daysAgo(5, 19, 34).getTime() + 40000),
        durationSec: 250,
        studySec: 900,
        transcript: "公地悲剧是每个人理性，集体却不理性。",
        metricsJson: JSON.stringify({
          pauseCount: 8,
          pausePerMin: 2.2,
          fillerCount: 5,
          topFiller: "其实",
          speechRate: 198,
          structureScore: 82,
        }),
        scoresJson: JSON.stringify({
          clarity: 82,
          structure: 82,
          diction: 78,
          fluency: 82,
          six: { structure: 82, argument: 80, diction: 78, fluency: 82, logic: 84, stability: 80 },
        }),
        feedbackJson: JSON.stringify({ nextAction: "补充一个「公地不一定悲剧」的例子。" }),
        overall: 82,
        grade: "B+",
        summary: "核心机制讲清楚了，例子可以更具体。",
      },
      {
        id: "s_demo_english",
        userId: demo.id,
        mode: "english",
        status: "completed",
        title: "I'd rather not talk about it.",
        startedAt: daysAgo(1, 20, 15),
        endedAt: new Date(daysAgo(1, 20, 16).getTime() + 2000),
        durationSec: 6,
        studySec: 0,
        transcript: "I'd rather not talk about it, if you don't mind.",
        metricsJson: JSON.stringify({ pronunciation: 82, stress: 74, fluency: 88 }),
        scoresJson: JSON.stringify({ pronunciation: 82, stress: 74, fluency: 88 }),
        feedbackJson: JSON.stringify({ nextAction: "注意 /ð/ 的舌尖位置，别读成 /z/。" }),
        overall: 82,
        grade: "B+",
        summary: "整体清楚，/ð/ 与连读还可以再顺一点。",
      },
    ],
  });

  await prisma.session.createMany({
    data: Array.from({ length: 5 }).map((_, i) => ({
      id: `s_demo_prev_${i + 1}`,
      userId: demo.id,
      mode: "training",
      status: "completed",
      title: ["沉没成本", "确认偏误", "公地悲剧", "程序正义", "沉没成本"][i] ?? "概念练习",
      conceptId: [sunk?.id, confirm?.id, commons?.id, program?.id, sunk?.id][i] ?? sunk?.id,
      startedAt: daysAgo(8 + i, 20, 5),
      endedAt: new Date(daysAgo(8 + i, 20, 5).getTime() + 560000),
      durationSec: 560,
      studySec: 376,
      transcript: "上一周的概念复述练习。",
      metricsJson: JSON.stringify({ pausePerMin: 2.4, fillerPerMin: 6.0, speechRate: 210, structureScore: 78 }),
      scoresJson: JSON.stringify({ clarity: 80, structure: 78, diction: 77, fluency: 81 }),
      feedbackJson: JSON.stringify({ nextAction: "例子前停 1 秒。" }),
      overall: 79 + (i % 4),
      grade: "B",
      summary: "上一周的练习记录，用于本周对比。",
    })),
  });

  await prisma.$executeRaw`UPDATE "Session" SET "createdAt" = "startedAt", "updatedAt" = "startedAt" WHERE "userId" = ${demo.id}`;

  await prisma.dailyStat.createMany({
    data: Array.from({ length: 21 }).map((_, i) => {
      const offset = 20 - i;
      const missed = [12, 15, 16, 18, 20].includes(offset);
      return {
        userId: demo.id,
        date: shanghaiDateKey(daysAgo(offset)),
        minutes: missed ? 0 : 12 + ((i * 7) % 18),
        sessions: missed ? 0 : 1 + (i % 2),
        xp: missed ? 0 : 60 + ((i * 13) % 120),
        completed: !missed,
      };
    }),
  });

  console.log("写入笔记 / 分块 / 复习…");
  const noteSpecs = [
    {
      title: "程序正义：不是结果，是过程",
      slug: "procedural-justice",
      summary: "程序正义关心结果如何产生；三个条件是规则公开、双方可陈述、裁判中立。",
      content:
        "程序正义不是「结果公平」的同义词。它问的是：这个结果是怎么来的？\n\n三个可操作条件：规则事先公开；当事人有机会陈述；裁判者回避自己的利益。缺一条，程序就退化成仪式。\n\n分蛋糕的例子：让切的人最后拿。没有人被要求无私，但结果不得不公平。代价是它更慢、更贵。\n\n边界：当结果明显不公、程序又被强者把持时，单靠程序并不能自动带来正义。",
      mastery: 4,
      conceptId: program?.id,
      nextReviewAt: new Date(NOW.getTime() + 2 * DAY),
    },
    {
      title: "沉没成本：别为过去辩护",
      slug: "sunk-cost",
      summary: "已经付出且收不回的成本，不应影响下一步决策；人偏偏最舍不得。",
      content:
        "沉没成本是已经发生、无法收回的支出。理性决策只看未来的增量收益与成本。\n\n电影难看仍看完、项目失败仍加码，都是因为「不甘心」在替过去辩护。\n\n反例：坚持有时是对的——当停止会损失更大的期权价值，或当学习曲线还没走完。区分点是「未来是否还有增量收益」，不是「已经投入多少」。",
      mastery: 3,
      conceptId: sunk?.id,
      nextReviewAt: daysAgo(1),
    },
    {
      title: "确认偏误：我们只找支持的证据",
      slug: "confirmation-bias",
      summary: "人主动搜寻支持自己结论的证据，并低估反面信息。",
      content:
        "确认偏误是一种动机性推理：先有立场，再找证据。\n\n它最危险的地方不是「有偏见」，而是当事人真诚地相信自己客观。\n\n对策不是「更努力地想」，而是主动设计反证：谁不同意我？他最强的理由是什么？什么数据会推翻我？",
      mastery: 3,
      conceptId: confirm?.id,
      nextReviewAt: daysAgo(1),
    },
    {
      title: "公地悲剧：个体理性不等于集体理性",
      slug: "tragedy-of-the-commons",
      summary: "人人理性使用公共资源，合起来却把它耗尽。",
      content:
        "公地悲剧的核心是外部性：个人获得收益，成本由所有人分摊。\n\n牧场、渔场、公共走廊、公司里的共享文档，都是公地。\n\n解法不只有私有化：明确边界、共同监督、按使用收费、建立小规模共识，都能改变激励。奥斯特罗姆的研究说明，社区可以自发治理，前提是边界清楚、规则被参与制定。",
      mastery: 3,
      conceptId: commons?.id,
      nextReviewAt: daysAgo(1),
    },
  ];

  for (const spec of noteSpecs) {
    const note = await prisma.note.create({
      data: {
        userId: demo.id,
        conceptId: spec.conceptId,
        sessionId: spec.slug === "procedural-justice" ? s1.id : null,
        title: spec.title,
        summary: spec.summary,
        contentMd: spec.content,
        tagsJson: JSON.stringify(["表达", "概念"]),
        mastery: spec.mastery,
        sourceMode: "training",
        nextReviewAt: spec.nextReviewAt,
      },
    });
    const chunks = spec.content.split("\n\n").filter(Boolean);
    await prisma.noteChunk.createMany({
      data: chunks.map((chunk, i) => ({
        noteId: note.id,
        heading: spec.title,
        content: chunk,
        embeddingJson: JSON.stringify(mockEmbedding(chunk)),
        dim: 256,
        tokenCount: chunk.length,
        order: i,
      })),
    });
  }

  const reviewNotes = await prisma.note.findMany({ where: { userId: demo.id }, take: 3 });
  await prisma.review.createMany({
    data: [
      ...reviewNotes.map((n) => ({
        userId: demo.id,
        noteId: n.id,
        dueAt: daysAgo(1),
        interval: 1,
        ease: 2.5,
        reps: 1,
      })),
      ...vocabGroup.slice(0, 9).map((w) => ({
        userId: demo.id,
        wordId: w.id,
        dueAt: daysAgo(1),
        interval: 1,
        ease: 2.5,
        reps: 1,
      })),
    ],
  });

  await prisma.badge.createMany({
    data: [
      { userId: demo.id, type: "first_session", earnedAt: daysAgo(86) },
      { userId: demo.id, type: "streak_7", earnedAt: daysAgo(40) },
      { userId: demo.id, type: "streak_12", earnedAt: daysAgo(0) },
      { userId: demo.id, type: "concept_100", earnedAt: daysAgo(12) },
      { userId: demo.id, type: "interviewer", earnedAt: daysAgo(8) },
      { userId: demo.id, type: "vocab_50", earnedAt: daysAgo(5) },
      { userId: demo.id, type: "night_owl", earnedAt: daysAgo(3) },
    ],
  });

  await prisma.feedback.create({
    data: {
      userId: demo.id,
      sessionId: s1.id,
      type: "demo_seed",
      content: "种子数据：用于演示报告页。",
    },
  });

  const counts = {
    concepts: await prisma.concept.count(),
    deep: await prisma.concept.count({ where: { depth: "deep" } }),
    topics: await prisma.topic.count(),
    scenarios: await prisma.scenario.count(),
    words: await prisma.word.count(),
    users: await prisma.user.count(),
    notes: await prisma.note.count(),
    chunks: await prisma.noteChunk.count(),
    sessions: await prisma.session.count(),
  };
  console.log("种子完成：", counts);
  const domainCounts: Record<string, number> = {};
  for (const c of concepts) for (const d of c.domains) domainCounts[d] = (domainCounts[d] ?? 0) + 1;
  console.log("分类计数：", domainCounts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
