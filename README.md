# 论衡 Lunheng

> 不是多练，而是练对。一个把「读一个概念 → 合上笔记 → 用自己的话讲一遍 → 逐句复盘」做成 15 分钟闭环的 AI 逻辑表达训练场。

论衡面向大学生与求职者：用 128 个政治哲学 / 逻辑 / 经济 / 心理 / 社会 / 语言 / 英语概念作为「思考的把手」，通过**精讲、复述、复盘**三段式训练，把「脑子里好像懂」变成「嘴上说得清」。

- 竞赛：传智杯国赛 · 应用赛道
- 技术：Next.js 15 App Router + React 19 + TypeScript strict + Tailwind 3.4 + Prisma 6 / SQLite
- 原则：**零密钥可完整演示**；有 Key 时走真实模型；录音默认不落盘、不上传

---

## 一、五分钟跑起来

```bash
# 1. 安装（Node 20+，pnpm 9+）
pnpm install

# 2. 环境变量
cp .env.example .env
# 本地开发无需任何 API Key；AI_MOCK=auto 会自动使用确定性 mock

# 3. 建库 + 种子
pnpm exec prisma generate
pnpm exec prisma db push
pnpm db:seed

# 4. 启动
pnpm dev
```

打开 <http://localhost:3000>，点击「进入演示账号」，或：

- 邮箱：`demo@lunheng.app`
- 密码：`Lunheng2026!`

演示账号「陈屿」：Lv.7、连续 12 天、812 分、排行榜第 128 名，含 12 条历史训练 / 模拟记录、4 篇笔记、120 词词书、24 枚徽章中的 7 枚。演示赛季的 440 位学员只对演示账号可见。

> `pnpm db:seed` 只重置官方内容与 Demo 账号；`pnpm db:seed:demo` 额外生成 440 位演示学员，用于复现参考图的排行榜。两者都会清空并重建学习记录。

## 一点五、V2：墨白玻璃与真实空态

V2 在不重写功能的前提下完成五件事：

1. **默认「墨白」主题**：暖灰纸感 + 深墨主按钮，不再默认橙色 CTA；玻璃卡片有 1px 亮边、内侧高光与柔外阴影。
2. **10 套主题**：墨白 / 暖砂 / 冷月 / 竹影 / 疏雨 / 朱砂 / 空山 / 远山 / 花窗 / 素玻；支持跟随时间、每次刷新随机、本地上传底图（只存 IndexedDB）。
3. **英语改 CET4 / CET6 词书**：目标级别、组大小 5–50、组数自动、今日已学按当天 Review 去重；新用户第 1 组、0 已学、0 记忆保持。
4. **新用户不再有假数据**：排行未上榜、知识库本周新增 0 / 图谱空态、练习暂无趋势、英语弱词空态；所有「+6%」「79 分」「440 人」都从真实记录派生。
5. **模拟与知识库主内容单列**：1440 宽下更长的 persona / 概念行可读，390 下自动堆叠。

主题切换器在顶栏「连续天数」右侧；默认 mono，刷新不闪。详见 [V2_AUDIT.md](docs/V2_AUDIT.md)、[V2_DECISIONS.md](docs/V2_DECISIONS.md) 与 [DATA.md](docs/DATA.md)。

## 二、能体验什么

| 模块 | 路由 | 关键体验 |
|---|---|---|
| 练习首页 | `/practice` | 今日概念、15 分钟三段说明、周进度、连续打卡、近 7 天表达指标 |
| 训练入口 | `/training` | 24 篇深度精讲 + 104 张速览卡、分类筛选、待复习、随机话题入口 |
| 概念训练 | `/training/[conceptId]` | 15 分钟精讲 → 笔记自动保存 → 3–5 分钟复述（录音/文字）→ 生成报告 |
| 随机话题 | `/training/topic` | 30 秒准备 + 3 分钟陈述、四格表达脚手架、边讲边点亮、AI 观察 |
| 模拟面试 | `/simulation` | 8 个场景、3 轮追问、压力面打断、SSE 流式回复、实时评分、面试复盘 |
| 英语词汇 | `/english/vocabulary` | 20 词/组、三档自评 + SM-2、记忆保持、易错词、当堂小测 |
| 英语跟读 | `/english/shadowing` | 12 句、音素诊断、中式表达修正、重音波形、跟读评分 |
| 知识库 | `/knowledge` | 128 概念、分类/排序、概念图谱、RAG 问答（带引用）、笔记导入、自建概念 |
| 排行榜 | `/leaderboard` | 全量/好友/同水平、TOP8 + 我的附近、连续打卡、周对比、AI 观察 |
| 个人资料 | `/profile` | 基本信息、学习设置、徽章、导出学习记录 |
| 复盘报告 | `/sessions/[id]` | 概念/话题/面试三套报告：分数、四维、问题清单、逐句改写、下次只改一件事 |

## 三、AI 与「零密钥」

- `AI_MOCK=auto`（默认）：无 Key 时全部走**确定性规则**，同一份转写得到同一份分数，方便演示与回归。
- 有 `AI_API_KEY` 时：7 个 Agent（Curator / Coach / Interviewer / Judge / Tutor / Librarian / Guardian）+ HeadCoach 走 OpenAI 兼容服务端调用；密钥只在服务端，不进入浏览器。
- 评测的「确定性指标」永远本地计算：停顿 ≥1.2s、语速、口头禅、n-gram 重复、词汇多样性、结构标注；模型只负责解释与改写，不负责改分。
- 模拟面试通过原生 SSE 流式返回；知识库 RAG 使用 0.55 向量 + 0.45 关键词混合检索，答案只重组资料原句并附 `[n]` 引用。
- 录音只存在页面内存，刷新即丢弃；数据库只保存转写文字与指标。

详见 [AI_DESIGN.md](docs/AI_DESIGN.md)。

## 四、工程命令

```bash
pnpm dev            # 开发
pnpm build          # prisma generate + next build
pnpm start          # 生产启动（需先 build）
pnpm typecheck      # tsc --noEmit
pnpm lint           # next lint
pnpm test           # Vitest 单元测试（19 项）
pnpm test:e2e       # Playwright 冒烟测试（2 条，使用本机 Chrome）
pnpm db:seed        # 官方内容 + Demo 账号
pnpm db:seed:demo   # 官方内容 + 440 位演示赛季学员
pnpm db:reset       # prisma migrate reset（会清库）
```

字体已自托管到 `public/fonts/`，**生产构建不访问 Google Fonts**。

### Docker

```bash
docker compose build
docker compose up -d
docker compose exec app pnpm db:seed   # 首次运行，写入演示数据
```

访问 <http://localhost:3000>。数据库在 `lunheng-data` volume；`AUTH_SECRET` 请通过 `.env` 覆盖为随机值。

## 五、测试与验收

- 单元测试：`tests/unit/*.test.ts`，覆盖确定性评测、RAG 切块、SM-2、跟读评分、表单校验。
- E2E：`tests/e2e/*.spec.ts`，演示账号登录 → 练习 → 报告 → 模拟 → 知识库 → 排行 → 资料、未登录拦截，以及 V2 新用户空态、主题持久化、390 无横向滚动。
- 当前结果：`19 passed` / `5 passed`。样式截图在 `shots/`，逐页比对记录见 [UI_REFERENCE.md](docs/UI_REFERENCE.md)。

## 六、目录

```
app/                 App Router 页面与 API
  (app)/             登录后的六个一级页面 + 训练/模拟/报告
  (auth)/            登录 / 注册 / onboarding
components/          UI 基元、导航、Logo、Avatar
features/            按领域组织的交互与 server actions
lib/                 db / auth / evaluation / rag / simulation / queries / srs
prisma/              schema + seed + seed-data（128 概念等）
tests/               单元 + E2E
docs/                设计、架构、AI、API、测试、演示、决策、内容来源、竞赛映射
public/fonts/        自托管 Noto Serif SC / Noto Sans SC
public/themes/       6 张主题底图（JPG + WebP + 缩略图）
```

## 七、文档

- [UI_REFERENCE.md](docs/UI_REFERENCE.md) — 10 张参考图逐页拆解与截图比对
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) — 架构、路由、数据流、安全、部署
- [AI_DESIGN.md](docs/AI_DESIGN.md) — 7 Agent、评测、RAG、SSE、Guardian
- [API.md](docs/API.md) — API 与 Server Actions
- [TEST_PLAN.md](docs/TEST_PLAN.md) — 测试矩阵与结果
- [DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) — 8 分钟演示脚本
- [DECISIONS.md](docs/DECISIONS.md) — 关键取舍
- [CONTENT_SOURCES.md](docs/CONTENT_SOURCES.md) — 内容来源与编校规则
- [COMPETITION_MAPPING.md](docs/COMPETITION_MAPPING.md) — 赛题要求 → 实现证据
- [PROGRESS.md](docs/PROGRESS.md) — 里程碑与已知边界
- [V2_AUDIT.md](docs/V2_AUDIT.md) — V2 审计、改造记录与验收
- [V2_DECISIONS.md](docs/V2_DECISIONS.md) — 主题/数据/空态的关键取舍
- [DATA.md](docs/DATA.md) — 官方内容、演示赛季与重置方式

## 八、边界与声明

- 演示数据中的用户、分数、排行榜均为**合成数据**，不代表真实学习效果。
- 口语评分是「转写文本 + 时长 + 规则」的演示实现，不是声学发音评测；报告内已明确标注。
- 概念精讲是编辑性转述，引用均标注作者/作品，不伪造原文；详见 CONTENT_SOURCES。
- 本项目不是心理诊断、招聘决策或学术成绩工具。

---

论衡 · LOGIC & SPEECH · 2026
