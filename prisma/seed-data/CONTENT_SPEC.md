# 种子内容写作规范（给内容生成 Agent）

目标目录：`D:\传智杯国赛项目\prisma\seed-data\`。先读 `types.ts`，严格按类型写 TS，文件必须能被 `tsc --strict` 通过，禁止 `any`。

## 通用要求
- 全部中文（英语例句/单词除外），语气克制、具体、像一本认真的通识读本，不要营销腔，不要 emoji。
- 不使用「众所周知」「在这个信息爆炸的时代」等空话。每段都要有信息量。
- 引用必须真实存在；不确定作者/年份时只写书名或理论名，不要编造页码与年份。宁可不引用，也不要伪造。
- 概念之间不要重复；不要与已指定给其它 Agent 的概念重名。
- 输出文件只包含 `import type { ... } from "./types";` 和 `export const ...`，不要写任何运行逻辑。

## 概念（ConceptSeed）
- `slug` 用小写英文连字符，稳定、可读；`titleEn` 用通行英文名。
- `domains` 首项等于 `domain`，可再加 1–2 个合理交叉域（只能取 types.ts 里的七个域）。
- `order` 用全局序号（见各 Agent 分配），唯一。
- `oneLiner` 40–70 字，必须说清「它是什么 + 它反对什么」。
- `difficulty` 按概念门槛选；`depth: "deep" | "brief"` 见各 Agent 分配。
- deep 卡正文总字数 1200–2200 个汉字：`definition`、`why`、2–4 个 `sections`（每节 2–4 段）、`example`、`counter`、`misconception`。要有「一个反例」或「一个边界条件」，不要只写定义。
- brief 卡正文总字数 350–600 个汉字：`definition`、`why`、1–2 个 `sections`、`example`、`counter`、`misconception`。
- 两种卡都必须有：`sentence`（一句话记住，≤40 字）、`oneExample`（≤20 字）、`oneCounter`（≤20 字）、`prompts`（3 个复述追问）、`related`（3 个相近概念中文名）。
- `sources` 1–2 条；`tags` 2–4 个。

## 话题（TopicSeed）
- `code` 从 `0281` 连续编号；`background` 交代一个具体情境（80–140 字），`requirement` 明确任务（30–60 字）。
- `angles` 3–4 个可站立场；`followUps` 2–3 个追问；`safetyLevel` 仅当涉及地域/性别/政治敏感争议时为 sensitive，其余 safe。

## 面试场景（ScenarioSeed）
- `persona` 是面试官本人的语气与偏好（60–120 字），不是岗位描述。
- `rubric` 4–5 项，key 用英文；`questionBank` 6–8 题，每题 `followUps` 2–3 个，`lookingFor` 写「答到什么算过关」。
- `pressureMoves` 3–5 条具体打断/质疑话术，不要人身攻击。

## 单词（WordSeed）
- `ipa` 用英式或美式均可但要一致；`pos` 用 `adj.` `n.` `v.` 等。
- `exampleEn` 必须是完整、自然、可朗读的句子；`exampleZh` 为贴切翻译。
- `collocations` 3–4 个，`derivatives` 2–3 个，`chinglishTip` 讲一个中国学习者真实易错点，`mnemonic` 给一个词根/联想记忆钩子。
- `frequency` 用 1000–20000 的整数（语料频次量级），同等级内不要全部相同。
