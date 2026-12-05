# 论衡 · 赛题要求 → 实现证据

> 用途：评审现场快速定位「要求在哪、怎么验证」。路径均相对仓库根目录。

## 1. 产品与信息架构

| 要求 | 实现 | 证据 |
|---|---|---|
| 六个一级页面：练习/训练/模拟/英语/知识库/排行 | 顶部悬浮导航 + 移动底部 tab | `components/shell/nav-config.ts`、`components/shell/app-header.tsx` |
| 头像进入资料，不占一级导航 | 头像菜单 → `/profile` | `app-header.tsx` |
| 练习首页 15 分钟闭环 | 今日概念 + 三段说明 + 周/连续/指标 | `app/(app)/practice/page.tsx`、`lib/queries/practice.ts` |
| 训练含概念精讲与随机话题两个 tab | `/training` 与 `/training/topic` | `components/shell/training-tabs.tsx` |
| 随机话题归训练，不归模拟 | 导航高亮训练；模拟只有面试 | `app/(app)/training/topic/page.tsx`、`app/(app)/simulation/page.tsx` |
| 统一报告 `/sessions/[id]` | 概念/话题/面试三种分支 | `app/(app)/sessions/[id]/page.tsx`、`features/simulation/simulation-report.tsx` |
| `/dashboard` 重定向 `/practice` | 已实现 | `app/(app)/dashboard/page.tsx` |

## 2. AI 能力

| 要求 | 实现 | 证据 |
|---|---|---|
| 7 Agent + HeadCoach | 角色提示、职责表、规则实现 | `lib/ai/agents.ts`、`docs/AI_DESIGN.md` |
| 零密钥可完整演示 | `AI_MOCK=auto`，确定性 mock | `lib/ai/provider.ts`、`lib/evaluation/evaluate.ts` |
| 有 Key 真实模型 | OpenAI 兼容 + Zod + 回退 | `lib/ai/provider.ts`、`enhanceEvaluation` |
| 确定性指标 | 停顿≥1.2s、语速、口头禅、重复、词汇多样性、结构 | `lib/evaluation/evaluate.ts` |
| Evaluation 六维 | structure/argument/diction/fluency/logic/stability | `lib/evaluation/types.ts` |
| 面试追问/压力面/实时评分 | 引擎 + SSE + 三栏房间 | `lib/simulation/engine.ts`、`app/api/simulation/sessions/[id]/turn/route.ts` |
| RAG 300–500 字 / 70 重叠 / 0.55+0.45 / 引用 | 切块、混合检索、抽取式回答 | `lib/rag/chunk.ts`、`lib/rag/retrieve.ts` |
| SM-2 | 纯函数 + 单测 | `lib/srs.ts`、`features/english/actions.ts` |
| 所有 AI 输出 Zod 校验 | provider + actions + forms | `lib/ai/provider.ts`、`lib/validations/auth.ts` |

## 3. 内容规模

| 要求 | 实际 | 验证 |
|---|---|---|
| 128 概念（7 类 32/28/21/18/29/12/9） | 128；分类计数精确 | `pnpm db:seed` 输出 |
| 24 张 1200–2200 字精讲 | 24 张 1200–1492 字 | `prisma/seed-data/concepts-deep-*.ts` |
| 30 话题 | 30（0281–0310，难度 10/12/8） | `prisma/seed-data/topics.ts` |
| 8 面试场景 | 8（product-pressure 等） | `prisma/seed-data/scenarios.ts` |
| 100 词（A1–C2 各≥15） | 100（17/17/17/17/16/16） | `prisma/seed-data/words.ts` |
| 440 用户 + Demo 128 名 812 分 12 天 | 440；演示账号01 812/12/128 | `prisma/seed.ts` |
| 演示数据不伪造 | 页面/文档标注；报告免责声明 | `docs/CONTENT_SOURCES.md`、报告页 |

## 4. 设计与响应式

| 要求 | 实现 | 证据 |
|---|---|---|
| 暖纸、玻璃卡、橙 CTA、sage | Token 化 | `tailwind.config.ts`、`app/globals.css` |
| 字体：Noto Serif SC / Noto Sans SC / Inter / Mono | 自托管 + 字体栈 | `public/fonts/`、`globals.css` |
| 桌面悬浮圆角导航 + 激活橙点 | 已实现 | `app-header.tsx` |
| 1440/1024/768/390 | 截图 + 修复 | `shots/resp-*`、`scripts/responsive-shot.mjs` |
| 可访问 | skip link、aria、focus、reduced-motion | `app/layout.tsx`、`globals.css` |
| 不整页截图/水印/紫色渐变 | 无 | 全仓样式 |

## 5. 工程与质量

| 要求 | 实现 | 证据 |
|---|---|---|
| TS strict、禁 any | tsconfig + ESLint | `tsconfig.json`、`.eslintrc.json` |
| 零密钥 / 密钥只在服务端 | env + provider | `.env.example`、`lib/ai/provider.ts` |
| 音频默认不落盘 | 内存 audioUrl + 只存转写 | `features/training/use-recorder.ts` |
| 中文优先 | 全界面中文 | 全仓 |
| 可部署 | Dockerfile / compose | `Dockerfile`、`docker-compose.yml` |
| 测试 | Vitest 19 + Playwright 2 | `tests/`、`docs/TEST_PLAN.md` |
| 文档 | UI/架构/AI/API/测试/演示/决策/内容/进度 | `docs/` |

## 6. 评分维度对应

| 维度 | 论衡的答案 |
|---|---|
| **产品完成度** | 六个一级页面全部可交互；训练/话题/模拟/英语/知识库/排行/资料闭环；空态、错误态、Demo 账号齐全 |
| **AI 深度** | 不是单点套壳：7 Agent 职责、确定性评测、RAG 引用、SSE 追问、Guardian、Zod 回退 |
| **技术质量** | strict TS、server-only 边界、事务、归属校验、单测/E2E、生产 build |
| **设计还原** | 10 张参考图逐页拆解，01/05 图面错误按文字修正；截图比对表 |
| **表达与叙事** | 「不是多练，而是练对」；分数可复现；每次只改一件事 |
| **诚实与边界** | 合成数据标注、非声学评分声明、无 Key 演示、录音不落盘 |

## 7. 现场三条演示路径

1. **深度**：练习 → 精讲 → 复述（文字）→ 报告 → 存入知识库。
2. **AI**：模拟 → 带数字回答 → SSE 追问 → 面试报告（雷达/逐轮）。
3. **知识**：导入笔记 → 提问 → 引用回跳 → 自建概念。

每条 3 分钟内可完成；完整脚本见 `docs/DEMO_SCRIPT.md`。
