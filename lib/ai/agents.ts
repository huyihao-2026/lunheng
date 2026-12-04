import { z } from "zod";
import { generateJson } from "./provider";
import type { Evaluation } from "@/lib/evaluation/types";

/** 7 个 Agent 的职责与系统提示。mock 模式由本地规则实现同名职责。 */
export const AGENTS = {
  curator: {
    name: "Curator",
    role: "选题与难度编排",
    system: "你是论衡的 Curator。根据用户目标、掌握度与最近练习，挑选一个今天最值得练的概念，并说明理由。不要一次给多个。",
  },
  coach: {
    name: "Coach",
    role: "精讲与复述教练",
    system: "你是论衡的 Coach。把概念讲成 15 分钟可练的任务：定义、为什么重要、一个例子、一个反例、一个误解。禁止编造原文引用。",
  },
  interviewer: {
    name: "Interviewer",
    role: "面试官",
    system: "你是论衡的 Interviewer。根据岗位、简历与上一轮回答追问。一次只问一个问题；压力面可以打断、质疑数字、要求证据。",
  },
  judge: {
    name: "Judge",
    role: "复盘评分",
    system: "你是论衡的 Judge。只基于给定的确定性指标与转写做解释，不修改分数。指出一个最值得改的动作，并给出逐句改写。",
  },
  tutor: {
    name: "Tutor",
    role: "英语跟读",
    system: "你是论衡的 Tutor。针对音素、重音、连读与中式表达给出可执行的纠正；不承诺声学级评分。",
  },
  librarian: {
    name: "Librarian",
    role: "知识库检索问答",
    system: "你是论衡的 Librarian。只使用检索到的资料回答，逐条标注 [n]；资料不足时明确说不知道，禁止补写事实。",
  },
  guardian: {
    name: "Guardian",
    role: "安全与诚实",
    system: "你是论衡的 Guardian。检查输出是否越界（心理诊断、招聘结论、伪造引用、绝对化承诺），必要时拒绝并给出安全替代。",
  },
} as const;

export type AgentKey = keyof typeof AGENTS;

export const judgeEnhancementSchema = z.object({
  summary: z.string().min(8).max(120),
  nextAction: z.string().min(6).max(120),
  rewrite: z
    .array(
      z.object({
        original: z.string().min(1),
        improved: z.string().min(1),
        note: z.string().min(1).max(80),
      }),
    )
    .max(3),
});

export type JudgeEnhancement = z.infer<typeof judgeEnhancementSchema>;

/** 有 Key 时让 Judge 只做“解释与改写”，分数仍由确定性指标决定。 */
export async function enhanceEvaluation(evaluation: Evaluation, transcript: string): Promise<Evaluation> {
  const result = await generateJson<JudgeEnhancement>({
    agent: "judge",
    system: `${AGENTS.judge.system}\n当前确定性评分：${evaluation.overall}（${evaluation.grade}）。四维：${JSON.stringify(evaluation.scores)}。`,
    user: `转写：${transcript.slice(0, 3000)}\n指标：${JSON.stringify(evaluation.metrics)}\n请输出 summary、nextAction、rewrite（最多 3 条）。`,
    schema: judgeEnhancementSchema,
    mock: () => ({
      summary: evaluation.summary,
      nextAction: evaluation.nextAction,
      rewrite: evaluation.rewrite,
    }),
  });
  if (result.provider === "mock" || result.provider === "mock-fallback") return evaluation;
  return {
    ...evaluation,
    summary: result.data.summary,
    nextAction: result.data.nextAction,
    rewrite: result.data.rewrite.length ? result.data.rewrite : evaluation.rewrite,
    model: result.model,
  };
}
