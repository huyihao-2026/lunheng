import { AGENTS } from "./agents";
import { coachOutputSchema } from "./schemas";
import { runAgent } from "./run-agent";

export type CoachTip = {
  brief: string;
  example: string;
  question: string;
  provider: "mock" | "openai" | "mock-fallback";
};

export async function coachTip(
  userKey: string,
  input: { title: string; definition: string; fallbackBrief: string; fallbackExample: string; fallbackQuestion: string },
): Promise<CoachTip> {
  const result = await runAgent({
    agent: "coach",
    system: AGENTS.coach.system,
    user: JSON.stringify({
      title: input.title,
      definition: input.definition.slice(0, 900),
    }),
    schema: coachOutputSchema,
    userKey,
    schemaHint: '{"brief":"一句今日提醒","example":"一个具体例子","question":"一个复述问题"}',
    mock: () => ({
      brief: input.fallbackBrief,
      example: input.fallbackExample,
      question: input.fallbackQuestion,
    }),
  });
  return { ...result.data, provider: result.provider };
}
