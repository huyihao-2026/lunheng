# 论衡 · 赛题要求 → 实现证据（当前版）

> 同步日期：2026-12-24 · 当前版本 V13。  
> 本页是速查入口；**逐项评分、自评与未覆盖项**以 [submission/REVIEW_MAPPING.md](submission/REVIEW_MAPPING.md) 为准。旧 V7 版本已由 Git 历史保留，不再代表当前实现。

## 1. 当前事实

| 项目 | 当前值 | 证据入口 |
|---|---|---|
| 一级页面 | 今日 / 训练 / 模拟 / 英语 / 知识库 / 排行（移动端 6 项） | `components/shell/nav-config.ts`、`app-header.tsx` |
| 概念库 | 360 个；7 类（52/52/52/52/52/50/50）；60 张深读 + 300 张速览 | `prisma/seed-data/concepts-*.ts` |
| 英语 | 120 词（CET4/CET6 各 60）；组大小 5–50 自定义 | `prisma/seed-data/words.ts`、`lib/queries/english.ts` |
| 模拟 / 话题 | 8 个面试场景；30 个随机话题 | `prisma/seed-data/scenarios.ts`、`topics.ts` |
| 演示数据 | 20 位演示学员；演示账号独立标注 `isDemo=true`；真实榜过滤 | `prisma/seed.ts`、`lib/queries/leaderboard.ts` |
| AI 能力 | 7 Agent（Curator / Coach / Interviewer / Judge / Tutor / Librarian / Guardian）+ 确定性评分 | `lib/ai/agents.ts`、`lib/evaluation/evaluate.ts` |
| 测试 | Vitest 66（9 文件）；Playwright 16（5 文件）；生产构建通过 | `docs/TEST_PLAN.md` |
| 在线演示 | <https://lunhengspeech.xyz>（本机 Docker + 香港 VPS Caddy + SSH 隧道） | `docs/VPS_TUNNEL_DEPLOY.md` |

## 2. 评分维度速查

| 维度 | 可核验的实现 | 主要证据 |
|---|---|---|
| AI 技术深度 | 7 Agent 分工、Zod 校验与 Guardian、全链路规则回退；确定性评分与模型解释分层；流式 ASR 的 VAD/分片/OpenCC/去重；轻量 RAG 引用与拒答；候选人档案驱动的 4 轮面试 | `lib/ai/`、`lib/evaluation/`、`lib/asr/`、`lib/rag/`、`lib/simulation/`、`docs/submission/REVIEW_MAPPING.md` |
| 创新性 | “读 → 讲 → 复盘”闭环；白话导入 + 严肃概念；ASR 工程化质量门；面试从“通用题库”改为“看档案追问”；新用户 0 数据隔离 | 技术文档 §8；`tests/unit/asr.test.ts`、`tests/unit/agents.test.ts` |
| 前端与交互 | 纯白默认 + 10 套主题；单列全宽主题面板；移动端首屏主操作、底部操作条、安全区；保存反馈与 pending 状态 | `components/theme/`、`features/profile/`、`features/training/`、`app/(app)/settings/` |
| 实用性与完成度 | 六个一级页面、统一报告、英语 CET4/6、知识库、真实/演示榜隔离；无 Key 完整演示 | `app/(app)/`、`lib/queries/`、`tests/e2e/` |
| 社会价值与商业潜力 | 低压力表达训练、可复现评分、面向高校表达训练/求职面试/英语口语的延展路径 | 技术文档 §9、§10；`docs/submission/REVIEW_MAPPING.md` |
| 工程与交付 | strict TS、单元/E2E、生产构建、Docker、VPS 隧道；文档与团队模板 | `package.json`、`Dockerfile`、`docs/submission/` |
| 诚实边界 | MCP/Function Calling、视觉多模态、商业验证尚未实现，统一在评审映射中标注为未覆盖 | `docs/submission/REVIEW_MAPPING.md`、技术文档 §11 |

## 3. 现场演示入口

1. **今日**：今日概念 → 15 分钟精讲 → 3–5 分钟复述 → 报告。
2. **模拟**：选择压力面 → 查看候选人档案/公司/岗位 → 4 轮追问 → 报告。
3. **英语 / 知识库**：词汇复习或跟读；笔记导入与 Librarian 引用问答。

完整脚本见 [submission/DEMO_SCRIPT.md](submission/DEMO_SCRIPT.md)。
