import { shadowingSentences } from "../lib/data/shadowing";
import { curateToday } from "../lib/ai/curator";
import { coachTip } from "../lib/ai/coach";
import { nextInterviewerReplyAI } from "../lib/ai/interviewer";
import { tutorShadowing } from "../lib/ai/tutor";
import { askLibrarian } from "../lib/ai/librarian";
import type { SimulationScenario } from "../lib/simulation/engine";

const apiKey = process.env.AI_API_KEY ?? "";
if (!apiKey) throw new Error("AI_API_KEY missing");

const candidates = [
  { slug: "procedural-justice", title: "程序正义", domain: "政治哲学", mastery: 86, reason: "已到复习时间" },
  { slug: "confirmation-bias", title: "确认偏误", domain: "心理学", mastery: 48, reason: "掌握度偏低" },
  { slug: "tragedy-of-the-commons", title: "公地悲剧", domain: "经济学", mastery: 62, reason: "最近练得少" },
];

const scenario: SimulationScenario = {
  id: "smoke",
  slug: "product-pressure",
  title: "产品岗·压力面",
  role: "高级产品经理 · 8 年面试官",
  persona: "陆凛，做了八年产品，也做了五年面试官。说话短，追问狠。",
  orgStyle: "互联网大厂 · 校招",
  mode: "压力",
  language: "zh",
  questions: [
    { q: "说一个你最近天天用、但觉得很差的功能。", followUps: [], lookingFor: "具体功能与判断" },
    { q: "这个功能的问题，有数据吗？", followUps: [], lookingFor: "证据" },
  ],
  pressureMoves: ["你说的是感受，不是证据。", "如果只能改一处，你改哪里？"],
  rubric: [{ key: "logic", label: "逻辑", desc: "是否有证据" }],
  closing: "今天到这里。",
};

const results: Record<string, unknown> = {};

async function main() {
  const curator = await curateToday(apiKey, candidates);
  results.curator = { provider: curator.provider, slug: curator.slug, reason: curator.reason };

  const coach = await coachTip(apiKey, {
    title: "程序正义",
    definition: "判断一个决定是否正当，不能只看结果，还要看过程是否可被追问。",
    fallbackBrief: "先读一遍，合上笔记再讲。",
    fallbackExample: "分蛋糕，切的人最后拿。",
    fallbackQuestion: "它解决什么问题？",
  });
  results.coach = { provider: coach.provider, brief: coach.brief, question: coach.question };

  const interviewer = await nextInterviewerReplyAI(
    scenario,
    ["我在上一家公司负责留存项目，把新手引导从五步改到三步，留存提升了 37%。"],
    "我在上一家公司负责留存项目，把新手引导从五步改到三步，留存提升了 37%。",
    apiKey,
  );
  results.interviewer = { provider: interviewer.provider, text: interviewer.text, round: interviewer.round };

  const sentence = shadowingSentences[0];
  if (!sentence) throw new Error("shadowing sentence missing");
  const tutor = await tutorShadowing(apiKey, {
    sentence,
    transcript: sentence.text,
    scores: { accuracy: 88, stress: 76, fluency: 84 },
  });
  results.tutor = { provider: tutor.provider, tip: tutor.pronunciationTip, corrections: tutor.corrections.length };

  const librarian = await askLibrarian(
    apiKey,
    "程序正义和结果公平有什么区别？",
    [
      { title: "程序正义", kind: "concept", content: "程序正义关心结果如何产生：规则是否公开、双方能否陈述、裁判是否中立。" },
      { title: "结果公平", kind: "concept", content: "结果公平关心分配结果本身是否平等。" },
    ],
    { answer: "程序正义关心过程，结果公平关心分配。", citations: [1] },
  );
  results.librarian = { provider: librarian.provider, answer: librarian.answer, citations: librarian.citationIndexes };

  console.log(JSON.stringify(results, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
