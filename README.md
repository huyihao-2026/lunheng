# 论衡 Lunheng · AI 逻辑表达能力训练场

> **不是多练，而是练对。** 把一个概念读懂、合上笔记讲出来、再拿到逐句反馈——每天 15 分钟，形成“输入 → 表达 → 复盘”的闭环。

**2026 第九届传智杯全国大学生数字技术大赛 · 国赛 · AI WEB 网页开发挑战赛（团队赛）参赛作品**

[![Next.js](https://img.shields.io/badge/Next.js-15.5-111111)](https://nextjs.org/) [![React](https://img.shields.io/badge/React-19-111111)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6)](https://www.typescriptlang.org/) [![Tests](https://img.shields.io/badge/tests-75%20unit%20%2B%2016%20e2e%20%2B%203%20ASR-2f6f4f)](#测试与质量) [![Build](https://img.shields.io/badge/build-20%2F20-2f6f4f)](#测试与质量)

- **在线演示**：<https://lunhengspeech.xyz>
- **代码仓库**：<https://github.com/Huyihao-2026/lunheng>
- **演示账号**：`demo@lunheng.app` / `Lunheng2026!`（登录页/落地页也可点「直接体验演示账号」）
- **主技术文档（PDF，≤30 页）**：[docs/submission/TECHNICAL_DOC.pdf](docs/submission/TECHNICAL_DOC.pdf)
- **主技术文档（Markdown 版）**：[docs/submission/TECHNICAL_DOC.md](docs/submission/TECHNICAL_DOC.md)
- **国赛提交材料索引**：[docs/submission/README.md](docs/submission/README.md)
- **文档总索引（当前有效 / 历史记录）**：[docs/README.md](docs/README.md)

> 在线演示运行在**香港 VPS 原生环境**：Caddy 自动 HTTPS → Next.js standalone 应用（127.0.0.1:3001）→ 原生 faster-whisper ASR（127.0.0.1:8000），**不再依赖本机开机、Docker 或 SSH 隧道**。部署记录见 [VPS 原生部署](docs/VPS_NATIVE_DEPLOY.md)；旧的隧道方案保留为回滚与历史。评审专用测试账号即上方演示账号；新注册用户的所有学习数据从 0 开始。

---

## 一、项目解决什么问题

大学生常见的困境不是“没学过”，而是“脑子里好像懂，一开口就乱”：概念记成零散名词、表达缺少结构、停顿和口头禅没人统计、复盘只有一句“多练练”。

论衡把表达训练拆成可重复的三段闭环：

1. **读（15 分钟精讲）**：每天一个概念，先看白话解释，再读定义、机制、例子、反例、代价和常见误解；正式材料保持严肃、可核对。
2. **讲（3–5 分钟脱稿）**：合上笔记用自己的话讲。麦克风流式转写，实时计时；可切文字输入，不因设备问题阻断训练。
3. **复盘（自动生成报告）**：确定性指标给出停顿、口头禅、语速、结构、用词等证据；AI Judge 只负责把问题讲清、给出逐句改写和下一次只改的一件事。

围绕这条主线，产品提供六个入口：**今日、训练、模拟、英语、知识库、排行**。

## 二、核心能力

| 模块 | 用户看到什么 | 背后做了什么 |
|---|---|---|
| **今日 / 训练** | 今日概念、15 分钟精讲、3–5 分钟复述、报告；**先白话导入，再给严肃概念**，难词配可理解的例子 | 会话计时从 `startedAt` 计算，刷新/切页后继续；AudioWorklet + faster-whisper 流式转写；确定性四维/六维评分；Judge 有限改写 |
| **模拟面试** | 8 个场景、不同面试官档案、公司/岗位/候选人优势短板、4 轮追问、结束报告 | 面试官引擎按候选人档案与回答追问；SSE 流式；题目去重；4 轮后自然收尾；Guardian 审查输出；无 Key 时规则追问 |
| **英语** | CET-4 / CET-6 词书、每组词数自定义（5–50）、SM-2 复习、跟读、音素提示、中式表达修正 | 120 个四六级词；目标级别 CET4/CET6；组数自动计算；新用户今日已学/掌握/正确率从 0 开始；口语评分为规则估分，不是声学专业测评 |
| **知识库** | 360 个概念（60 个深读）、白话解释、分类/搜索/按掌握度排序、图谱空态、笔记导入与新建、RAG 问答 | 概念内容版本化；个人掌握度独立于官方内容；笔记切块 + 256 维轻量向量与关键词混合检索；Librarian 只依据给定资料并返回引用 |
| **排行 / 打卡** | 20 位演示学员、真实用户空榜、连续天数、本周对比 | 演示用户统一 `isDemo`，真实榜过滤；排名由连续天数 × 完成质量加权；新用户未练习时显示「未上榜」，不伪造名次 |
| **资料 / 设置** | 头像上传、昵称/学校/简介、目标级别、每日目标、提醒时间、每组词数、主题与底图、环境音 | 表单 `useFormStatus` 防重复/防转圈；`settingsJson` 安全解析 + 错误边界；10 套主题；本地底图只存 IndexedDB；纯白为默认 |

## 三、界面预览

| 今日练习（桌面） | 今日练习（手机） |
|---|---|
| ![今日练习](docs/submission/assets/01-practice-desktop.png) | ![手机端今日练习](docs/submission/assets/02-practice-mobile.png) |

| 表达复盘报告 | 模拟面试 |
|---|---|
| ![复盘报告](docs/submission/assets/03-review-report.png) | ![模拟面试](docs/submission/assets/04-simulation.png) |

## 四、系统架构

![论衡系统架构](docs/submission/assets/architecture.svg)

- **前端/服务端**：Next.js 15 App Router + React 19 + TypeScript strict + Tailwind CSS 3.4；页面以 Server Components 为主，写操作走 Server Actions，流式面试与 ASR/RAG 走 Route Handlers。
- **数据**：Prisma 6 + SQLite（演示/单机）；`Session / Turn / ConceptProgress / WordProgress / DailyStat / Note / Badge` 等表；演示数据与真实用户隔离。
- **AI**：OpenAI 兼容 SDK（默认 DeepSeek，可配置）→ `runAgent` 统一入口 → Zod 校验 → Guardian 安全审查 → 5 分钟缓存；无 Key / 超时 / 非法 JSON / 审查失败自动回退到确定性规则，UI 诚实标记 `AI / 规则 / 规则回退`。
- **7 个 Agent**：Curator（选题）、Coach（精讲提示）、Interviewer（追问）、Judge（复盘改写）、Tutor（口语修正）、Librarian（RAG 问答）、Guardian（安全审查）；应用层流程编排负责状态流转，不计入独立模型角色。
- **评分**：分数由确定性指标给出，模型不直接打分；证据（停顿、口头禅、语速、结构等）可复核。
- **ASR**：浏览器 16k PCM 采集 + 异步 VAD → `/api/asr` → 原生 faster-whisper small（VPS 127.0.0.1:8000）；约 4 秒分片、1.2 秒重叠并去重合并，短录音整段提交；简体/标点/提示词泄漏清理、静音与幻觉拦截；保留实时稿/整段稿/校正前对照，默认音频不落盘。另提供可选 `ASR_PROVIDER=sherpa`（Paraformer + 标点模型）配置，线上默认仍为 Whisper。
- **部署**：当前线上为香港 VPS 原生 Node + 原生 faster-whisper + Caddy HTTPS（见 [VPS 原生部署](docs/VPS_NATIVE_DEPLOY.md)）；`deploy/` 提供 systemd、Caddyfile、环境变量模板与历史 Docker/隧道方案；Cloudflare 配置作为历史保留。

更完整的设计取舍、数据流与限制见 [技术文档](docs/submission/TECHNICAL_DOC.md)。

## 五、快速开始

环境：Node.js 18.18+（推荐 20+；当前 VPS 为 18.19.1）、pnpm 9+（推荐 10+）、Git；如需本地 ASR/Docker：Docker Desktop。

```bash
# 1. 安装依赖
pnpm install

# 2. 环境变量（真实 .env 已被 .gitignore 忽略，不要提交）
# Windows PowerShell: Copy-Item .env.example .env
cp .env.example .env

# 3. 建库 + 种子（默认 360 概念 / 60 深读 / 120 词 / 8 场景 / 30 话题）
pnpm exec prisma generate
pnpm exec prisma db push
pnpm db:seed

# 4. 开发启动
pnpm dev
```

打开 <http://localhost:3000>，点「直接体验演示账号」，或使用 `demo@lunheng.app / Lunheng2026!`。

> `pnpm db:seed` 会重置官方内容与演示账号；`pnpm db:seed:demo` 额外生成 20 位演示学员用于榜单/徽章演示。**新注册用户不会继承演示数据。**

### 香港 VPS 原生部署（当前线上方式）

`deploy/vps-native/` 提供当前线上实际的 systemd、Caddyfile 与环境变量模板，完整记录见 [docs/VPS_NATIVE_DEPLOY.md](docs/VPS_NATIVE_DEPLOY.md)。

```text
浏览器 → https://lunhengspeech.xyz → Caddy(443)
       → 127.0.0.1:3001 lunheng-app.service（Next.js standalone）
       → 127.0.0.1:8000 lunheng-asr.service（faster-whisper small）
```

关键点：

- 应用使用 `output: "standalone"`，VPS 必须部署完整 `.next`（包含 `server.js`、static、chunks、manifest），不能只替换单个 route 或 chunk。
- ASR 使用 `/root/asr-model` 本地模型；`ASR_MODEL` 必须显式配置，否则应用会按默认 `whisper-1` 处理。
- Node 18 没有全局 `File`，`/api/asr` 已改为 duck typing 兼容。
- PyAV 必须 `<19`（当前 18.1.1），否则 faster-whisper 报 `metadata_errors`。

### 本地 Docker（含本地 ASR，开发/回滚用）

```bash
docker compose up -d --build
docker compose ps
# app: http://localhost:3000     asr: http://localhost:8000/v1
```

首次构建需要下载依赖与 `faster-whisper-small` 模型；模型体积较大，详见 [docs/ASR.md](docs/ASR.md)。音频默认只在浏览器内存，刷新即释放。

### 环境变量（摘要）

| 变量 | 作用 |
|---|---|
| `DATABASE_URL` | SQLite 路径，默认 `file:../data/app.db` |
| `AUTH_SECRET` | JWT 签名密钥，生产必须替换为随机值 |
| `AI_MOCK` | `auto`：有 Key 用真实模型，否则规则；`1`：强制规则；`0`：强制真实 |
| `AI_API_KEY` / `AI_BASE_URL` / `AI_MODEL_FAST` | DeepSeek 或任意 OpenAI 兼容服务（服务端专用） |
| `ASR_PROVIDER` | `whisper`（本地 faster-whisper）或 `workers-ai`（历史 Cloudflare 方案） |
| `WHISPER_BASE_URL` / `ASR_MODEL` | ASR 地址与模型名；VPS 原生为 `http://127.0.0.1:8000/v1` 与 `/root/asr-model`，Docker 内为 `http://asr:8000/v1` |
| `NEXT_PUBLIC_APP_URL` | 站点公开地址，用于 Cookie/回调等 |
| `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` | 演示账号（默认公开为赛事演示用） |

完整变量见 [.env.example](.env.example) 与 [deploy/env.example](deploy/env.example)。**任何真实 Key、数据库、日志、备份、上传音频均不得提交到 Git。**

## 六、测试与质量

```bash
pnpm typecheck                         # TypeScript strict
pnpm lint                              # ESLint
pnpm test                              # Vitest 单元/集成
pnpm build                             # 生产构建
BASE_URL=http://localhost:3000 pnpm exec playwright test -c playwright.prod.config.ts
```

当前版本（V18）验收结果：

| 检查 | 结果 |
|---|---|
| TypeScript `tsc --noEmit` | 通过 |
| Vitest | 11 个文件、**75 条通过** |
| Playwright 生产套件 | **16 条通过**；ASR 真实浏览器录音验收 **3 条通过**（主站 VPS 原生链路） |
| `next build` | 通过，20 个路由 |
| 线上服务 | `lunheng-app.service` + `lunheng-asr.service` active；主站 `/login` 200；ASR 20 秒中文音频全链路通过 |

> 已修复的真实问题包括：流式 ASR 静音幻觉、繁体/无标点转写、计时切页重置、概念偏难、面试官不结合候选人档案、英语测试固定数据、移动端首屏主操作、资料保存转圈/提示不消失等。详细缺陷记录与验收见 [docs/submission/TECHNICAL_DOC.md](docs/submission/TECHNICAL_DOC.md)、[docs/V12_AUDIT.md](docs/V12_AUDIT.md) 与 [docs/V11_AUDIT.md](docs/V11_AUDIT.md)。

## 七、项目结构

```text
app/                    Next.js 路由、页面、Server Actions 入口
  (app)/                登录后页面：今日、训练、模拟、英语、知识库、排行、资料、设置、报告
  (auth)/               登录、注册、首次引导
  api/                  ASR / 面试 SSE / 英语口语 / RAG 问答 / 头像 / 导出
components/             通用 UI、Shell、主题、环境音
features/               场景交互与 Server Actions（training / simulation / english / knowledge / profile ...）
lib/
  ai/                   7 Agent、模型提供方、Zod schema、安全审查、缓存
  evaluation/           确定性评分（四维/六维、证据、逐句改写）
  rag/                  切块、轻量嵌入、混合检索
  asr/                  ASR 配置、转写、错误处理、后处理
  simulation/           面试引擎、候选人档案、追问与收尾
  queries/              server-only 读取
  auth/                  JWT、会话、密码
prisma/                 schema、种子、360 概念/120 词/8 场景/30 话题
tests/                  单元、端到端、ASR 浏览器测试
deploy/                 Docker 生产编排、VPS 原生 systemd/Caddy/env、历史隧道脚本
docs/                   提交材料、技术文档、历史版本记录
scripts/                构建、校验、部署辅助脚本
```

## 八、国赛提交材料

- [技术文档 PDF](docs/submission/TECHNICAL_DOC.pdf)（≤30 页，含项目概述、需求分析、架构、AI 方案、核心实现、测试部署、创新与展望）
- [技术文档 Markdown](docs/submission/TECHNICAL_DOC.md)
- [官方国赛要求](docs/submission/OFFICIAL_REQUIREMENTS.md)
- [评审标准对齐表](docs/submission/REVIEW_MAPPING.md)（含已覆盖证据与未覆盖项）
- [提交清单](docs/submission/SUBMISSION_CHECKLIST.md)
- [演示视频脚本](docs/submission/DEMO_SCRIPT.md)（5–8 分钟；视频文件需另行录制提交）
- [AI 使用说明](docs/submission/AI_USAGE.md)
- [团队信息](docs/submission/TEAM.md)
- [代码仓库提交与推送说明](docs/submission/REPO_PUSH.md)

> 国赛作品提交截止：**2026-12-27**（以官方最新通知为准）。提交前请完成 [提交清单](docs/submission/SUBMISSION_CHECKLIST.md) 中的每一项。

## 九、团队信息

> 以下信息由团队确认，并与国赛技术文档保持一致。

| 角色 | 姓名 | 学校 | 学号 | 分工 |
|---|---|---|---|---|
| 队长 | 胡毅豪 | 岭南师范学院 | 202615504415 | 产品、前端、AI 集成、部署 |
| 队员 | 张富虹 | 岭南师范学院 | 202608724143 | Git 仓库、测试 |
| 队员 | 李俊恒 | 岭南师范学院 | 202608904422 | 测试、视频演示、改进 |
| 指导教师 | 何流 | 岭南师范学院 | — | 指导 |

**Git 提交作者**：`HUYIHAO-2026 <huyihao2026@users.noreply.github.com>`（历史提交记录为同一作者）；如团队多人提交，请补充真实贡献说明。

## 十、AI 使用与学术诚信

- 本项目在开发过程中使用了 **DeepSeek Harness / DeepSeek 模型** 辅助需求梳理、代码生成、测试与文档整理；全部生成内容经团队审阅、运行与验证。
- 项目内的 AI 产品能力（7 Agent、RAG、ASR）是**被实现的对象**，与“开发时使用的 AI 工具”要区分；二者均在 [AI_USAGE.md](docs/submission/AI_USAGE.md) 中说明。
- 交互记录与历史提示词保存在 `docs/history/prompts/`，可用于说明开发过程；不包含真实密钥。
- 测试数据明确标注为演示数据；真实用户的学习记录与演示数据隔离；不伪造榜单、不使用真实用户的录音做训练。
- 若官方要求“不得使用 AI 生成内容”，以官方最新规则为准；当前官方允许 AI 辅助编程，但要求作者能解释全部代码。

## 十一、版权与使用

本项目为 2026 第九届传智杯国赛参赛作品，版权归团队所有。用于赛事评审、展示与学习交流；如用于商业用途，请联系团队。第三方字体/图标/背景图来源见 [docs/CONTENT_SOURCES.md](docs/CONTENT_SOURCES.md) 与 [docs/THEME.md](docs/THEME.md)。

---

**更新日期**：2026-12-27　|　**版本**：V18　|　**文档负责人**：胡毅豪
