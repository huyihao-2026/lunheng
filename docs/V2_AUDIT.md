# V2 改造审计（M0）

- 审计日期：2026-12-05
- 审计对象：`D:\传智杯国赛项目` 当前 V1 生产构建（BUILD_ID `HBhyOdNiKrPy6roj2RlH3`）
- 审计方式：读代码 → 起生产服务 → demo 账号走全流程 → 新注册账号走全流程 → Playwright 截图（1440×900 / 390×844）→ 直接查 SQLite 计数
- 审计账号：`v2audit68266636@lunheng.app`
- 截图目录：`shots/v2/before/`
- 结论：V1 的功能闭环完整，V2 的问题集中在**视觉系统、主题能力、新用户真实性、英语/排行数据语义、两处列表信息架构**。不需要重写项目，按 M1–M6 分层改造。

## 0. 目标与边界复核

V2 要求逐条对照：

| # | 需求 | 当前状态 | 结论 |
|---|---|---|---|
| 1 | 默认主题改偏黑白、非纯黑白「墨白」 | 暖纸 + 橙色，`globals.css` 与 tailwind 全是静态色 | ❌ 未开始 |
| 2 | 顶栏主题切换、10 套主题、时间/随机/上传 | 无 ThemeProvider、无切换器、无 cookie/脚本/IndexedDB | ❌ 未开始 |
| 3 | 英语改四级/六级、目标级别 | 仍是 A1–C2 六级，默认 B2 | ❌ 语义与数据都要改 |
| 4 | 每日目标、提醒时间可自定义 | onboarding/profile 固定 10/15/30、固定下拉时间 | ❌ 未开始 |
| 5 | 模拟、知识库主内容改单列全宽 | 模拟 2 列卡；知识库中栏 2 列卡 | ❌ 未开始 |
| 6 | 新用户英语归零、组数自动、词数可设 | 新用户显示第 3 组、B2、79 记忆、+6% | ❌ 造假 |
| 7 | 440 用户演示隔离 | 440 与真实用户同池，0 分也排名 | ❌ 未隔离 |
| 8 | 新用户全站无假数据 | 排行、知识库、练习、英语均有假数据 | ❌ 未完成 |

约束确认：不新增后端；主题纯前端；上传只进 IndexedDB；不重写 Agent/评测/SRS/RAG；不改 provider 与密钥边界。

## 1. 新用户真实性审计（直接查库）

审计账号完成 onboarding 后，数据库真实计数：

```json
{
  "sessions": 0,
  "completedSessions": 0,
  "conceptProgress": 0,
  "wordProgress": 0,
  "reviews": 0,
  "dailyStats": 0,
  "badges": 0,
  "notes": 0,
  "englishLevel": "B2",
  "dailyMinutes": 15,
  "streak": 0,
  "weeklyScore": 0,
  "level": 1,
  "rankedUsers": 440,
  "ahead": 440,
  "impliedRank": 441
}
```

数据库是空的，但页面不是空的——这就是本轮的主要矛盾。

### 1.1 页面逐项

| 页面 | 观察到的假数据/错误 | 严重度 |
|---|---|---|
| `/practice` | 「第 0 次」；EXPRESSION 无数据却显示「↗ 8%」；周进度 0/7 正确；三指标为 — | 高 |
| `/english/vocabulary` | 新用户第 3 组、20 词、B2/CET-6；retention 79 +6%；「今天该复习 0 个，其中 3 个已连续错 2 次」；弱词按钮「专项练这 3 个」但列表为空 | 高 |
| `/leaderboard` | 第 442 名、0 分、超过 0%、距上一位 1 分；0 分用户排 441/442；AI 观察「你的表达已经能站住…」；无「未上榜」态 | 高 |
| `/knowledge` | 「本周新增 9」硬编码；RECENT 显示官方概念（普适语法等）；图谱默认以程序正义为中心且满节点；128 概念/0 已练正确 | 高 |
| `/profile` | 未填字段显示 placeholder（男/女、大三、广州、中山大学、传播学），不是假数据；英语仍是 B2；固定 15 分钟 | 中 |
| `/training` | 24 篇精讲、104 速览；练过/掌握为 0；无假报告 | 低 |
| `/simulation` | 8 场景 2 列；无最近记录空态正确；无假分数 | 中（布局） |
| `/practice` 390 | 底部导航遮住 CTA 一部分；页面可滚动但首屏信息拥挤 | 中 |

### 1.2 数据语义问题

- `englishLevel` 同时承担「英语水平」与「词书」两种语义，V2 必须拆为 `englishTarget`（CET4/CET6）。
- 词库现有 100 词按 A1–C2 均分，V2 要 120 词按 CET4/CET6 各 60；旧等级迁移规则：A1/A2/B1→CET4，B2/C1/C2→CET6。
- `wordGroupSize` 不存在；组号由 `LEVEL_INDEX` 固定，导致新用户永远是「第 3 组」。
- `isDemo` 不存在；seed 把 440 人和官方内容写在同一个 `seed.ts`，无法只重置演示数据。
- `getLeaderboard` 无 `isDemo` 过滤；0 分用户也参与排名；`percentile` 与 `observation` 无数据判断。
- `dailyMinutes`、`reminder` 没有自定义入口；`englishTarget` 没有 schema 字段。
- 练习首页 `trendUp` 无历史时返回非空；`todayCount` 对「第 0 次」文案不友好。
- 知识库 `getKnowledgeHome` 的「本周新增」「最近添加」「图谱中心」没有按用户数据分支。
- 英语 `retention` 无进度时仍按 avgEase 2.5 计算到 79；`todayReviewed` 用 learned（累计）而不是当天 Review。
- `VocabularyWorkspace` 的 `weak` 只有按钮，没有空态；小测固定 10 题；说明位置在按钮上方。

## 2. 视觉与主题审计

### 2.1 当前视觉

- `app/globals.css` 只有暖纸 token，无 `.glass`、无 `data-theme`、无颗粒变量。
- `app/layout.tsx` 无 `ThemeProvider`、无防闪脚本、`themeColor` 固定 `#F2EBDD`。
- `tailwind.config.ts` 所有颜色是静态 hex，无法运行时换主题。
- 卡片 `bg-white/55`、`border-white/70`、按钮橙色，与 V2「墨白玻璃」冲突。
- 页头是实色/半透明暖纸胶囊，无主题入口；移动端只有连续天数 + 通知 + 头像。

### 2.2 六张底图

| 文件 | 内容 | 明暗 | 建议主题 |
|---|---|---|---|
| `43e905ba...jpg` | 深青竹影、红花、黄蝶 | 暗 | bamboo · 竹影 · 浅米字 |
| `7a7b4651...jpg` | 浅青白花、疏雨、四周留白 | 亮 | mist · 疏雨 · 深青字 |
| `a0ce5b24...jpg` | 黑白水墨灰墙、红山茶、书法 | 亮/高对比 | cinnabar · 朱砂 · 深墨字 |
| `e97a97bf...jpg` | 深绿夜雨、白花 | 暗 | forest · 空山 · 浅米字 |
| `e9b87f89...jpg` | 青绿山峦、竹影、金蝶 | 暗 | mountain · 远山 · 浅米字 |
| `fc2a685e...jpg` | 花窗、粉樱、青瓷瓶 | 亮/暖 | blossom · 花窗 · 深褐字 |

处理计划：复制到 `public/themes/` 语义名，生成 WebP（最长边 2560、q82）与 JPG fallback；首屏只加载当前主题；六图均需深/浅 overlay 以保证对比度。

### 2.3 参考图与海报

`refs/ui/` 只有 10 张 UI 图 + README，没有 `m00654` 海报原图。V2 按 §3 的材质文字执行，不伪造海报引用；此点记入 V2_DECISIONS。

## 3. 信息架构与页面审计

### 3.1 模拟 `/simulation`

- 当前：`md:grid-cols-2` 卡片，卡片竖排信息，适合浏览但不适合阅读长 persona 与问题。
- 目标：左侧主区单列，每张场景卡横向三列（序号/标题+描述/开始 CTA），高度 190–230；右侧 330 说明栏；移动端堆叠、CTA 全宽。
- 保留：8 场景、`startSimulationSession`、最近一次、演示模式说明。

### 3.2 知识库 `/knowledge`

- 当前：左 248 / 中 1fr（内部 2 列卡）/ 右 300；中栏 2 列导致标题与定义被压缩，右侧图谱在 1440 可同屏，但整体不是「纵向列表」。
- 目标：左 220 / 中 1fr 单列 / 右 300；每行高 96–112：左 72 掌握环、中 badge+标题（2 行）+定义+来源、右 160 进度+练习次数+箭头。
- 顶部：`官方概念库 128` + 已学数 + 本周新增（真实）+ 最近添加（用户笔记/进度，不显示官方概念）。
- 图谱：新用户空态；有数据以最高掌握概念为中心；Librarian 文案明确「官方概念库 + 你的笔记」。
- 移动端：分类横向 chips，列表优先，图谱收进折叠区。

### 3.3 英语

- 当前词表三栏布局可保留；需改数据与头部：CET4/CET6 tabs、组数、组内词数、今日已学（当天 Review 去重）、retention 真实、弱词空态、7 天柱状图真实、streak 真实。
- 说明条从按钮上方移到按钮下方、自动进入上方；待复习/小测与组设置同区。
- 跟读默认第 1 句，未录音不显示基准分；音素只标目标；底部三条为 —/空轨。

## 4. 技术审计

- `prisma/schema.prisma` 无 `englishTarget`、`wordGroupSize`、`isDemo`；`Word.level` 是 A1–C2。
- `prisma/seed.ts` 单文件同时写官方内容、demo、440 用户、好友、进度；无法只重置演示数据。
- `app/layout.tsx` 无主题注入；`app/globals.css` 无 `data-theme` 变量；`tailwind.config.ts` 静态色。
- `components/shell/app-header.tsx` 无主题入口；通知红点硬编码；移动端无主题入口。
- `lib/queries/english.ts` 固定 B2、固定 20、固定组 3、retention 假基线。
- `lib/queries/leaderboard.ts` 无 isDemo 过滤、无未上榜态、无真实 observation。
- `features/onboarding/onboarding-flow.tsx` 固定 10/15/30、A2–C1、固定提醒下拉。
- `features/profile/actions.ts` 的 settingsSchema 仍收 `englishLevel` 枚举；`dailyMinutes` max 60。
- `lib/validations/auth.ts` 的 onboardingSchema 仍是 A2–C1。
- 现有测试只覆盖 V1 行为，需要补主题、英语、排行与新用户 E2E。
- 生产构建可用；V1 build 产物与生产服务已验证。V2 改造后必须重新 build。

## 5. M0 结论

V1 不是「需要重写的项目」，而是一个功能闭环完整、但产品语义与视觉系统没跟上 V2 的项目。改造顺序：

1. **M0（本文件）**：审计、截图、基线。
2. **M1 主题系统**：变量层 → ThemeProvider/防闪 → 切换器 → 10 主题 → 上传。
3. **M2 壳层与列表**：墨白玻璃全局替换、模拟单列、知识库单列、移动端。
4. **M3 英语与设置**：schema/seed 拆分 → CET4/6 → 组设置 → onboarding/profile 自定义。
5. **M4 排行与数据**：isDemo、未上榜、演示 banner、0 分过滤、真实观察。
6. **M5 新用户空态**：练习、知识库、英语、跟读、通知逐项清零。
7. **M6 测试与交付**：单测/E2E、10 主题截图、1440/390 每页、README/文档、≥6 commit。

## 6. 验收基线

改造后必须满足：

- 默认 `/practice` 为墨白、无橙色主按钮、无暖纸。
- 顶栏有主题入口；10 主题切换无闪烁；上传刷新后仍在。
- 新用户：排行「未上榜」、知识库「本周新增 0 / 最近添加空」、英语「CET4 第 1 组 / 0 已学 / 0 记忆」、练习「第 1 次 / —」、跟读「—」。
- demo：440 人 + 演示赛季 banner；普通用户不显示 440。
- 模拟/知识库 1440 单列、390 堆叠不横向滚动。
- 测试、类型、lint、build 全过；截图存在于 `shots/v2/`。

## 7. 审计产物

- 截图：`shots/v2/before/*.png`（14 张新用户 + 2 张 demo）
- 数据脚本：`scripts/audit-new-user.ts`
- 截图脚本：`scripts/v2-before.mjs`
- 本文件：`docs/V2_AUDIT.md`

## 8. V2 改造结果（M1–M6）

改造日期：2026-12-05。最终生产构建：`next build` 18/18 页面，BUILD_ID `Fu0xKC5MKMijYnsv0A3_s`。

### 8.1 八条需求逐条结果

| # | 需求 | 结果 | 证据 |
|---|---|---|---|
| 1 | 默认「墨白」、非纯黑白 | ✅ 默认 mono，画布 `rgb(229 228 225)`，主按钮深墨底暖白字 | `shots/v2/theme-mono.png` |
| 2 | 顶栏主题切换、10 套、时间/随机/上传 | ✅ 10 主题 + fixed/auto/random + clear 自定义上传（IndexedDB） | `theme-panel.png`、`theme-mobile.png`、`theme-upload.png`、`scripts/theme-mode-shot.mjs` |
| 3 | 英语 CET4/CET6、目标级别 | ✅ `englishTarget` + CET4/CET6 60/60 词书；组数按每组词数自动算 | `shots/v2/final/vocabulary-1440.png` |
| 4 | 每日目标、提醒时间自定义 | ✅ 5–120 分钟 + HH:mm + 组词数 5–50 | `shots/onboarding-2.png`、`onboarding-3.png`、`shots/v2/final/profile-1440.png` |
| 5 | 模拟/知识库单列 | ✅ 模拟单列横卡；知识库中栏单列 96 行，移动堆叠 | `shots/v2/final/simulation-1440.png`、`knowledge-1440.png`、`*-390.png` |
| 6 | 新用户英语归零、组数/词数可设 | ✅ CET4 第 1 组、0 已学、retention 0、弱词空态 | `shots/v2/after/english-1440.png` |
| 7 | 440 用户演示隔离 | ✅ `User.isDemo`；普通用户 `rank=null`「未上榜」；仅 demo 可见 440 人 + 演示赛季 banner | `shots/v2/after/leaderboard-1440.png`、`shots/v2/final/leaderboard-1440.png` |
| 8 | 新用户全站无假数据 | ✅ 练习「今天还没开始 / 暂无趋势」、知识库 0/空图谱、跟读「待录音 / —」 | `shots/v2/after/*`、`shots/v2/final/shadowing-1440.png` |

### 8.2 审计问题修复（关键项）

- 练习：今日次数改用 `completedTrainingCount`，不再用 streak；EXPRESSION 少于 2 条显示「暂无趋势」。
- 英语：默认 B2/第 3 组/79 记忆/+6%/3 个错词全部移除；新用户从 CET4 第 1 组开始，空进度 retention=0，弱词空态。
- 排行：0 分用户不再被排名；普通用户显示「未上榜」，不再出现「超过 0%」和假 AI 观察；440 人只在 demo 会话可见。
- 知识库：`本周新增` 改真实 `weeklyNew`；`最近添加` 只显示用户自建概念；无练习时图谱为空态。
- 资料：英文目标改 CET4/CET6；分钟/组词数/提醒可自定义；空字段占位改「如：…」，不伪造学校/专业。
- 模拟：8 场景改单列横卡，1440 与 390 均无横向滚动。
- 跟读：默认第 1 句；未录音时音素显示「待录音」，底部三条为「—」；不再预填 41/62/88。
- 主题：暖纸/橙色全部替换为 CSS RGB 变量；`data-theme` 服务端首帧注入 + 内联脚本防闪；上传仅存 IndexedDB，不上传、不入库、不写日志。

### 8.3 自动化与构建

```text
pnpm lint        ✔ No ESLint warnings or errors
pnpm typecheck   ✔ tsc --noEmit
pnpm test        4 files / 19 tests passed
pnpm test:e2e    5 tests passed（smoke 2 + V2 3）
pnpm build       ✔ 18/18 pages；BUILD_ID Fu0xKC5MKMijYnsv0A3_s
```

说明：`pnpm` 包装命令仍会打印 `ERR_PNPM_IGNORED_BUILDS`，这是本机 pnpm 11 对 Prisma/esbuild install script 的策略提示；`prisma generate` 已单独执行，构建与运行不受影响。

### 8.4 截图索引

- 主题矩阵：`shots/v2/theme-{mono,warm,cool,bamboo,mist,cinnabar,forest,mountain,blossom,clear}.png`
- 主题交互：`shots/v2/theme-panel.png`、`theme-mobile.png`、`theme-upload.png`
- 新用户空态：`shots/v2/after/{practice,english,leaderboard,knowledge,profile,training,simulation}-{1440,390}.png`
- demo 全页：`shots/v2/final/{practice,vocabulary,shadowing,concept,training,topic,simulation,knowledge,leaderboard,profile,report}-{1440,390}.png`
- 改造前基线：`shots/v2/before/*.png`

### 8.5 已知边界

- 10 主题中，浅色底图（mist/cinnabar/blossom）顶部小字在极亮区域仍建议使用顶栏玻璃阅读；已加 380px scrim，正文对比度达标。
- 440 位演示学员是确定性种子，不是真实用户；只在 demo 会话显示，普通新用户永远看不到。
- 主题上传依赖 IndexedDB；浏览器禁用时仅当前会话生效，界面会明确提示。
- 本机无 Docker Desktop，Dockerfile/compose 未实跑；与 V1 相同，已在 `TEST_PLAN.md` 标注。

---

# V3 审计（M0）

- 审计日期：2026-12-06
- 审计对象：`D:\传智杯国赛项目` V2 代码（`next dev` 基线，`.next/BUILD_ID = NSSkcfscBSjuB9dSGSNJu`）
- 审计方式：`pnpm install/typecheck/lint/test` → 起 `next dev` → Demo 与新注册账号各走一遍全站 → Playwright 截图（1440×900 / 390×844）→ 直接查 SQLite
- 新用户账号：`v3auditbase01@lunheng.app`（名称「审计新用户」）
- 截图目录：`shots/v3-before/`（33 张页面 + 9 张主题）
- 结论：V2 的**功能闭环与空态**基本成立（新用户 0 数据、排行未上榜、知识库 0/空图谱），V3 的缺口集中在**字号、登录/落地页焦点、默认主题、深色降噪、演示入口、头像、主题面板交互、Docker 从未实跑**。

## 0. M0 基线命令与进程

```text
pnpm install     Already up to date（exit 1 仅因 ERR_PNPM_IGNORED_BUILDS: @prisma/client、@prisma/engines、esbuild、prisma）
pnpm typecheck   ✔ tsc --noEmit
pnpm lint        ✔ No ESLint warnings or errors
pnpm test        4 files / 19 tests passed
pnpm exec prisma generate   ✔ Generated Prisma Client (v6.19.3)
服务进程         node node_modules/next/dist/bin/next dev（job pwsh-2da3e5335f8140fc）
端口 3000        旧进程 PID 53304 是 V2 遗留 `next start`，已 Stop-Process；未杀其他进程
```

截图脚本：`scripts/v3-audit-shots.mjs`（页面）、`scripts/v3-theme-shots.mjs`（主题）。两次执行 console error 均为 0。

## 1. 十项问题（A1–A10）

| 编号 | 问题 | 证据（文件:行 / 截图） | V3 目标 | 验收方式 |
|---|---|---|---|---|
| A1 | Docker 未实跑 | `where.exe docker` 无输出；`C:\Program Files\Docker\Docker\Docker Desktop.exe` 不存在；`wsl -l -v` 只打印帮助（无发行版）；`Dockerfile`/`docker-compose.yml`/`.dockerignore` 存在但从未构建 | 真实安装/启动引擎 → `docker compose build/up` → healthy → 浏览器可访问 → 重启数据仍在 → `docs/DOCKER.md` | `docker compose ps` + `/login` 截图 + volume 验证；失败则记录 UAC/重启真实原因 |
| A2 | 全站字号偏小 | 346 处 `text-[9px]/[10px]/[10.5px]/[11px]`，`app/(app)/profile/page.tsx` 与 `features/english/vocabulary-workspace.tsx` 各 32 处、`shadowing-workspace.tsx` 25、`training-workspace.tsx`/`training/page.tsx`/`knowledge/page.tsx`/`topic-workspace.tsx` 各 22；截图 `shots/v3-before/new-profile-1440.png` 标签与说明明显偏小 | `tailwind.config.ts` 落地 `display/h1/h2/h3/body/body-sm/caption/label`；中文正文 ≥16px、辅助 ≥13px、按钮/导航 ≥14px、英文标签 ≥11px；`label-caps` 从 10.5px 提到 12px | grep 复查 + 1440/390 截图 |
| A3 | 登录/落地页焦点分散 | `app/page.tsx:107-152` 假练习卡（TODAY'S PRACTICE、第 12 次、ScoreRing 82、结构88/用词74/流畅80、NEXT 浮层）；`:90-91` 次 CTA 是 `<Link href="/login">`；`components/auth/auth-shell.tsx:20-30` 三层大圆环 + 玻璃球，`:62-67`「演示数据 DEMO DATA」，`:83`「演示账号「陈屿」已练 12 天、128 个概念」；`app/(auth)/login/page.tsx` 只有「继续把话说清楚。」 | 删假卡/浮层/大圆环/营销 aside；Hero 文案按 §5.2；登录页单卡单焦点（420–460px 玻璃卡） | `shots/v3-landing-desktop.png`、`shots/v3-login-desktop.png`；grep 无 `TODAY'S PRACTICE`/`82 分`/`第 12 次`/`陈屿` |
| A4 | 深色主题背景抢戏 | `app/globals.css:605-613` `.theme-photo { opacity: 0.94 }`；`:629-633` 暗色 veil 仅 0.64/0.48/0.72；截图 `shots/v3-before/theme-bamboo-1440.png` 竹叶/金蝶直接压在正文与右栏卡上，无内容底板 | photo 按 tone 分支（亮 0.62–0.72 / 暗 0.30–0.38）+ 暗色 `saturate(.78) brightness(.68)`；veil 0.76/0.62/0.86 + 暗角；内容卡 `rgb(255 255 255 / .08–.12)`、边框 `.14`、正文 `#F4F1EA` | 竹影/空山/远山 1440+390 六张截图可读 |
| A5 | 演示账号不直接进入 | `app/page.tsx:90-91` 是 `<Link href="/login" className="btn-secondary">进入演示账号</Link>`；`auth-shell.tsx:95-102` 虽有 `form action={demoLoginAction}`，但落地页没有直连 | 新增 `components/auth/demo-login-button.tsx`（`useFormStatus` pending + toast），落地页与登录页复用；所有演示入口不得再指 `/login` | 未登录点「直接体验演示账号」→ `/practice`，URL 不经过 `/login` |
| A6 | 默认主题偏米黄 | `app/globals.css:24-25` mono `--canvas-rgb: 229 228 225`；`lib/theme/themes.ts:31-36` `name: "墨白"`、`accent: "#8B7C68"`、`swatch: ["#E8E4DB", "#26231F"]`；`app/layout.tsx:29` `themeColor: "#E8E4DB"` | `mono` 改「纯白 / PURE WHITE」：canvas `255 255 255`、canvas-deep `250 250 249`、ink `17 17 17`、line `226 226 223`、action `17 17 17`；`themeColor` `#FFFFFF`；主题 id 与 Cookie 不迁移 | 默认首屏 `rgb(255,255,255)` 截图 + 计算样式 |
| A7 | 导航叫「练习」、有「第 49 周」 | `components/shell/nav-config.ts:19` `label: "练习"`；`app/(app)/practice/page.tsx:101` 输出 `SUN · 12/06 · 第 49 周`（`isoWeek` 定义在 `:22-28`） | label 改「今日」；顶部只留 `星期 · 月/日`；删除 `isoWeek` import/定义；路由仍 `/practice` | 截图 + grep 无「第 49 周」「isoWeek」 |
| A8 | 头像不可自定义 | `app/(app)/profile/page.tsx:76-81` 静态 `<Avatar size={92}>` + 装饰 `<Camera>`；`features/profile/actions.ts:9-17` `profileSchema` 无头像字段；`prisma/schema.prisma` User 无 `avatarUrl`；`components/ui/avatar.tsx:20` 有 `name === "陈屿"` 专属配色 | `User.avatarUrl String?`；data URL ≤120KB、客户端压 320×320 q0.82；预览/保存/移除/刷新仍在；Avatar 删专属分支并做加载失败回退 | 上传后刷新 `shots/v3-profile-avatar.png`；DB 中 `avatarUrl` 前缀 `data:image/` |
| A9 | 主题面板三列、无滚轮 | `components/theme/theme-switcher.tsx:130` 与 `:139` 均 `grid grid-cols-3`；ThemeCard 只有 54px 缩略图 + 10px 名称（`:211-233`）；选择后 `setOpen(false)`（`:132/:141/:169`）；面板 362px（`globals.css:644-648`），无 `wheel` 监听 | 面板 420–460px 单列整行（48×48 色板 + 15px 名称 + 13px 说明 + 勾选）；分组 基础/底图/自定义；行高 56–64；滚轮 260–300ms 节流循环切换、↑↓ 键、Esc、选择后面板保持打开 + 「完成」按钮 | `shots/v3-theme-panel.png`；Playwright 滚轮连切 10 套 |
| A10 | 交互反馈弱 | 只有 `auth-forms.tsx` 的 SubmitButton 有 pending；`app/` 下无 `error.tsx`/`not-found.tsx`/`loading.tsx`；`components/ui/button.tsx` 无 loading/aria-busy；`sonner` 已装且 `app/layout.tsx:65` 已挂 Toaster，但业务侧几乎不调用 | 统一 toast/pending/aria-busy、骨架屏、`error.tsx`、`not-found.tsx`、`prefers-reduced-motion`、focus-visible 外环 | 手动 + Playwright 关键路径；grep `toast.` 覆盖保存/上传/主题/登录 |

## 2. 新用户数据审计（V3 再验）

`scripts/audit-new-user.ts` 对 `v3auditbase01@lunheng.app` 的直查结果：

```json
{
  "user": { "streak": 0, "longestStreak": 0, "weeklyScore": 0, "level": 1, "englishLevel": "CET4", "dailyMinutes": 15, "isDemo": false },
  "counts": { "sessions": 0, "completedSessions": 0, "conceptProgress": 0, "wordProgress": 0, "reviews": 0, "dailyStats": 0, "badges": 0, "notes": 0 },
  "books": [{ "level": "CET4", "_count": 60 }, { "level": "CET6", "_count": 60 }],
  "leaderboard": { "rankedUsers": 440, "ahead": 440, "impliedRank": 441 }
}
```

说明：`leaderboard` 里的 440 是**未过滤 `isDemo` 的裸查询**，页面查询已过滤（见下）。这条查询本身保留为「Demo 池存在且被隔离」的证据，不代表页面会展示。

### 2.1 逐页数据分类

| 页面 | 用户数据（必须为 0） | 全局/官方内容（可保留） | Demo 数据（仅 Demo 可见） | 基线实际 | 结论 |
|---|---|---|---|---|---|
| `/practice` | 今日次数、连续天数、本周 7 点、EXPRESSION 三指标/趋势 | 今日概念（程序正义等 128 概念）、15 分钟精讲、ONE SESSION | 第 12 次、Lv.7、连续 12 天 | 0 天、今天还没开始、暂无趋势、0/7 | ✅ 已正确，保持 |
| `/leaderboard` | 排名、分数、超过百分比、AI 观察、对比数据 | 「严格榜」规则说明 | 440 位演示学员、812 分、第 128 名 | 未上榜、共 0 位学习者、无法比较、AI 观察为条件文案 | ✅ 已隔离，保持 |
| `/knowledge` | 已练数、平均掌握、本周新增、待复习、最近添加、图谱节点 | 128 官方概念、7 分类、24 精讲 | Demo 的 86% 掌握、图谱 | 128 个概念、已练 0、平均掌握 0%、本周新增 0、待复习 0、图谱空态 | ✅ 已正确，保持 |
| `/english/vocabulary` | 已学词数、组号、retention、待复习、弱词、7 天柱状 | CET4/CET6 各 60 词 | 连续 12 天、+6%、79 | 需在 V3 再截图确认（V2 已修） | ⚠️ 复验 |
| `/english/shadowing` | 音素分、总分、录音时长 | 8 句素材 | 41/62/88 | 需在 V3 再截图确认（V2 已修） | ⚠️ 复验 |
| `/profile` | 概念数、平均分、连续天、徽章、头像 | 24 徽章定义（未获得为锁态） | Lv.7、812 分、12 天 | 0 概念 / — / 0 连续天 / 0/24 | ✅ 数字正确；头像是本轮缺口（A8） |
| `/` | 无 | 128/24/8/100 官方内容库 | 第 12 次、82 分、陈屿 | 假练习卡仍在 | ❌ A3 |
| `/login` | 无 | 无 | 「陈屿已练 12 天、128 个概念」 | 营销 aside + 演示统计仍在 | ❌ A3 |

### 2.2 必须守住的三条数据边界

1. 普通注册用户：所有计数来自 `Session/ConceptProgress/WordProgress/Review/DailyStat/Badge/Note`，当前 DB 全 0 → 页面必须全 0 / 空态。
2. Demo 用户：`User.isDemo = true`，streak 12 / 812 分 / Lv.7 只属于 Demo；排行榜查询必须 `isDemo: false`。
3. 440 位演示学员：确定性种子、永不进入真实榜；页面若为路演展示满榜，必须显著标注「演示数据」。

## 3. M0 结论与改造顺序

V2 已经解决了「新用户空态」与「Demo 隔离」两块硬骨头，V3 不需要推倒重来。按 V3 §13 执行：

1. **M0（本文件）**：命令基线、33+9 张截图、审计表、Git baseline。
2. **M1 视觉地基**：`mono` 纯白 token、玻璃 token、字号 token 与 346 处替换、深色 veil/photo/底板、`themeColor`。
3. **M2 登录/落地/演示**：删假卡与圆环、重写 Hero/登录文案、`demo-login-button`、Demo 改名「演示账号01」。
4. **M3 导航/资料**：`今日` label、删周数、`avatarUrl` schema/action/UI。
5. **M4 主题面板与交互**：单列全宽、滚轮/键盘、面板保持打开、toast/pending/skeleton/error/404、模拟与知识库单列。
6. **M5 Docker 实跑**：安装/引擎/构建/健康检查/持久化/`docs/DOCKER.md`。
7. **M6 QA 交付**：lint/typecheck/test/build、Playwright、新用户复审、截图、README/CHANGELOG/UI 文档、分里程碑 commit。

