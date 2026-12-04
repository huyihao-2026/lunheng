# 论衡 · AI 设计

> 核心主张：**分数由确定性指标决定，模型只负责解释、改写与追问。** 这样既能复现、可审计，也不会因为换模型让同一段话忽高忽低。

## 1. 三层架构

```
┌─────────────────────────────────────────────┐
│ HeadCoach 编排层（页面/Action/Route 内的流程） │
├─────────────────────────────────────────────┤
│ 7 Agents：Curator / Coach / Interviewer /    │
│ Judge / Tutor / Librarian / Guardian         │
├─────────────────────────────────────────────┤
│ 能力层：确定性指标 / RAG / SM-2 / SSE / Zod  │
└─────────────────────────────────────────────┘
```

- **零密钥（默认）**：7 个 Agent 的职责由本地规则实现，输出确定性结果；报告标注「确定性评测」。
- **有 Key**：`lib/ai/provider.ts` 走 OpenAI 兼容接口（DeepSeek/OpenAI 均可），JSON 输出后 Zod 校验；失败自动回退 mock，不把异常抛给用户。
- 不把 7 个 Agent 拆成 7 个独立部署：同一模型 + 不同系统提示 + 不同输入/输出 schema，按场景调用。这样成本更低，也便于统一 Guardian 审查。

## 2. Agent 职责

| Agent | 职责 | 输入 | 输出 | 当前实现 |
|---|---|---|---|---|
| **Curator** | 今日概念、难度编排 | 目标、掌握度、待复习、最近练习 | 一个概念 + 理由 | `lib/queries/practice.ts`：今日已完成优先，否则 due/掌握度低优先 |
| **Coach** | 15 分钟精讲、复述任务 | 概念内容、用户水平 | 定义/为什么/例子/反例/误解/3 问 | 内容卡 `contentJson` + 训练工作台；真实模式可扩写 |
| **Interviewer** | 面试开场、追问、压力面 | 场景、JD、上一答、轮次 | 一个问题 + 是否追问 | `lib/simulation/engine.ts` `openingFor` / `nextInterviewerReply`；真实模式可替换 |
| **Judge** | 复盘、问题清单、逐句改写 | 转写、停顿、语速、口头禅、结构 | 四维/六维、问题、改写、NEXT | `lib/evaluation/evaluate.ts` 确定性；有 Key 时 `enhanceEvaluation` 只改解释 |
| **Tutor** | 音素、重音、连读、中式修正 | 目标句、转写、时长 | 准确度/重音/流利、音素分 | `lib/english/shadowing.ts` LCS + 时长；音素提示来自句库 |
| **Librarian** | 知识库问答 | 问题、Top5 分块 | 带 [n] 的答案 + 引用 | `lib/rag/retrieve.ts` 抽取式，不生成新事实 |
| **Guardian** | 安全与诚实 | 待发内容、场景 | 通过/拒绝/改写 | 规则：不诊断、不承诺、不伪造引用；报告免责声明 |
| **HeadCoach** | 编排与节奏 | 用户状态 | 下一步动作 | 页面/动作：练习→精讲→复述→复盘→复习 |

## 3. 确定性评测

### 3.1 指标

`lib/evaluation/evaluate.ts`：

- 停顿：`PAUSE_THRESHOLD_SEC = 1.2`；录音时由 AnalyserNode RMS 检测，文字输入按句数估算并标 `pauseEstimated`。
- 语速：字数（中文按字、英文按词×1.6）/ 分钟；推荐 180–220。
- 口头禅：就是/然后/其实/这个/那个/嗯/呃/对吧/你知道/怎么说呢/反正。
- 重复：2–5 字 n-gram，出现 ≥3 次进入问题清单。
- 词汇多样性：unique CJK / total CJK。
- 结构标记：首先/其次/定义/比如说/但是/所以/结论……
- 结论先行：首句是否含「我认为/我的判断/结论是」。
- 模糊限定：可能/也许/大概/应该/我觉得……

### 3.2 四维与六维

四维（UI 展示）：

- 清晰度 `clarity`：填充词、重复、词汇多样性
- 结构 `structure`：结构标记 + 结论先行
- 用词 `diction`：词汇多样性、填充词
- 流畅 `fluency`：停顿频率、语速偏差、限定词

六维（报告/面试雷达）：

`structure`、`argument`、`diction`、`fluency`、`logic`、`stability`。

总分 = `clarity*0.3 + structure*0.3 + diction*0.2 + fluency*0.2`；短文本 (<40 字) 扣 12、(40–80) 扣 5，clamp ≥30。

等级：A≥92 / A-≥87 / B+≥82 / B≥77 / B-≥72 / C+≥67 / C≥60 / D。

### 3.3 输出 schema

```ts
Evaluation {
  version, model, overall, grade, summary,
  scores: { clarity, structure, diction, fluency, six },
  metrics: { pauseCount, speechRate, fillerBreakdown, repetition, ... },
  issues: [{ severity, title, evidence, advice }],
  rewrite: [{ original, improved, note }],
  nextAction, nextActionWhy, highlights, structure
}
```

报告强制「**下次只改一件事**」：从最高优先级问题生成一个可执行动作，避免一次给十条建议。

## 4. 面试官引擎

`lib/simulation/engine.ts`：

1. 开场：`{candidate}，你好。我是{name}，{role}。今天大约 15 分钟……第一个问题：Q1`。
2. 短答（<45 字）→ 先追问过程，不换题。
3. 压力面 + 答案含数字 → 用 `pressureMoves` 质疑数字/归因。
4. 压力面 + 多个限定词 → 「这句话里有两个『可能』……给我一个能核对的对照」。
5. 普通模式同一题最多追问 2 次，然后进入下一题，并引用上一答片段。
6. 轮次 = `floor(回答序号 / 3) + 1`，避免 UI 一开始就显示「第 2 题」。

实时评分 `liveScoresFromAnswers`：逻辑 = 68 + 证据奖励 + 结构词奖励 + 长度奖励（clamp 52–92），清晰度基线混合，稳定性按限定词/短答扣分。它是「过程反馈」，不是最终结论；最终报告以完整转写重新评测。

## 5. SSE 协议

`POST /api/simulation/sessions/[id]/turn`

```text
event: start
data: {"round":1}

event: delta
data: {"text":"这个提升里，"}

event: done
data: {"text":"...","scores":{"logic":72,...},"hint":"...","round":1,"isFollowUp":true}
```

实现：ReadableStream + `text/event-stream`，每 6 字 22ms 输出；客户端逐段渲染，失败回滚到上一条。原生 SSE 不引入额外依赖。

## 6. RAG

- 切块：300–500 字，重叠 70 字；按段落打包，长段切句。
- 向量：无 Key 时 256 维确定性 hash（中文单字 + 双字 + 英文词 + 词对），L2 归一化。
- 检索：`0.55 * cosine + 0.45 * keyword`；同时检索 NoteChunk 与 Concept（标题/oneLiner/正文前 360 字）。
- 回答：`buildExtractiveAnswer` 只重组资料原句，逐句 `[n]`；资料不足时明确说「你的资料里没有直接回答」，不补写。
- 引用：笔记显示「你的笔记《…》」，概念显示「概念卡「…」」；点击回跳。
- 有 Key 时可替换 embedding；接口保持不变。

## 7. 英语

- 词汇：SM-2，quality 0/3/5；`lib/srs.ts` 纯函数，单测覆盖。
- 跟读：词级 LCS 重合 + 时长惩罚 → accuracy/stress/fluency/overall；音素分按整句比例微调。
- 明确声明：**不是声学发音评测**，是基于转写与时长的一致性评分；音素提示是教学建议，不是医学/语音学结论。

## 8. 安全与诚实（Guardian）

- 不提供心理诊断、医疗建议、招聘录用结论。
- 不伪造书籍原文；概念卡引用作者/作品，转述处标明「通俗转述」。
- 不承诺「7 天逆袭」「保证通过」。
- 所有 AI 输出 Zod 校验；校验失败回退确定性结果。
- 报告页固定免责声明：「本报告由确定性 mock 规则生成，仅用于表达训练，不构成真实招聘/测评结论。」
- 录音默认不落盘；导出学习记录不含音频。

## 9. 版本与可观测

- `Evaluation.version = "mock-eval-v1"`；模型结果 `model` 字段记录实际模型。
- `AiCallLog` 预留 agent/provider/model/latency/tokens/status/error，可在真实模式接入。
- 提示词集中在 `lib/ai/agents.ts`，按 Agent 命名，便于审阅与迭代。

## 10. 为什么不用「让模型直接打分」

1. 同一段话换模型/温度会变分，无法做前后对比。
2. 用户会怀疑「分数是编的」；确定性指标能指出「第 12 秒停了 14 秒」。
3. 评测要可单测、可回归；模型只做它擅长的解释与改写。
