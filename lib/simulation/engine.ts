import type { Evaluation } from "@/lib/evaluation/types";
import { evaluateTranscript } from "@/lib/evaluation/evaluate";
import { profileFor, type ScenarioProfile } from "@/lib/simulation/profiles";

export type SimulationQuestion = { q: string; followUps: string[]; lookingFor: string };
export type SimulationRubric = { key: string; label: string; desc: string };

export type SimulationScenario = {
  id: string;
  slug: string;
  title: string;
  role: string;
  persona: string;
  orgStyle: string;
  mode: string;
  language: string;
  questions: SimulationQuestion[];
  pressureMoves: string[];
  rubric: SimulationRubric[];
  closing: string;
  profile?: ScenarioProfile;
};

export type SimulationTurn = { id: string; role: string; text: string; seq: number; createdAt: string };

export type ScenarioRow = {
  id: string;
  slug: string;
  title: string;
  role: string;
  persona: string;
  orgStyle: string;
  mode: string;
  language: string;
  rubricJson: string;
  questionBankJson: string;
  pressureMovesJson: string;
  closing: string;
};

export function scenarioFromRow(row: ScenarioRow): SimulationScenario {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    role: row.role,
    persona: row.persona,
    orgStyle: row.orgStyle,
    mode: row.mode,
    language: row.language,
    questions: parseJson<SimulationQuestion[]>(row.questionBankJson, []),
    pressureMoves: parseJson<string[]>(row.pressureMovesJson, []),
    rubric: parseJson<SimulationRubric[]>(row.rubricJson, []),
    closing: row.closing,
    profile: profileFor(row.slug),
  };
}

export function parseJson<T>(value: string, fallback: T): T {
  try {
    const parsed = JSON.parse(value) as unknown;
    return (parsed ?? fallback) as T;
  } catch {
    return fallback;
  }
}

export function interviewerName(persona: string, role: string) {
  const first = persona.split(/[，,。；;]/)[0]?.trim() ?? "";
  if (first && first.length <= 4) return first;
  return role.split("·")[0]?.trim().slice(0, 3) || "面试官";
}

export function openingFor(scenario: SimulationScenario, candidateName: string) {
  const profile = scenario.profile;
  const name = profile?.interviewerName ?? interviewerName(scenario.persona, scenario.role);
  const company = profile?.company ?? scenario.orgStyle;
  const position = profile?.position ?? scenario.title;
  const q = scenario.questions[0]?.q ?? "先做一个两分钟的自我介绍。";
  if (scenario.language === "en") {
    const modeLabel = scenario.mode === "压力" ? "pressure" : scenario.mode === "温和" ? "conversational" : "standard";
    return `Hi ${candidateName}, I'm ${name}, ${profile?.interviewerTitle ?? scenario.role} at ${company}. This is a ${modeLabel} interview for the ${position} role. We'll keep it to about 15 minutes and a few questions, and I'll follow up on your answers. Let's start: ${q}`;
  }
  return `${candidateName}，你好。我是${company}的${name}，${profile?.interviewerTitle ?? scenario.role}，今天负责这轮${position}面试。大约 15 分钟，我会顺着你的回答追问，不用背标准答案。第一个问题：${q}`;
}

function clip(text: string, n = 18) {
  return text.replace(/\s+/g, "").slice(0, n);
}

export function nextInterviewerReply(
  scenario: SimulationScenario,
  userAnswers: string[],
  latest: string,
): { text: string; isFollowUp: boolean; hint: string; round: number } {
  const index = userAnswers.length - 1;
  const budget = Math.max(1, Math.min(scenario.questions.length, scenario.profile?.rounds ?? 4));
  if (index >= budget - 1) {
    return {
      text: scenario.closing || "时间差不多了。最后用一句话总结：如果只能改一个地方，你改什么？",
      isFollowUp: false,
      hint: "收尾给判断，不要开新话题。",
      round: budget,
    };
  }
  const short = latest.replace(/\s/g, "").length < 45;
  const hasNumbers = /\d|百分之|成|倍/.test(latest);
  const pressure = scenario.mode === "压力";
  const odds = (latest.match(/可能|应该|大概|应该|或许/g) ?? []).length;
  const questionIndex = Math.min(budget - 1, Math.floor(index / 3));
  const current = scenario.questions[questionIndex];
  const round = questionIndex + 1;

  if (short) {
    return {
      text: "先别急着给结论。我想听具体一点：你当时做了什么，结果怎么验证？",
      isFollowUp: true,
      hint: "先把情境讲清楚，再给动作和结果。",
      round,
    };
  }

  if (pressure && hasNumbers) {
    return {
      text: "这个提升里，有多少是你说的这个改动带来的？你怎么排除同期活动的影响？",
      isFollowUp: true,
      hint: "先承认归因不唯一 → 给出对照组 → 说明还缺什么数据。",
      round,
    };
  }

  if (pressure && odds >= 2) {
    return {
      text: "等一下，你这句话里有两个「可能」。到底是哪个？不要用限定词带过，给我一个能核对的判断。",
      isFollowUp: true,
      hint: "先接住质疑，再把「可能」换成一个明确的判断。",
      round,
    };
  }

  if (pressure && index === 0) {
    return {
      text: "这是你的判断，还是你在复述某篇文章？给我一个你自己做过的决定。",
      isFollowUp: true,
      hint: "先接住质疑，再给一条可验证的证据。",
      round,
    };
  }

  const followIndex = index % 3;
  if (current && followIndex < 2) {
    const follow = current.followUps[followIndex];
    if (follow) {
      const bridge = index === 0 ? "好，我记下了。" : "嗯，明白了。";
      return {
        text: `${bridge}${follow}`,
        isFollowUp: true,
        hint: "先说结论，再讲一个具体到人名或数字的例子。",
        round,
      };
    }
  }

  const next = scenario.questions[Math.min(budget - 1, questionIndex + (followIndex >= 2 ? 1 : 0))];
  if (!next) {
    return {
      text: scenario.closing || "时间差不多了。最后用一句话总结：如果只能改一个地方，你改什么？",
      isFollowUp: false,
      hint: "收尾给判断，不要开新话题。",
      round,
    };
  }

  const bridge = latest.length > 25 ? "好，这块先聊到这。" : "";
  const follow = next.followUps[0] ?? "";
  return {
    text: `${bridge}${next.q}${follow ? ` ${follow}` : ""}`,
    isFollowUp: false,
    hint: "先说结论，再讲一个具体到人名或数字的例子。",
    round: Math.min(budget, questionIndex + 1 + (followIndex >= 2 ? 1 : 0)),
  };
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function liveScoresFromAnswers(answers: string[]) {
  if (!answers.length) return { logic: 72, stability: 70, clarity: 74, risk: "还没有回答，先听完问题再开口。" };
  const evaluations = answers.map((a) =>
    evaluateTranscript({ transcript: a, durationSec: Math.max(30, Math.round(a.length / 3.3)), pauses: [] }),
  );
  const rawClarity = evaluations.reduce((s, e) => s + e.scores.clarity, 0) / evaluations.length;
  const joined = answers.join("");
  const evidenceBonus = /(\d|对照|实验|数据|两周|百分之|%)/.test(joined) ? 6 : 0;
  const markerBonus = /(因为|所以|但是|首先|其次|结果|结论|反过来)/.test(joined) ? 5 : 0;
  const lengthBonus = Math.min(6, Math.floor(joined.length / 120));
  const logic = Math.round(clamp(68 + evidenceBonus + markerBonus + lengthBonus, 52, 92));
  const clarity = Math.round(clamp(76 + (rawClarity - 76) * 0.4, 55, 92));
  const hedges = answers.reduce((n, a) => n + (a.match(/可能|应该|大概|我觉得|或许/g)?.length ?? 0), 0);
  const shortPenalty = answers.filter((a) => a.length < 60).length * 5;
  const stability = Math.round(clamp(80 - hedges * 1.5 - shortPenalty + (answers.length > 1 ? 4 : 0), 52, 90));
  const risk =
    stability < 65
      ? `抗压偏低：限定词出现 ${hedges} 次，回答变短。被打断后先给结论，再补一句证据。`
      : clarity < 68
        ? "表达偏绕：一句话里放了太多限定，听众抓不到重点。"
        : "目前稳定。继续保持「结论 → 例子 → 代价」的顺序。";
  return { logic, stability, clarity, risk };
}

export type SimulationFeedback = {
  kind: "simulation";
  recommendation: string;
  disclaimer: string;
  radar: { key: string; label: string; value: number }[];
  rounds: { question: string; answer: string; score: number; evidence: string; better: string }[];
  bestQuote: string;
  worstQuote: string;
  retryActions: string[];
  closing: string;
};

export function buildSimulationFeedback(
  scenario: SimulationScenario,
  questions: string[],
  answers: string[],
  evaluation: Evaluation,
): SimulationFeedback {
  const rounds = answers.map((answer, i) => {
    const single = evaluateTranscript({
      transcript: answer,
      durationSec: Math.max(30, Math.round(answer.length / 3.3)),
      pauses: [],
    });
    return {
      question: questions[i] ?? scenario.questions[i]?.q ?? "面试提问",
      answer,
      score: single.overall,
      evidence: single.issues[0]?.evidence ?? single.highlights[0] ?? "回答完整。",
      better: single.rewrite[0]?.improved ?? answer,
    };
  });
  const best = [...rounds].sort((a, b) => b.score - a.score)[0];
  const worst = [...rounds].sort((a, b) => a.score - b.score)[0];
  const logic = evaluation.scores.structure;
  const relevance = Math.round((logic + evaluation.scores.clarity) / 2);
  const adaptability = liveScoresFromAnswers(answers).stability;
  const professional = Math.min(96, Math.round(logic * 0.6 + evaluation.scores.diction * 0.4));
  const recommendation =
    evaluation.overall >= 82
      ? "建议进入下一轮（演示评分，仅用于练习）"
      : evaluation.overall >= 72
        ? "建议补强后再说：先把「结论 → 例子 → 代价」练成默认结构"
        : "先别急着投递：用 15 分钟概念训练把结构站稳，再约下一次模拟";
  return {
    kind: "simulation",
    recommendation,
    disclaimer: "本报告由确定性 mock 规则生成，仅用于表达训练，不构成真实招聘结论。",
    radar: [
      { key: "relevance", label: "内容相关性", value: relevance },
      { key: "logic", label: "逻辑", value: logic },
      { key: "adapt", label: "应变", value: adaptability },
      { key: "professional", label: "专业度", value: professional },
      { key: "fluency", label: "表达流畅", value: evaluation.scores.fluency },
    ],
    rounds,
    bestQuote: best?.answer ?? "",
    worstQuote: worst?.answer ?? "",
    retryActions: [
      "下一次回答前，先用一句话给结论，再展开。",
      "每个例子至少包含一个数字或一个具体场景。",
      "被追问时先承认不确定，再给验证路径。",
    ],
    closing: scenario.closing,
  };
}
