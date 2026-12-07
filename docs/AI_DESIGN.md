# 论衡 · AI 设计（V7）

> 核心主张：**分数由确定性指标决定，模型负责解释、改写、追问与选题；任何模型失败都回退到规则结果。**  
> V7 已把 7 个 Agent 全部接入真实 DeepSeek（有 Key 时），并在页面标明 `AI / 规则 / 规则回退`。

## 1. 三层架构

```
页面 / Server Action / Route Handler
        │
        ▼
HeadCoach（流程编排，不是第 8 个模型角色）
        │
        ▼
runAgent(agent, schema, mock, userKey) ──► Guardian（除自身外）
        │
        ├─ 无 Key / AI_MOCK=1 → mock
        ├─ 有 Key → DeepSeek JSON + Zod
        └─ 超时、非法 JSON、Zod 失败、Guardian 拒绝 → mock-fallback
```

- **一条统一入口**：`lib/ai/run-agent.ts`，业务模块只描述 `system`、`user`、`schema`、`mock`。
- **同一模型、不同角色**：默认 `deepseek-chat`，通过 system prompt、temperature、maxTokens、schema 区分；不拆成 7 个独立服务。
- **确定性优先**：Judge 不改分数；Interviewer 不替用户回答；Librarian 只引用给定资料。
- **诚实标识**：`provider=openai` 显示「AI」；`mock` 显示「规则」；`mock-fallback` 显示「规则回退」并提示内容没有丢。

## 2. 7 个 Agent

| Agent | 真实入口 | 模型职责 | 失败回退 |
|---|---|---|---|
| **Curator** | `app/(app)/practice/page.tsx` → `lib/ai/curator.ts` | 从候选概念中选今日一题，并给一句理由 | 候选列表首个（到期/低掌握优先） |
| **Coach** | `app/(app)/training/[conceptId]/page.tsx` → `lib/ai/coach.ts` | 今日提醒、一个例子、一个追问 | 概念卡静态提示 |
| **Interviewer** | `POST /api/simulation/sessions/[id]/turn` → `lib/ai/interviewer.ts` | 根据上一答生成一个追问，压力面可质疑数字 | `nextInterviewerReply` 规则追问 |
| **Judge** | `features/training/actions.ts` → `lib/ai/judge.ts` | 只改 summary / nextAction / rewrite | 确定性 Evaluation |
| **Tutor** | `POST /api/english/tutor` → `lib/ai/tutor.ts` | ≤3 条跟读修正 + 一条发音提示 + 更顺一句 | 句子库音素提示与 fixes |
| **Librarian** | `POST /api/knowledge/ask` → `lib/ai/librarian.ts` | 基于检索资料综合回答，返回 citationIndexes | `buildExtractiveAnswer` 抽取式 |
| **Guardian** | `runAgent` 内自动调用 | 拦截心理诊断、招聘结论、伪造引用、绝对化承诺、泄 Key、攻击性 | 判定不安全/不可用 → mock-fallback |

### 2.1 输入输出 schema

- `lib/ai/schemas.ts` 定义 7 个 Zod schema；所有模型输出必须先通过业务 schema，再经 Guardian。
- `src` 侧的 citationIndexes 必须落在给定 sources 范围；越界视为失败并回退。
- Curator 的 slug 必须属于候选集合；否则回退规则候选。

## 3. 调用与回退

`runAgent` 的行为：

1. 无 `AI_API_KEY` 或 `AI_MOCK=1` → 直接执行 `mock()`，`provider=mock`，不发网络请求。
2. 有 Key → `generateJson` 调 `{AI_BASE_URL}/chat/completions`，`response_format=json_object`，超时 20s（Guardian 12s），`maxRetries=0`。
3. 解析 JSON（兼容顶层 `content` 包装、Markdown 围栏）→ Zod。
4. 非 Guardian Agent → 再调用 Guardian；Guardian 不通过/失败 → 原始 `mock()`，`provider=mock-fallback`。
5. 成功结果写 5 分钟内存缓存（最多 120 条）；同一输入不重复计费。
6. 日志只记录 `agent/provider/model/latency/version/errorCode`，不含 Prompt、转写、Key。

## 4. Judge：分数不交给模型

- `lib/evaluation/evaluate.ts` 仍产出四维、六维、问题清单、逐句改写和 NEXT。
- Judge 只接收确定性摘要 + 指标 + 转写，输出：
  ```json
  { "summary": "...", "nextAction": "...", "rewrite": [{ "original": "...", "improved": "...", "note": "..." }] }
  ```
- 报告顶部固定说明：分数来自可解释的确定性指标；模型只负责解释与改写。
- `feedback.aiProvider` 记录本次 Judge 是 `openai` 还是 `mock-fallback`。

## 5. Interviewer：模型追问 + 规则兜底

- 开场仍由规则 `openingFor` 生成，保证每场都有稳定起点。
- 每次用户回答后：
  - 读取场景、岗位、历史问答、最近回答；
  - 要求模型一次只问一个问题，不做心理诊断、不给录用结论；
  - 失败时使用 `nextInterviewerReply`（短答追过程、数字追问对照、压力面打断）。
- SSE 协议：
  ```text
  data: {"type":"start","round":1,"isFollowUp":true,"provider":"openai"}
  data: {"type":"delta","text":"你说的 37%..."}
  data: {"type":"done","message":{...},"provider":"openai"}
  ```
- 页面显示 `AI / 规则回退 / 规则`；`session.traceJson` 记录 `engine/provider`。

## 6. Librarian：只基于资料回答

1. `retrieveKnowledge` 混合检索 0.55 向量 + 0.45 关键词，Top 5。
2. 先构造抽取式 fallback（保证永远有答案）。
3. 模型只接收给定 sources，输出 `answer` + `citationIndexes`。
4. 引用编号保留原始 source 序号；越界/空引用回退。
5. 无资料时回答「你的资料里没有直接回答」，不编造。
6. UI 明示「AI 综合」或「规则抽取」，并展示来源卡片。

## 7. Tutor：跟读修正，不是声学诊断

- 评分仍由 `scoreShadowing` 基于转写 + 时长计算，明确不是声学级评测。
- Tutor 输入：目标句、用户转写、accuracy/stress/fluency、句子音素提示。
- 输出：最多 3 条 `{phrase, issue, fix}` + 一条发音提示 + 更顺的一句。
- 失败回退句子库 `fixes` 与最低音素提示。
- 页面标注「AI」或「规则」，并保留「不是声学评分」说明。

## 8. Coach / Curator

- **Curator**：传入候选概念（slug/title/掌握度/到期/最近练习），只能从候选中选；返回 `conceptSlug/reason/focus`。页面显示选择理由。
- **Coach**：基于概念标题、定义、最近一次问题，输出 `brief/example/question`；不修改概念正文，不伪造引用。

## 9. 安全与诚实

- Guardian 固定检查：心理诊断、医疗建议、招聘录用结论、伪造引用、绝对化承诺、泄露密钥、攻击性内容。
- 不把模型输出直接写数据库：先 schema，再 Guardian，再业务逻辑。
- 录音默认不落盘；Key 只在服务端环境变量；客户端不接触 Key。
- UI 不展示完整 system prompt、Key、鉴权头。
- 所有 AI 失败都返回可用的规则结果，页面不白屏。

## 10. 可观测与测试

- `AiCallLog` 表保留；当前日志走结构化 `console.info`（agent/provider/model/latency/version）。
- 单测：
  - 7 个 Agent 配置/prompt/schema；
  - 无 Key → mock；
  - 模型 JSON 非法 → mock-fallback；
  - Guardian 拒绝 → mock-fallback；
  - provider label/notice 不泄密。
- 真实 smoke：`scripts/v7-agents-smoke.ts`，有 Key 时验证 5 个内容 Agent 返回 `openai`。
- UI 验证：`shots/v7-acceptance/`（Curator、Coach、Tutor、Librarian、Interviewer、Judge、Settings）。

## 11. 为什么不让模型直接打分

1. 换模型/温度会变分，无法做前后对比。
2. 用户需要知道「第 12 秒停了 14 秒」这类可核对证据。
3. 评测必须可单测、可回归；模型只做解释、改写、追问。
