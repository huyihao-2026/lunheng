import { AGENTS } from "./agents";
import { interviewerOutputSchema } from "./schemas";
import { runAgent } from "./run-agent";
import { nextInterviewerReply, type SimulationScenario } from "@/lib/simulation/engine";

export type InterviewerReply = {
  text: string;
  isFollowUp: boolean;
  hint: string;
  round: number;
  provider: "mock" | "openai" | "mock-fallback";
};

export async function nextInterviewerReplyAI(
  scenario: SimulationScenario,
  userAnswers: string[],
  latest: string,
  userKey: string,
): Promise<InterviewerReply> {
  const fallback = nextInterviewerReply(scenario, userAnswers, latest);
  const budget = Math.max(1, Math.min(scenario.questions.length, scenario.profile?.rounds ?? 4));
  // 轮次预算用完时必须交给规则收尾，不能让模型再抛出一个新问题。
  if (userAnswers.length >= budget) {
    return { ...fallback, provider: "mock" };
  }
  const history = userAnswers.slice(-4).map((answer, index) => ({
    n: userAnswers.length - Math.min(4, userAnswers.length) + index + 1,
    answer: answer.slice(0, 500),
  }));

  const result = await runAgent({
    agent: "interviewer",
    system: AGENTS.interviewer.system,
    user: JSON.stringify({
      scenario: {
        title: scenario.title,
        role: scenario.role,
        mode: scenario.mode,
        language: scenario.language,
        company: scenario.profile?.company,
        position: scenario.profile?.position,
        interviewer: scenario.profile
          ? {
              name: scenario.profile.interviewerName,
              title: scenario.profile.interviewerTitle,
            }
          : undefined,
        candidate: scenario.profile?.candidate,
        rounds: scenario.profile?.rounds ?? 4,
        questions: scenario.questions.slice(0, 8),
      },
      history,
      latestAnswer: latest.slice(0, 900),
      ruleSuggestion: fallback.text,
    }),
    schema: interviewerOutputSchema,
    userKey,
    schemaHint: '{"question":"只问一个问题","pressure":true,"reason":"为什么追问"}',
    mock: () => ({ question: fallback.text, pressure: scenario.mode === "压力", reason: fallback.hint }),
  });

  if (result.provider === "openai" && result.data.question.length >= 4) {
    return {
      text: result.data.question,
      isFollowUp: true,
      hint: fallback.hint,
      round: fallback.round,
      provider: "openai",
    };
  }
  return { ...fallback, provider: result.provider };
}
