import { AGENTS } from "./agents";
import { curatorOutputSchema } from "./schemas";
import { runAgent } from "./run-agent";

export type CuratorCandidate = {
  slug: string;
  title: string;
  domain: string;
  mastery: number;
  reason: string;
};

export type CuratorPick = {
  slug: string;
  reason: string;
  focus: string;
  provider: "mock" | "openai" | "mock-fallback";
};

export async function curateToday(
  userKey: string,
  candidates: CuratorCandidate[],
  deferOnMiss?: (task: () => Promise<void>) => void,
): Promise<CuratorPick> {
  const fallback = candidates[0];
  if (!fallback) {
    return { slug: "", reason: "今天没有待练概念，先读一张概念卡。", focus: "读一张卡", provider: "mock" };
  }
  const result = await runAgent({
    agent: "curator",
    system: AGENTS.curator.system,
    user: JSON.stringify({
      candidates: candidates.slice(0, 10).map((item) => ({
        slug: item.slug,
        title: item.title,
        domain: item.domain,
        mastery: item.mastery,
        reason: item.reason,
      })),
    }),
    schema: curatorOutputSchema,
    userKey,
    deferOnMiss,
    schemaHint: '{"conceptSlug":"候选里的 slug","reason":"为什么今天练它","focus":"今天具体练什么"}',
    mock: () => ({
      conceptSlug: fallback.slug,
      reason: `你最近在「${fallback.title}」上练得少，今天适合补一次。`,
      focus: "用自己的话讲清定义，再补一个例子。",
    }),
  });
  const allowed = candidates.some((item) => item.slug === result.data.conceptSlug);
  if (!allowed) {
    return {
      slug: fallback.slug,
      reason: `你最近在「${fallback.title}」上练得少，今天适合补一次。`,
      focus: "用自己的话讲清定义，再补一个例子。",
      provider: "mock-fallback",
    };
  }
  return {
    slug: result.data.conceptSlug,
    reason: result.data.reason,
    focus: result.data.focus,
    provider: result.provider,
  };
}
