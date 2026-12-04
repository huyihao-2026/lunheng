# 论衡 · 进度与验收状态

> 更新时间：2026-12-04（Asia/Shanghai）
> 状态：M0–M6 完成（Docker 未实跑，已在边界说明）

## 1. 里程碑

| 里程碑 | 内容 | 状态 | 证据 |
|---|---|---|---|
| M0 | 工程、设计系统、导航、认证、Prisma、Demo seed、AI provider | ✅ | `pnpm build`；`/login`；seed 计数 |
| M1 | 练习首页、精讲、笔记、复述、评测、报告 | ✅ | `/practice`、`/training/procedural-justice`、`/sessions/s_demo_report` |
| M2 | 训练入口、随机话题、模拟面试、SSE、三种报告 | ✅ | `/training`、`/training/topic`、`/simulation`、`/sessions/[id]` |
| M3 | 知识库、RAG、引用、笔记导入、自建概念 | ✅ | `/knowledge`、`/knowledge/import`、`/knowledge/new` |
| M4 | 英语词汇、SM-2、跟读、音素/中式修正 | ✅ | `/english/vocabulary`、`/english/shadowing` |
| M5 | 排行榜、资料、徽章、导出、onboarding | ✅ | `/leaderboard`、`/profile`、`/onboarding` |
| M6 | 测试、Docker、文档、响应式、最终验收 | ✅* | 19 单测 + 2 E2E + 18/18 build + 响应式；Docker 未实跑 |

## 2. 关键数字

- 概念 128；深度 24；速览 104；话题 30；场景 8；词 100；用户 440。
- Demo 陈屿：Lv.7、812 分、第 128 名、连续 12 天、7/24 徽章、12 条训练/模拟记录。
- 报告样例：82 / B+；四维 86/88/74/80；停顿 14；就是×17；236 字/分；与上次 +6。
- 话题报告：81 / B；84/71/90/80。
- 模拟报告：71 / C+；雷达五项；逐轮追问；同场景再面。
- 构建：18/18 静态页面；BUILD_ID `HBhyOdNiKrPy6roj2RlH3`（本次验收构建）。
- 测试：Vitest 19 passed；Playwright 2 passed（15.8s）。

## 3. 已验收清单

- [x] 零 Key 注册 → onboarding → 练习 → 精讲 → 复述（文字）→ 报告。
- [x] 报告「存入知识库」→ 知识库可见 → 提问命中引用。
- [x] 话题 30 秒准备 / 3 分钟 / 报告；不计连续。
- [x] 模拟 SSE 追问 / 实时评分 / 结束 → 面试报告。
- [x] 英语词汇 SM-2 / 小测；跟读文字输入 → 评分。
- [x] 知识库导入笔记、切块、自建概念。
- [x] 排行全部/好友/同水平；资料修改；导出 JSON。
- [x] 未登录拦截；报告 404；导出 Markdown。
- [x] 生产 build + start；字体自托管，不访问 Google。
- [x] 1440/1024/768/390 截图；1024 导航不竖排。

## 4. 截图索引（`shots/`）

| 页面 | 文件 |
|---|---|
| 落地页 | `landing.png`、`landing-prod.png` |
| 登录 | `login.png` |
| 练习 | `practice.png`、`practice-2.png`、`resp-practice-{390,768,1024}.png` |
| 训练入口 | `training-index.png` |
| 精讲 | `training-read.png` |
| 复述 | `training-record.png` |
| 概念报告 | `report.png`、`report-new.png` |
| 话题 | `topic-preview.png`、`topic-report.png` |
| 模拟 | `simulation-setup.png`、`simulation-room.png`、`simulation-room-2.png`、`simulation-report.png` |
| 英语 | `english-vocabulary.png`、`english-shadowing.png`、`english-shadowing-score.png` |
| 知识库 | `knowledge.png`、`knowledge-detail.png`、`knowledge-ask.png`、`knowledge-import.png`、`knowledge-new.png`、`knowledge-note-detail.png`、`knowledge-note-ask.png`、`knowledge-custom.png` |
| 排行 | `leaderboard.png`、`resp-leaderboard-390.png` |
| 资料 | `profile.png` |
| onboarding | `onboarding-1/2/3.png` |

## 5. 已知问题与边界

| 问题 | 影响 | 处理 |
|---|---|---|
| `pnpm` 包装命令 exit 1（ignored builds） | 输出仍成功，易误判 | README/TEST_PLAN 说明；以内部命令输出为准 |
| Docker 未本机实跑 | 不能声称容器已验证 | Dockerfile 按普通 build 编写；文档明确待复验 |
| 真实麦克风未自动化 | E2E 用文字输入 | 录音链路需真机 Chrome 手工验证 |
| 跟读评分为文本/时长近似 | 不是声学评分 | UI 与文档明示 |
| RAG mock embedding 语义弱 | 长笔记召回依赖关键词 | 有 Key 可替换 embedding |
| 排行分数为 seed 设定 | 不是实时加权计算 | 文案/文档标注演示数据 |
| 练习首页「今日只练」CTA 在当天已完成时仍可再练 | 产品允许重练，但与「只练一次」略冲突 | 可改为「再练一次」；当前不阻塞 |
| 报告页较长，1600×1000 需滚动 | 视觉验收接受 | 关键信息首屏；细节下滚 |

## 6. 下一步（若有更多时间）

1. Docker 实跑 + 截图；`docker compose exec app pnpm db:seed`。
2. 真机麦克风/移动端安全区验证；push-to-talk。
3. 真实模型链路：接入一个 Key 跑 Judge/Interviewer，记录 `AiCallLog`。
4. 排行榜改为实时「连续×质量」加权，seed 只保留演示基线。
5. 知识库 embedding 升级为真实向量；保留 0.55/0.45 混合。
6. 报告页拆分组件、减少首屏高度；深色模式（当前明确不做）。
