import { AGENTS } from "./agents";
import { tutorOutputSchema } from "./schemas";
import { runAgent } from "./run-agent";
import type { ShadowSentence } from "@/lib/data/shadowing";

export type TutorTip = {
  corrections: { phrase: string; issue: string; fix: string }[];
  pronunciationTip: string;
  rewrite: string;
  provider: "mock" | "openai" | "mock-fallback";
};

export async function tutorShadowing(
  userKey: string,
  input: {
    sentence: ShadowSentence;
    transcript: string;
    scores: { accuracy: number; stress: number; fluency: number };
  },
): Promise<TutorTip> {
  const { sentence, transcript, scores } = input;
  const lowest = [...sentence.phonemes].sort((a, b) => a.score - b.score)[0];
  const fallbackCorrections = sentence.fixes.slice(0, 3).map((fix) => ({
    phrase: fix.wrong,
    issue: fix.why,
    fix: fix.right,
  }));
  const mock = () => ({
    corrections: fallbackCorrections.length
      ? fallbackCorrections
      : [
          {
            phrase: lowest?.word ?? sentence.text.split(" ").slice(-1)[0] ?? "关键词",
            issue: lowest?.tip ?? "重音和停顿还可以更清楚。",
            fix: `慢读一遍，重音放在 ${sentence.stress.slice(0, 3).join(" / ")} 对应的词上。`,
          },
        ],
    pronunciationTip: lowest?.tip ?? "先慢读，再按意群连起来。",
    rewrite: sentence.text,
  });

  const result = await runAgent({
    agent: "tutor",
    system: AGENTS.tutor.system,
    user: JSON.stringify({
      sentence: sentence.text,
      transcript: transcript.slice(0, 500),
      phonemes: sentence.phonemes,
      scores,
      existingFixes: sentence.fixes,
    }),
    schema: tutorOutputSchema,
    userKey,
    schemaHint:
      '{"corrections":[{"phrase":"原短语","issue":"问题","fix":"怎么改"}],"pronunciationTip":"一条发音提示","rewrite":"更好读的一句"}',
    mock,
  });

  return { ...result.data, provider: result.provider };
}
