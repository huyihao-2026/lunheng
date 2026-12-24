import type { ConceptContent } from "@/prisma/seed-data/types";

type StandardAnswerConcept = {
  title: string;
  oneLiner: string;
};

type StandardAnswerContent = Pick<
  ConceptContent,
  "definition" | "oneExample" | "oneCounter" | "misconception"
>;

function clipped(text: string, maxLength: number) {
  const sentences = (text ?? "")
    .replace(/\s+/g, " ")
    .split(/(?<=[。！？!?])/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  let result = "";
  for (const sentence of sentences) {
    if (result.length + sentence.length > maxLength && result) break;
    result += sentence;
  }
  if (!result) result = (text ?? "").trim().slice(0, maxLength);
  if (result && !/[。！？!?]$/.test(result)) result += "。";
  return result;
}

/**
 * 用概念卡里已有的定义、例子、边界和常见误解拼出一段可以跟读的示范表达。
 * 它不是“唯一正确答案”，而是给刚开始不敢开口的人一个可模仿的结构。
 */
export function buildStandardAnswer(concept: StandardAnswerConcept, content: StandardAnswerContent) {
  const definition = clipped(content.definition, 240);
  const example = clipped(content.oneExample, 150);
  const counter = clipped(content.oneCounter, 130);
  const misconception = clipped(content.misconception, 130);
  const opener = concept.oneLiner.trim().replace(/[。！？!?]?$/, "。");
  return [
    `如果要用一分钟讲清「${concept.title}」，可以这样说：`,
    opener,
    definition,
    `举个例子：${example}`,
    `但也要看到边界：${counter}`,
    `一个常见误解是：${misconception}`,
    "所以，理解一个概念不只是背定义，而是能用自己的话讲清它的例子、边界和代价。",
  ].join("");
}
