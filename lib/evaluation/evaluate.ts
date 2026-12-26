import { findClaim } from "@/lib/voice/editor";
import type {
  Evaluation,
  EvaluationIssue,
  EvaluationMetrics,
  EvaluationScores,
  PauseInput,
  RewritePair,
} from "./types";

/** 确定性中文口语指标。不依赖任何模型，可单测、可复现。 */

const FILLERS = ["就是", "然后", "其实", "这个", "那个", "嗯", "呃", "对吧", "你知道", "怎么说呢", "反正"];
const MARKERS = ["首先", "其次", "第一", "第二", "定义", "比如说", "举个例子", "例如", "但是", "然而", "所以", "因此", "最后", "结论", "本质上", "换句话说"];
const HEDGES = ["可能", "也许", "大概", "应该", "我觉得", "我感觉", "或许", "差不多"];

export const PAUSE_THRESHOLD_SEC = 1.2;

function cjkAndWords(text: string) {
  const cjk = text.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  const latin = text.match(/[a-zA-Z][a-zA-Z'-]*/g)?.length ?? 0;
  return cjk + Math.round(latin * 1.6);
}

function splitSentences(text: string) {
  return text
    .replace(/\s+/g, "")
    .split(/(?<=[。！？!?；;])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function countFillers(text: string) {
  const breakdown: Record<string, number> = {};
  for (const f of FILLERS) {
    const matches = text.match(new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"));
    if (matches?.length) breakdown[f] = matches.length;
  }
  return breakdown;
}

export function detectPausesFromText(text: string) {
  const sentences = splitSentences(text);
  if (sentences.length <= 1) return [];
  const pauses: PauseInput[] = [];
  let chars = 0;
  for (const sentence of sentences.slice(0, -1)) {
    chars += sentence.length;
    const at = chars / 3.3;
    pauses.push({ start: at, end: at + 1.4, duration: 1.4 });
  }
  return pauses;
}

function findRepetition(text: string) {
  const clean = text.replace(/[^\u4e00-\u9fff]/g, "");
  const counts = new Map<string, number>();
  for (let n = 2; n <= 5; n++) {
    for (let i = 0; i + n <= clean.length; i++) {
      const gram = clean.slice(i, i + n);
      if (/^(就是就是|然后然后)$/.test(gram)) continue;
      counts.set(gram, (counts.get(gram) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([phrase, count]) => count >= 3 && !/^[的了是在我你他她它们]/.test(phrase))
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 3)
    .map(([phrase, count]) => ({ phrase, count }));
}

export function analyzeTranscript(transcript: string, durationSec: number, pauses: PauseInput[], claimIndex = findClaim(transcript)): EvaluationMetrics {
  const text = transcript.trim();
  const charCount = cjkAndWords(text);
  const sentences = splitSentences(text);
  const safeDuration = Math.max(20, durationSec || Math.round(charCount / 3.3));
  const minutes = safeDuration / 60;
  const speechRate = Math.round(charCount / Math.max(0.25, minutes));

  const pauseList = pauses.length ? pauses.filter((p) => p.duration >= PAUSE_THRESHOLD_SEC) : detectPausesFromText(text);
  const estimated = pauses.length === 0;
  const pauseCount = pauseList.length;
  const longest = pauseList.reduce((m, p) => Math.max(m, p.duration), 0);
  const longestPause = pauseList.reduce<PauseInput | null>((best, p) => (!best || p.duration > best.duration ? p : best), null);

  const breakdown = countFillers(text);
  const fillerCount = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const topFiller = Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
  const repetition = findRepetition(text);
  const uniqueChars = new Set(text.replace(/[^\u4e00-\u9fff]/g, "")).size;
  const totalCjk = Math.max(1, text.match(/[\u4e00-\u9fff]/g)?.length ?? 1);
  const structureMarkers = MARKERS.filter((m) => text.includes(m));
  const conclusionFirst = claimIndex === 0;
  const hedgingCount = HEDGES.reduce((n, h) => n + (text.match(new RegExp(h, "g"))?.length ?? 0), 0);

  return {
    charCount,
    sentenceCount: sentences.length,
    durationSec: safeDuration,
    speechRate,
    speechRateRange: [180, 220],
    pauseCount,
    pausePerMin: Math.round((pauseCount / Math.max(0.5, safeDuration / 60)) * 10) / 10,
    longestPauseSec: Math.round(longest * 10) / 10,
    pauseWindow: longestPause ? `${fmtTime(longestPause.start)}–${fmtTime(longestPause.end)}` : "—",
    pauseEstimated: estimated,
    fillerCount,
    fillerPerMin: Math.round((fillerCount / Math.max(0.5, safeDuration / 60)) * 10) / 10,
    topFiller,
    fillerBreakdown: breakdown,
    repetition,
    vocabularyDiversity: Math.round((uniqueChars / totalCjk) * 100) / 100,
    structureMarkers,
    structureScore: Math.min(100, 42 + structureMarkers.length * 7 + (conclusionFirst ? 8 : 0)),
    conclusionFirst,
    hasClaim: claimIndex >= 0,
    hedgingCount,
    avgSentenceLength: Math.round((charCount / Math.max(1, sentences.length)) * 10) / 10,
  };
}

export function scoreFromMetrics(m: EvaluationMetrics): EvaluationScores {
  const ratePenalty = Math.max(0, Math.abs(m.speechRate - 200) - 20) / 4;
  const clarity = Math.round(Math.max(45, 96 - m.fillerPerMin * 2.6 - m.repetition.length * 4 - (m.vocabularyDiversity < 0.35 ? 5 : 0)));
  const structure = Math.round(Math.max(40, Math.min(98, m.structureScore)));
  const diction = Math.round(Math.max(42, Math.min(96, 70 + m.vocabularyDiversity * 30 - m.fillerPerMin * 1.5)));
  const fluency = Math.round(Math.max(42, Math.min(97, 96 - m.pausePerMin * 2.4 - ratePenalty - (m.hedgingCount > 8 ? 4 : 0))));
  const argument = Math.round(structure * 0.55 + clarity * 0.2 + (m.conclusionFirst ? 78 : 62) * 0.25);
  const logic = Math.round(structure * 0.45 + clarity * 0.25 + Math.min(100, 55 + m.structureMarkers.length * 6) * 0.3);
  const stability = Math.round(Math.max(45, Math.min(96, 88 - Math.abs(m.pauseCount - 6) * 2 - Math.max(0, m.longestPauseSec - 8) * 2)));
  return {
    clarity,
    structure,
    diction,
    fluency,
    six: { structure, argument, diction, fluency, logic, stability },
  };
}

function gradeOf(score: number) {
  if (score >= 92) return "A";
  if (score >= 87) return "A-";
  if (score >= 82) return "B+";
  if (score >= 77) return "B";
  if (score >= 72) return "B-";
  if (score >= 67) return "C+";
  if (score >= 60) return "C";
  return "D";
}

function cleanFiller(sentence: string) {
  let s = sentence;
  for (const f of ["怎么说呢", "就是", "然后", "其实", "这个", "那个", "嗯", "呃", "对吧"]) {
    s = s.replace(new RegExp(f, "g"), "");
  }
  s = s.replace(/，{2,}/g, "，").replace(/。{2,}/g, "。").replace(/^[，。]/, "");
  if (s && !/[。！？]$/.test(s)) s += "。";
  return s;
}

function buildIssues(m: EvaluationMetrics): EvaluationIssue[] {
  const issues: EvaluationIssue[] = [];
  if (m.pauseCount > 0 && (m.pausePerMin > 3 || m.longestPauseSec >= 6)) {
    issues.push({
      severity: "high",
      title: `停顿集中在 ${m.pauseWindow}`,
      evidence: `共 ${m.pauseCount} 次超过 1.2 秒的停顿，最长 ${m.longestPauseSec} 秒${m.pauseEstimated ? "（按标点估算）" : ""}。`,
      advice: "先说结论，再补理由；卡住时用「换句话说」接上，不要用沉默填。",
    });
  }
  if (m.topFiller && m.fillerCount >= 4) {
    issues.push({
      severity: m.fillerCount >= 10 ? "high" : "medium",
      title: `「${m.topFiller}」出现 ${m.fillerBreakdown[m.topFiller] ?? 0} 次`,
      evidence: `平均每 ${Math.max(4, Math.round(m.durationSec / Math.max(1, m.fillerCount)))} 秒一次，多为填充词而非实义。`,
      advice: `把「${m.topFiller}」换成「也就是说」，或者直接停半秒。`,
    });
  }
  if (m.speechRate > 230) {
    issues.push({
      severity: "medium",
      title: `语速 ${m.speechRate} 字/分，偏快`,
      evidence: `推荐区间 ${m.speechRateRange[0]}–${m.speechRateRange[1]} 字/分，例子部分几乎无停顿。`,
      advice: "例子前停 1 秒，把关键名词说慢一点。",
    });
  } else if (m.speechRate < 150) {
    issues.push({
      severity: "medium",
      title: `语速 ${m.speechRate} 字/分，偏慢`,
      evidence: "停顿多落在句子中间，听感不够连贯。",
      advice: "按意群停顿，一句话一口气说完再停。",
    });
  }
  if (m.repetition[0]) {
    issues.push({
      severity: "medium",
      title: `「${m.repetition[0].phrase}」重复 ${m.repetition[0].count} 次`,
      evidence: "同一表达在短距离内反复出现，会稀释重点。",
      advice: "第二次出现时换一个同义说法，或直接省略。",
    });
  }
  if (!m.conclusionFirst) {
    issues.push({
      severity: "low",
      title: "结论出现得偏晚",
      evidence: "第一句没有明确判断，听众需要等到中段才知道你的立场。",
      advice: "开头加一句「我的判断是……」，再展开理由。",
    });
  }
  return issues.slice(0, 4);
}

function buildRewrite(transcript: string, issues: EvaluationIssue[]): RewritePair[] {
  const sentences = splitSentences(transcript).filter((s) => s.length >= 8);
  return sentences.slice(0, 3).map((s, i) => {
    const improved = cleanFiller(s);
    const note =
      issues[0]?.severity === "high" && i === 0
        ? "先给判断，再给限定。"
        : i === 1
          ? "例子前停 1 秒，例子后补一句代价。"
          : "保留原意，只删填充词。";
    return { original: s, improved, note };
  });
}

function pickNextAction(issues: EvaluationIssue[]) {
  const top = issues[0];
  if (!top) {
    return { action: "下次把同一段话说给一个没听过的人，观察他能否复述你的结论。", why: "表达是否清楚，最终由听众能否复述来决定。" };
  }
  if (top.title.includes("停顿")) {
    return { action: "在举例子之前，主动停 1 秒，然后说「举个例子」。", why: "这一个动作能同时降低停顿频率与语速，是最省力的改进点。" };
  }
  if (top.title.includes("语速")) {
    return { action: "把开头三句话写下来，每句不超过 20 字，再按这个节奏说一遍。", why: "短句会自然压低语速，也更容易被听懂。" };
  }
  if (top.title.includes("出现")) {
    return { action: "录音时在桌边放一张纸，每说一次口头禅就划一道；下一次只盯这一个指标。", why: "先看见，才能改；一次只改一个习惯。" };
  }
  return { action: top.advice, why: "先解决影响最大的一项，比同时改五处更有效。" };
}

export function evaluateTranscript(input: {
  transcript: string;
  durationSec: number;
  pauses: PauseInput[];
  topic?: string;
  definition?: string;
}): Evaluation {
  const claimIndex = findClaim(input.transcript, input.topic, input.definition);
  const metrics = analyzeTranscript(input.transcript, input.durationSec, input.pauses, claimIndex);
  const scores = scoreFromMetrics(metrics);
  const lengthPenalty = metrics.charCount < 40 ? 12 : metrics.charCount < 80 ? 5 : 0;
  const overall = Math.max(
    30,
    Math.round(scores.clarity * 0.3 + scores.structure * 0.3 + scores.diction * 0.2 + scores.fluency * 0.2 - lengthPenalty),
  );
  const grade = gradeOf(overall);
  const issues = buildIssues(metrics);
  if (claimIndex < 0) {
    const advice = input.topic ? `请围绕「${input.topic}」说出一个判断，再解释原因。` : "请先说出你的判断，再解释原因。";
    const evidence = "未识别到明确的相关观点。分数仅反映表达形式，不能说明你已掌握内容。";
    return {
      version: "mock-eval-v1", model: "deterministic-mock", overall, grade, scores, metrics,
      summary: evidence, tags: ["观点待确认"], highlights: [], structure: metrics.structureMarkers.slice(0, 5),
      issues: [{ severity: "high" as const, title: "未识别到明确观点", evidence, advice },
        ...issues.filter(issue => issue.title !== "结论出现得偏晚")].slice(0, 4),
      rewrite: [], nextAction: advice, nextActionWhy: "如果刚才在试麦，请确认转写内容后重新作答。",
    };
  }
  const next = pickNextAction(issues);
  const highlights = metrics.conclusionFirst ? ["开头给出了判断。"] : [];
  if (metrics.structureMarkers.length >= 3) highlights.push(`使用了${metrics.structureMarkers.slice(0, 3).join("、")}等衔接词。`);
  const summary = metrics.conclusionFirst
    ? "开头给出了判断。请核对后面的理由和例子能否支持它。"
    : "在后文识别到一个判断。试着把它移到开头，再说明理由。";

  return {
    version: "mock-eval-v1",
    model: "deterministic-mock",
    overall,
    grade,
    summary,
    tags: [metrics.conclusionFirst ? "判断在开头" : "判断在后文"],
    scores,
    metrics,
    issues,
    rewrite: buildRewrite(input.transcript, issues),
    nextAction: next.action,
    nextActionWhy: next.why,
    highlights,
    structure: metrics.structureMarkers.slice(0, 5),
  };
}
