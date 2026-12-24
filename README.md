# 论衡 Lunheng

> 不是多练，而是练对。一个把「读一个概念 → 合上笔记 → 用自己的话讲一遍 → 逐句复盘」做成 15 分钟闭环的 AI 逻辑表达训练场。

论衡面向大学生与求职者：用 360 个政治哲学 / 逻辑 / 经济 / 心理 / 社会 / 语言 / 英语概念作为「思考的把手」，通过**精讲、复述、复盘**三段式训练，把「脑子里好像懂」变成「嘴上说得清」。

- 竞赛：传智杯国赛 · 应用赛道
- 技术：Next.js 15 App Router + React 19 + TypeScript strict + Tailwind 3.4 + Prisma 6 / SQLite
- 线上演示：<https://lunheng.lunheng.workers.dev>（Cloudflare Workers + D1，历史入口）
- 国内预览：<https://lunheng-gateway.pages.dev>（Pages 反代，仅预览；国内 4G 未全量实测，不作为正式参赛地址）
- 正式参赛地址：待公网服务器。可用固定公网 IPv4 测试 HTTPS，无需先买域名；见 [香港单机部署](docs/DEPLOY_HK.md)。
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

打开 <http://localhost:3000>，点击「直接体验演示账号」，或：

- 邮箱：`demo@lunheng.app`
- 密码：`Lunheng2026!`

演示账号「演示账号01」：Lv.7、连续 12 天、812 分、20 人演示赛季第 6 名，含 12 条历史训练 / 模拟记录、4 篇笔记、120 词词书、24 枚徽章中的 7 枚。落地页与登录页的演示按钮都会**直接提交登录表单**跳到 `/practice`，不再经过 `/login`。`pnpm db:seed:demo` 会生成 20 位演示赛季学员；V12 起他们带「演示」徽章，不会混入真实用户的排行榜。

> `pnpm db:seed` 只重置官方内容与 Demo 账号；`pnpm db:seed:demo` 额外生成 20 位演示学员，用于演示排行榜与徽章。两者都会清空并重建学习记录。

## 最新、V12：词汇写不丢、语音健康可解释、排行不再混演示

V12 只修三处真实问题，不改选题与整体视觉：

1. **词汇保存**：`reviewWord` 改顺序写、失败回滚提示、`pendingRef` 防连点；新增 `loading.tsx` 与 `error.tsx`，错误页可重试/回词汇。
2. **语音健康**：health 返回真实 `provider/model/ok/latencyMs/error/simulated`；ASR model 读取 `ASR_MODEL`；Workers AI 不可用时返回 503，不再伪装成功。模拟室底部显示真实状态，默认文字输入。
3. **演示排行**：20 人演示赛季（最高 920、最低 480），演示账号 812 分第 6；列表行有「演示」徽章与虚线，页头明确“20 位均为演示学员”，新用户空榜。
4. **验收**：66 单测、16 条 Playwright、20/20 build 全过；Docker `lunheng:v12` + ASR healthy（3000）已实跑，Docker 内 16/16 亦全过；词汇 10 连点/5 连点、失败 toast、错误页、390 模拟与真实 ASR 均留证据在 `shots/v12/`。

> Pages 的 Workers AI 仍返回 `WORKERS_AI_UNAVAILABLE`，不声明真实语音上线；本地 Docker + faster-whisper 可验收。

详见 [V12_AUDIT.md](docs/V12_AUDIT.md)、[V12_CHANGELOG.md](docs/V12_CHANGELOG.md)。

## 一点、V11：手机端可用，正式入口不伪造

V11 只修国内入口与手机端，不改选题、七 Agent、评分和演示数据：

- `/simulation/[id]` 手机端聊天优先：面试官/模式可折叠，textarea 300px（390），提交完整可见；360/430 实测无横向滚动。
- `/training` 查询瘦身（`select` + `take 60`，不拉 360 条 `contentJson`），新增 loading/error；10 次刷新 0.07–0.40s、0 报错。
- Cloudflare Pages 反代 `https://lunheng-gateway.pages.dev` 已通登录/Server Action/Cookie/SSE；AI 在该入口仍是 `mock-fallback`，不宣传为真实 AI 上线。
- 香港 VPS + Caddy 部署包在 `deploy/`；无服务器/域名，M4 为 `BLOCKED_DEPLOY`。需要我提供的 4 个值见 `deploy/PURCHASE.md`。
- 验证：typecheck、lint、63 单测、12 项 Playwright、19/19 build；Docker `lunheng:v11` + ASR healthy（3000），截图 `shots/v11/`。

详见 [V11_AUDIT.md](docs/V11_AUDIT.md)、[V11_CHANGELOG.md](docs/V11_CHANGELOG.md)、[DEPLOY_HK.md](docs/DEPLOY_HK.md)。

## 一点〇、V9：先证明麦克风收到人声，再相信转写

V9 修的是“静音也会转出一句情话”的幻觉链路：

1. **真实复现**：11 秒静音直接送 faster-whisper，返回 13 次「我只想要你和我一起去」；旧客户端会把它当“转写完成”写入 textarea。
2. **麦克风自检**：设备枚举/选择、track.label、3 秒试音，录音关闭浏览器降噪/自动增益；界面显示已录时长、人声时长、输入峰值、已跳过静音段数。
3. **VAD 门控**：AudioWorklet 每 2.5 秒给 rms/peak/voicedMs，按自适应噪声底决定是否上传；final 人声不足直接判 `no-speech`，不请求 ASR。
4. **幻觉拦截**：服务端 `vad_filter=true`、`condition_on_previous_text=false`、`no_speech_threshold=0.6`；`guardTranscript` 拦截已知幻听句/重复句，合并文本去重。
5. **UI 真实性**：静音后显示“没有检测到人声”，0 字、提交禁用，可重新录/改文字/检查麦克风；不再出现“转写完成”。
6. **可验证**：Vitest 49 项；ASR Playwright 3 项（20s 正常、11s 静音、ASR 503 回退）；`next build` 19/19，BUILD_ID `ICE9IdxN9kQpRCLwC73vN`。
7. **Docker**：`lunheng:v9` + `lunheng-asr` 双服务 healthy；镜像 `c731b5f038b9`，容器 BUILD_ID `2DcInf5Xc8MpJewZqfIcQ`。

> 静音验收：删除 `window.SpeechRecognition`，Chrome 录 11 秒静音，0 字、无幻听、无“转写完成”；正常 20 秒语音仍可转写并提交。

详见 [V9_ASR_AUDIT.md](docs/V9_ASR_AUDIT.md)、[V9_CHANGELOG.md](docs/V9_CHANGELOG.md)、[ASR.md](docs/ASR.md)。

## 一点一、V8：本地 ASR 接管录音，不再依赖浏览器语音识别

V8 把语音从「浏览器能给就用」改成「服务端一定接得住」，同时删掉了一批干扰信息：

1. **本地 ASR**：`docker compose` 增加 `asr` 服务（faster-whisper-small CPU），应用服务端转写；无 Key、无 `SpeechRecognition` 也能用。
2. **分块转写**：AudioWorklet 采集 16k 单声道，2.5 秒一块、0.2 秒重叠，边录边出字；停止后用整段音频校正。
3. **全页面统一**：训练、随机话题、模拟面试、英语跟读都走同一套录音/转写状态机；失败保留录音，可重试或改文字。
4. **信息简化**：删除训练/模拟/知识库/词汇等页面上的演示模式、两套练法、SM-2 长说明、日期行等干扰文案。
5. **可验证**：Vitest 44 项、回归 Playwright 12 项、ASR Playwright 2 项；`next build` 19/19。删除 `window.SpeechRecognition` 后，Chrome 录音 20 秒仍完成 74 字转写并提交报告。
6. **Docker**：`lunheng:v8` + `lunheng-asr` 双服务 healthy；镜像 manifest `25fcacf2cc3e…`，容器 BUILD_ID `NFRk2nLm_AEsH4t3Uyt7d`。

> 模型约 484MB，首次部署按 [ASR.md](docs/ASR.md) 下载；真实手机麦克风需 HTTPS。

详见 [V8_AUDIT.md](docs/V8_AUDIT.md)、[ASR.md](docs/ASR.md)、[V8_CHANGELOG.md](docs/V8_CHANGELOG.md)。

## 一点二、V7：7 个 Agent 接上 DeepSeek，部署链路待外部输入

V7 把原有 Agent 骨架接成真实调用，同时保证没有 Key 也能完整演示：

1. **真实 7 Agent**：Curator（今日选题）、Coach（精讲提示）、Interviewer（模拟追问）、Judge（复盘改写）、Tutor（跟读修正）、Librarian（资料问答）、Guardian（输出安全检查）均走 `runAgent`；模型统一 Zod 校验，Guardian 在返回前介入。
2. **失败不白屏**：无 Key、超时、无效 JSON、Guardian 拒绝都会回退到原规则结果，UI 标记「AI / 规则回退 / 规则」，不伪造模型调用。
3. **真实验收**：DeepSeek smoke 5/5；`practice` 显示 AI 选题与理由，Coach/Tutor/Librarian/Interviewer/Judge 均有 AI 标记；设置页显示「DeepSeek 已连接」。
4. **可验证**：Vitest 38 项、Playwright 12 项、`next build` 19/19；Docker `lunheng:v7` healthy，登录 200，容器内 AI 调用正常。
5. **部署边界**：本地 Docker 已跑通；GitHub 新仓库、香港 VPS 与 Coolify 自动部署仍需用户提供 `gh` 登录、服务器与域名，未执行前不写“已上线”。

> 密钥只从服务端 `.env.local` / Coolify Secret 读取；不进入客户端 bundle、Git、截图或镜像历史。扫描结果见 [V7_SECURITY.md](docs/V7_SECURITY.md)。

详见 [V7_AUDIT.md](docs/V7_AUDIT.md)、[V7_CHANGELOG.md](docs/V7_CHANGELOG.md)、[V7_SECURITY.md](docs/V7_SECURITY.md)、[DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 一点三、V6：保存不转圈、设置不白屏、手机首屏能开始

V6 只修真实故障与手机首屏，不改语音、Agent、RAG 与训练评测：

1. **个人资料保存**：表单包住页头与保存按钮，按钮改用 `useFormStatus`；失败可重试，不再永久「保存中」。
2. **提示自动消失**：保存后 toast 2.4 秒清 query，刷新不再出现「资料已保存」。
3. **设置保存不白屏**：`settingsJson` 用 `safeParseJson`，表单/数据库异常回到可编辑页；新增 `/settings`、`/profile` 专属 error boundary；生产环境重定向改用 `RedirectType.replace` 避免 RSC 复用空白。
4. **手机首屏**：H1 26–32px，今日 CTA 580–628，话题/词汇/设置/跟读固定操作条位于 tabbar 上方；390/360/430 共 30 次审计无横溢、console 0。
5. **可验证**：Playwright 12 项、Vitest 28 项、19/19 构建；Docker `lunheng:v6` healthy，登录 200。

详见 [V6_AUDIT.md](docs/V6_AUDIT.md)、[V6_CHANGELOG.md](docs/V6_CHANGELOG.md)、[UI_V6.md](docs/UI_V6.md)。

## 一点四、V5：今日更聚焦，手机真的能用

V5 只做体验收敛，不动语音、Agent、RAG 和训练评测：

1. **今日页收敛**：删除与右栏重复的 7 点周进度和手机不可见的 300px 提醒卡；提醒变成主卡内 CoachNote，按「未开始 / 进行中 / 已完成」切换，三条原则折叠。
2. **资料与设置拆分**：`/profile` 只保留身份、头像、统计、徽章；`/settings` 是独立学习设置页；两页共用「个人资料 / 学习设置」分段控件。
3. **手机适配**：Header 60px、TabBar 62px、360 宽无横向溢出；知识库首屏 12 条 + 加载更多；模拟紧凑单列；训练只展示 4 张深读；词汇词表收进抽屉。
4. **可验证**：30 次 390/360/430 审计（10 页 × 3 档）无横溢、console 0；Playwright 8 项、Vitest 28 项、19/19 构建；Docker `lunheng:v5` healthy。

详见 [V5_AUDIT.md](docs/V5_AUDIT.md)、[V5_CHANGELOG.md](docs/V5_CHANGELOG.md)、[UI_V5.md](docs/UI_V5.md)。

## 一点五、V4：可听、可读、可部署

V4 只修真实问题，不重写项目：

1. **语音可听可见**：录音状态机、实时计时/音量/文件大小、停止后原生回放、失败自动转文字；Web Speech 不可用时明确降级，服务端 `/api/asr` 可选 Whisper，音频不落盘。
2. **全站字号**：正文/按钮/输入 ≥16px；`text-[13px]` / `14px` 清零，12px 只保留品牌标签；660+ 处字号统一。
3. **主题面板一屏 10 个**：默认「墨白」（暖灰纸底 `#E5E4E1`、墨色字 `#25231F`，非纯黑纯白）；464×640 单列、40px 行高、无内部滚动；滚轮每次切一个且不滚面板；移动底部 sheet。
4. **隐藏 BUG**：`/settings` 重定向、导出原生 `<a>`、面包屑「今日」、模拟标题去重、训练话题页补 Tab、所有标签矩阵可达。
5. **概念库 360**：7 类 52/52/52/52/52/50/50，60 篇深度 + 300 张速览；seed 幂等校验 slug/title/来源；全站数字动态。
6. **Docker 真跑**：`lunheng:v4` 在 Docker 29.10.1 上 build/up/restart，容器 healthy、自动播种 360、登录 200、重启数据保留。

详见 [V4_AUDIT.md](docs/V4_AUDIT.md)、[V4_CHANGELOG.md](docs/V4_CHANGELOG.md)、[VOICE.md](docs/VOICE.md)、[THEME.md](docs/THEME.md)、[CONCEPTS.md](docs/CONCEPTS.md)、[DOCKER.md](docs/DOCKER.md)。

## 一点六、V3：纯白、字号与可直接体验的演示

V3 在 V2 基础上做十项改造（全部为增量，未重写路由、数据模型与训练闭环）：

1. **默认纯白**：`mono` 改为「纯白 / PURE WHITE」，画布 `#FFFFFF`、正文 `#111111`，`themeColor` 同步；玻璃层白 62%、模糊 20px、内侧高光 + 柔外阴影。
2. **字号整体放大**：新增 `text-display/h1/h2/h3/body/body-sm/caption/label` 八个 token，中文正文 ≥16px、辅助 ≥13px、标签 ≥12px；38 个文件、600+ 处硬编码字号上移。
3. **落地页与登录页重构**：删除右侧假练习卡（第 12 次 / 82 分 / NEXT 浮层 / 大圆环），改为「读 → 讲 → 复盘」三层步骤卡；登录页改为 460px 居中玻璃单卡，去掉营销 aside 与 DEMO DATA。
4. **深色降噪**：底图暗色压到 0.34 亮度 + `saturate(.78) brightness(.68) contrast(.96)`，veil 提到 0.76/0.62/0.86 并加暗角；内容卡改白色 8%–12%、边框白 14%。
5. **演示账号直进 + 改名「演示账号01」**：新增 `DemoLoginButton`（`useActionState` + `useFormStatus`），落地页、登录页共用；`demoLoginAction` 对已存在的 Demo 幂等改名。
6. **导航改名**：「练习」→「今日」，路由仍 `/practice`，移动 TabBar 同步。
7. **删「第 49 周」**：今日页小标签只留 `星期 · 月/日`，`isoWeek` 一并删除。
8. **头像上传**：`User.avatarUrl`（data URL，≤120KB），客户端 320×320 居中裁切 + 0.82→0.5 渐进压缩；支持预览、保存、移除、刷新保持。
9. **主题面板一屏全见**：464px 宽、40px 行高、10 个主题无需内部滚动；滚轮 260ms 节流一次一档，↑↓ 键选择，Esc 关闭并回焦；移动端底部 sheet，选择后面板保持打开。
10. **交互反馈**：按钮 `loading`/`aria-busy`、表单提交态、骨架屏（练习/知识库/排行/词表）、`error.tsx`、`not-found.tsx`、hover 抬升与 press 下沉、`prefers-reduced-motion` 降级。

详见 [V3_CHANGELOG.md](docs/V3_CHANGELOG.md)、[UI_V3.md](docs/UI_V3.md)、[DOCKER.md](docs/DOCKER.md)。

## 一点七、V2 回顾：玻璃层与真实空态

V2 在不重写功能的前提下完成五件事（默认主题在 V3 已改为纯白，下面是 V2 当时的形态）：

1. **玻璃卡片层**：1px 亮边、内侧高光与柔外阴影；主按钮深墨底白字。（V2 默认是暖灰「墨白」，V3 起改为纯白。）
2. **10 套主题**：纯白（原墨白）/ 暖砂 / 冷月 / 竹影 / 疏雨 / 朱砂 / 空山 / 远山 / 花窗 / 素玻；支持跟随时间、每次刷新随机、本地上传底图（只存 IndexedDB）。
3. **英语改 CET4 / CET6 词书**：目标级别、组大小 5–50、组数自动、今日已学按当天 Review 去重；新用户第 1 组、0 已学、0 记忆保持。
4. **新用户不再有假数据**：排行未上榜、知识库本周新增 0 / 图谱空态、练习暂无趋势、英语弱词空态；所有「+6%」「79 分」「440 人」都从真实记录派生。
5. **模拟与知识库主内容单列**：1440 宽下更长的 persona / 概念行可读，390 下自动堆叠。

主题切换器在顶栏「连续天数」右侧；默认 mono，刷新不闪。详见 [V2_AUDIT.md](docs/V2_AUDIT.md)、[V2_DECISIONS.md](docs/V2_DECISIONS.md) 与 [DATA.md](docs/DATA.md)。

## 二、能体验什么

| 模块 | 路由 | 关键体验 |
|---|---|---|
| 练习首页 | `/practice` | 今日概念、15 分钟三段说明、周进度、连续打卡、近 7 天表达指标 |
| 训练入口 | `/training` | 60 篇深度精讲 + 300 张速览卡、分类筛选、待复习、随机话题入口 |
| 概念训练 | `/training/[conceptId]` | 15 分钟精讲 → 笔记自动保存 → 3–5 分钟复述（录音/文字）→ 生成报告 |
| 随机话题 | `/training/topic` | 30 秒准备 + 3 分钟陈述、四格表达脚手架、边讲边点亮、AI 观察 |
| 模拟面试 | `/simulation` | 8 个场景、3 轮追问、压力面打断、SSE 流式回复、实时评分、面试复盘 |
| 英语词汇 | `/english/vocabulary` | 20 词/组、三档自评 + SM-2、记忆保持、易错词、当堂小测 |
| 英语跟读 | `/english/shadowing` | 12 句、音素诊断、中式表达修正、重音波形、跟读评分 |
| 知识库 | `/knowledge` | 360 概念、分类/排序、概念图谱、RAG 问答（带引用）、笔记导入、自建概念 |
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
pnpm test           # Vitest 单元测试（49 项）
pnpm test:e2e       # Playwright 端到端（12 条，生产模式）
pnpm db:seed        # 官方内容 + Demo 账号
pnpm db:seed:demo   # 官方内容 + 20 位演示赛季学员
pnpm db:reset       # prisma migrate reset（会清库）
```

优先使用设备已有的中文字体，不下载完整字库，生产构建不访问 Google Fonts。

### Docker

```bash
docker compose build          # 构建镜像（内部自带 pnpm 11 + prisma generate + next build）
docker compose up -d          # 启动；entrypoint 自动 db push + 首次播种
docker compose ps             # 等待 healthy
```

访问 <http://localhost:3000>。数据库在命名卷 `lunheng-data`（容器内 `/app/data/app.db`）；`AUTH_SECRET` 请通过 `.env` 覆盖为随机值。容器首次启动时 `scripts/docker-bootstrap.mjs` 会在空库上写入官方内容 + Demo 账号；`docker-compose.yml` 的 `SEED_DEMO=1` 会生成 20 人演示赛季，已有数据则跳过。

V9 已在 Docker Engine 29.10.1 上真实 `build` / `up`：`lunheng:v9`（manifest `c731b5f038b9…`）与 `lunheng-asr`（faster-whisper-small CPU）均 healthy，登录页 HTTP 200；删除 `window.SpeechRecognition` 后 11 秒静音不产生文本、20 秒正常语音仍可转写并提交。模型文件不进入镜像，按 [ASR.md](docs/ASR.md) 挂载；完整日志、镜像 ID 与失败修复见 [DOCKER.md](docs/DOCKER.md)、[DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 五、测试与验收

- 单元测试：`tests/unit/*.test.ts`，覆盖确定性评测、RAG 切块、SM-2、跟读评分、表单校验。
- E2E：`tests/e2e/*.spec.ts`，演示账号登录 → 练习 → 报告 → 模拟 → 知识库 → 排行 → 资料、未登录拦截，以及新用户空态、主题持久化、390/360 无横向滚动、资料/设置保存与错误页。
- 当前结果：`49 passed` / `12 passed`（回归）+ `3 passed`（ASR：正常、静音、503 回退）。样式截图在 `shots/`，逐页比对记录见 [UI_REFERENCE.md](docs/UI_REFERENCE.md)。

## 六、目录

```
app/                 App Router 页面与 API
  (app)/             登录后的六个一级页面 + 训练/模拟/报告
  (auth)/            登录 / 注册 / onboarding
components/          UI 基元、导航、Logo、Avatar
features/            按领域组织的交互与 server actions
lib/                 db / auth / evaluation / rag / simulation / queries / srs
prisma/              schema + seed + seed-data（360 概念等）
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
- [V2_AUDIT.md](docs/V2_AUDIT.md) — V2 审计、改造记录与验收（末尾含 V3 的 M0 审计）
- [V2_DECISIONS.md](docs/V2_DECISIONS.md) — 主题/数据/空态的关键取舍
- [V3_CHANGELOG.md](docs/V3_CHANGELOG.md) — V3 十项改造、里程碑、验证数据与剩余风险
- [UI_V3.md](docs/UI_V3.md) — V3 设计规范：纯白 token、字号、玻璃、布局、面板交互
- [V4_AUDIT.md](docs/V4_AUDIT.md) — V4 审计、六类问题根因与验收结果
- [V4_CHANGELOG.md](docs/V4_CHANGELOG.md) — V4 M0–M6 改动与提交
- [V5_AUDIT.md](docs/V5_AUDIT.md) — V5 今日页/设置/手机审计与 30 次移动端复核
- [V5_CHANGELOG.md](docs/V5_CHANGELOG.md) — V5 M0–M6 改动、验证与 Docker 结果
- [UI_V5.md](docs/UI_V5.md) — V5 今日页、账号拆分与手机断点说明
- [V6_AUDIT.md](docs/V6_AUDIT.md) — V6 保存/白屏/手机首屏审计与最终矩阵
- [V6_CHANGELOG.md](docs/V6_CHANGELOG.md) — V6 M0–M6 改动、验证与 Docker 结果
- [UI_V6.md](docs/UI_V6.md) — V6 手机字号、壳层、固定操作条与首屏顺序
- [V7_AUDIT.md](docs/V7_AUDIT.md) — V7 Agent/密钥/部署审计与真实调用结果
- [V7_CHANGELOG.md](docs/V7_CHANGELOG.md) — V7 M0–M6 改动与 Docker v7
- [V7_SECURITY.md](docs/V7_SECURITY.md) — 密钥存放、扫描结果与轮换流程
- [V8_AUDIT.md](docs/V8_AUDIT.md) — V8 语音失败复现、ASR/分块/文案审计
- [V9_ASR_AUDIT.md](docs/V9_ASR_AUDIT.md) — V9 静音幻听复现、麦克风/VAD/门控/拦截审计
- [V9_CHANGELOG.md](docs/V9_CHANGELOG.md) — V9 M0–M4 改动、49 单测、3 条 ASR E2E 与 Docker v9
- [ASR.md](docs/ASR.md) — 本地 faster-whisper 架构、API、分块与部署
- [V8_CHANGELOG.md](docs/V8_CHANGELOG.md) — V8 M1–M6 改动、测试与 Docker v8
- [DEPLOYMENT.md](docs/DEPLOYMENT.md) — 本机 Docker、GitHub、VPS、Coolify、HTTPS 与回滚
- [VOICE.md](docs/VOICE.md) — 录音状态机、转写降级与 ASR 接口
- [THEME.md](docs/THEME.md) — 10 主题、token、面板与自定义底图
- [CONCEPTS.md](docs/CONCEPTS.md) — 360 概念库结构与校验
- [DOCKER.md](docs/DOCKER.md) — 镜像结构、真实构建/启动记录、健康检查与复现命令
- [DATA.md](docs/DATA.md) — 官方内容、演示赛季与重置方式

## 八、边界与声明

- 演示数据中的用户、分数、排行榜均为**合成数据**，不代表真实学习效果。
- 口语评分是「转写文本 + 时长 + 规则」的演示实现，不是声学发音评测；报告内已明确标注。
- 概念精讲是编辑性转述，引用均标注作者/作品，不伪造原文；详见 CONTENT_SOURCES。
- 本项目不是心理诊断、招聘决策或学术成绩工具。

---

论衡 · LOGIC & SPEECH · 2026
