# 官方概念库（V4，360 条）

## 1. 规模

| 分类 | 目标 | 实际 |
|---|---|---|
| 政治哲学 | 52 | 52 |
| 逻辑与论证 | 52 | 52 |
| 经济学 | 52 | 52 |
| 心理学 | 52 | 52 |
| 英语表达 | 52 | 52 |
| 语言学 | 50 | 50 |
| 社会学 | 50 | 50 |
| **合计** | **360** | **360** |

- 深度精讲：**60**（每类 8–9 条，正文 1200 字量级）。
- 速览卡：**300**（定义 80–140、例子 50–100、误解 40–80、问题、来源）。
- 每个概念：`slug` / `title` / `titleEn` / domain(s) / difficulty / depth / oneLiner / content / sources / tags。
- 来源只用真实书目/论文/课程，不写空来源，不用 Lorem/TODO。

## 2. 文件结构

```text
prisma/seed-data/concepts/
  politics.ts      25（5 deep + 20 brief）
  logic.ts         28（6 deep + 22 brief）
  economics.ts     34（5 deep + 29 brief）
  psychology.ts    36（6 deep + 30 brief）
  english.ts       27（4 deep + 23 brief）
  linguistics.ts   40（6 deep + 34 brief）
  sociology.ts     42（5 deep + 37 brief）
  index.ts         additionalConcepts = 232
```

原 128 条仍在 `prisma/seed-data/concepts-*.ts`，seed 合并为 360。

## 3. 种子与校验

- `prisma/seed.ts`：
  - 合并原 128 + `additionalConcepts`，按 `slug` 去重；
  - 校验 `total=360`、`deep>=60`、7 类计数、`sources.length>0`、title 唯一；
  - `TARGET_DOMAIN_COUNTS` 52/52/52/52/52/50/50，多标签计数按标签累加；
  - `createMany` 一次性写入，保持旧 id；重复 seed 前会清空。
- `scripts/check-concepts.ts` 输出：

```text
concepts total=360 deep=60 uniqueSlugs=360 uniqueTitles=360 missingSources=0
domain counts: 政治哲学52 逻辑与论证52 经济学52 心理学52 英语表达52 语言学50 社会学50
ok=true
```

## 4. 内容规范

- Deep：`definition` 300–500 字、`why`、3 个 `sections`、`quote`、`example`、`counter`、`misconception`、`prompts[3]`、`related[3]`、`sources[1–2]`。
- Brief：`definition` 80–140、`oneLiner`、`sentence`、`oneExample`（≤20）、`oneCounter`（≤20）、`misconception`、`prompts[3]`、`related[3]`、`sources[1–2]`。
- 不复制标题、不换皮重复；同一概念只出现一次。
- 新批次内容由 7 个 subagent 分域生成，统一类型 `ConceptSeed`，`tsc --strict` 通过。

## 5. UI 与查询

- `/knowledge` 标题显示 `concepts.length`（360）、已内化、平均掌握、本周新增。
- 首屏 60 条，滚动/搜索走服务端分页；`q`、`domain`、`sort` 参数保留。
- 客户端搜索只过滤已加载；新概念进入详情后创建 `ConceptProgress`。
- 训练入口：60 篇深度 + 300 速览；每日推荐/复习从全部 360 中按 mastery/due 取。
- 图谱：只取当前用户练过的前 40 个概念；新用户空态。
- Demo 仍有 36 条练习进度，其余为 0；排行/统计从真实 `ConceptProgress` 读取。

## 6. 验收

- DB：`concepts 360`、`deep 60`、分类精确。
- 抽 10 条 brief 检查来源/定义/例子非空；抽 5 条 deep 检查正文长度与结构。
- 知识库 360、搜索新增概念可进详情、构建 19/19、首屏未明显变慢。
- 截图：`shots/v4-acceptance/knowledge-1440.png`、`knowledge-390.png`。

## 7. 已知边界

- 360 条为 AI 辅助撰写 + 人工结构校验，学术表述仍建议按引用复核。
- 分类允许一个概念属于多个 domain，因此分类计数之和可大于 360。
- 速览卡为 300 条，不等于「360 篇精讲」；UI 文案已区分 60 深读 / 300 速览。
