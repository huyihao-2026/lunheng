// 种子内容类型：所有内容均为人工/离线生成，运行时不依赖任何 API Key。

export type Domain =
  | "政治哲学"
  | "逻辑与论证"
  | "经济学"
  | "心理学"
  | "英语表达"
  | "语言学"
  | "社会学";

export type Difficulty = "入门" | "严肃" | "学术";
export type Depth = "deep" | "brief";

export type SourceRef = {
  title: string;
  author?: string;
  note?: string;
};

export type ConceptQuote = {
  text: string;
  from: string;
};

export type ConceptSection = {
  heading: string;
  body: string[];
  quote?: ConceptQuote;
  list?: string[];
};

export type ConceptContent = {
  minutes: number;
  definition: string;
  /** 用生活化例子讲清概念的一段“大白话”；没有时页面会用 oneLiner 兜底。 */
  plain?: string;
  why: string;
  sections: ConceptSection[];
  example: string;
  counter: string;
  misconception: string;
  sentence: string;
  oneExample: string;
  oneCounter: string;
  prompts: string[];
  related: string[];
};

export type ConceptSeed = {
  slug: string;
  title: string;
  titleEn: string;
  domain: Domain;
  domains: Domain[];
  difficulty: Difficulty;
  depth: Depth;
  oneLiner: string;
  content: ConceptContent;
  sources: SourceRef[];
  tags: string[];
  order: number;
};

export type TopicSeed = {
  code: string;
  title: string;
  category: string;
  difficulty: "★" | "★★" | "★★★";
  background: string;
  requirement: string;
  angles: string[];
  followUps: string[];
  safetyLevel: "safe" | "sensitive";
};

export type ScenarioQuestion = {
  q: string;
  followUps: string[];
  lookingFor: string;
};

export type ScenarioSeed = {
  slug: string;
  title: string;
  role: string;
  persona: string;
  orgStyle: string;
  jd: string;
  mode: "温和" | "标准" | "压力";
  language: "zh" | "en";
  rubric: { key: string; label: string; desc: string }[];
  questionBank: ScenarioQuestion[];
  pressureMoves: string[];
  closing: string;
};

export type WordSeed = {
  lemma: string;
  ipa: string;
  pos: string;
  level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "CET4" | "CET6";
  book: string;
  meaningZh: string;
  meaningEn: string;
  exampleEn: string;
  exampleZh: string;
  collocations: string[];
  derivatives: string[];
  chinglishTip: string;
  mnemonic: string;
  frequency: number;
};

export const TARGET_DOMAIN_COUNTS: Record<Domain, number> = {
  政治哲学: 52,
  逻辑与论证: 52,
  经济学: 52,
  心理学: 52,
  英语表达: 52,
  语言学: 50,
  社会学: 50,
};
