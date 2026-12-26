import type { Evaluation } from "@/lib/evaluation/types";
import { AGENTS } from "./agents";
import { judgeEnhancementSchema } from "./schemas";
import { runAgent } from "./run-agent";

/**
 * Judge：只增强文字解释，不修改确定性分数。
 * 模型失败 / Guardian 拒绝时返回原始确定性评测。
 */
export async function enhanceEvaluation(base: Evaluation, transcript: string, userKey?: string): Promise<Evaluation> {
  const payload = {
    transcript: transcript.slice(0, 2200),
    scores: base.scores,
    metrics: {
      pauseCount: base.metrics.pauseCount,
      longestPauseSec: base.metrics.longestPauseSec,
      speechRate: base.metrics.speechRate,
      fillerCount: base.metrics.fillerCount,
      topFiller: base.metrics.topFiller,
      repetition: base.metrics.repetition.slice(0, 2),
      structureMarkers: base.metrics.structureMarkers,
      conclusionFirst: base.metrics.conclusionFirst,
    },
    deterministicSummary: base.summary,
    deterministicNextAction: base.nextAction,
  };

  const result = await runAgent({
    agent: "judge",
    system: AGENTS.judge.system + " 改写时逐字引用原文，优先检查疑似同音错字、逗号误用和断句，重组主谓宾和因果顺序，让长句易读。说明每处修改理由，存疑用词标明待核对，不补写事实、数字或立场。",
    user: JSON.stringify(payload),
    schema: judgeEnhancementSchema,
    userKey,
    schemaHint:
      '{"summary":"一句总评","nextAction":"下次只改的一件事","rewrite":[{"original":"原句","improved":"改写句","note":"为什么"}]}',
    mock: () => ({
      summary: base.summary,
      nextAction: base.nextAction,
      rewrite: base.rewrite.map((item) => ({
        original: item.original,
        improved: item.improved,
        note: item.note,
      })),
    }),
  });

  const judged = result.data;
  return {
    ...base,
    summary: judged.summary,
    nextAction: judged.nextAction,
    nextActionWhy: base.nextActionWhy,
    rewrite: judged.rewrite.length
      ? judged.rewrite.map((item) => ({ original: item.original, improved: item.improved, note: item.note }))
      : base.rewrite,
    aiProvider: result.provider,
  };
}
