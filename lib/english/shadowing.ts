import type { ShadowPhoneme, ShadowSentence } from "@/lib/data/shadowing";

export type ShadowResult = {
  overall: number;
  accuracy: number;
  stress: number;
  fluency: number;
  matchedWords: number;
  totalWords: number;
  phonemes: ShadowPhoneme[];
  note: string;
};

function normalizeWords(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function lcsLength(a: string[], b: string[]) {
  const dp = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    let prev = 0;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j] ?? 0;
      if (a[i - 1] === b[j - 1]) dp[j] = prev + 1;
      else dp[j] = Math.max(dp[j] ?? 0, dp[j - 1] ?? 0);
      prev = temp;
    }
  }
  return dp[b.length] ?? 0;
}

/** 演示评分：基于转写词重合与时长，不做真实声学打分。 */
export function scoreShadowing(sentence: ShadowSentence, transcript: string, durationSec: number): ShadowResult {
  const target = normalizeWords(sentence.text);
  const spoken = normalizeWords(transcript);
  const matched = lcsLength(target, spoken);
  const ratio = target.length ? matched / target.length : 0;
  const hasInput = spoken.length > 0;

  const accuracy = hasInput ? Math.round(Math.max(30, Math.min(98, 38 + ratio * 62))) : 0;
  const expectedSec = Math.max(2.4, target.length / 2.2);
  const durationPenalty = hasInput ? Math.min(18, Math.abs((durationSec || expectedSec) - expectedSec) * 3.2) : 0;
  const fluency = hasInput ? Math.round(Math.max(35, Math.min(98, sentence.baseScores.fluency + (ratio - 0.75) * 30 - durationPenalty))) : 0;
  const stress = hasInput ? Math.round(Math.max(35, Math.min(98, sentence.baseScores.stress + (ratio - 0.75) * 24))) : 0;
  const overall = hasInput ? Math.round(accuracy * 0.5 + stress * 0.2 + fluency * 0.3) : 0;

  const phonemes = sentence.phonemes.map((p) => ({
    ...p,
    score: hasInput ? Math.round(Math.max(20, Math.min(97, p.score + (ratio - 0.7) * 55))) : p.score,
  }));

  return {
    overall,
    accuracy,
    stress,
    fluency,
    matchedWords: matched,
    totalWords: target.length,
    phonemes,
    note: hasInput
      ? "演示评分基于浏览器转写文本与录音时长，不是声学发音评分；换设备或改转写都会改变分数。"
      : "还没有识别到朗读内容。可以重录，或手动输入你读的句子。",
  };
}
