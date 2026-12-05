# 论衡 V3 改造记录（CHANGELOG）

> 执行依据：`DeepSeek_Harness_V3_改造提示词.md`（V3.0，1196 行）。
> 本文按 M0–M6 记录**实际做了什么、改到哪个文件、怎么验证、哪些没做到**。
> 原则：没跑通的不写"已完成"，不拿本地 `next start` 冒充 Docker。

- 起始提交：`674558d`（V2 末尾，含 `middleware.ts` 登录死循环修复）
- 分支：`master`
- 时间：2026-12-06

## 0. 十项任务总览

| # | 任务 | 状态 | 证据 |
| --- | --- | --- | --- |
| 1 | Docker 实跑 | **阻塞** | 无管理员权限 + WSL2 未启用；`docs/DOCKER.md` 记录全部原始输出与镜像侧修复 |
| 2 | 全站字号放大 | 完成 | 633 处小字号批量升级 + 8 个 fontSize token；`docs/UI_V3.md` §2 |
| 3 | 登录 / 落地重构 | 完成 | `app/page.tsx`、`components/auth/auth-shell.tsx` 重写；`shots/v3-acceptance/v3-landing-desktop.png`、`v3-login-desktop.png` |
| 4 | 深色主题降噪 | 完成 | `globals.css` 底图 .34 + 遮罩 + 暗色卡片；三套深色截图 `v3-theme-dark-*.png` |
| 5 | 演示账号直进 + 改名「演示账号01」 | 完成 | `demoLoginAction` / `DemoLoginButton`；落地与登录页均不再跳 `/login` |
| 6 | 默认纯白主题 | 完成 | `mono` → `纯白/PURE WHITE`，`themeColor #FFFFFF` |
| 7 | 导航「练习」→「今日」、删「第 49 周」 | 完成 | `nav-config.ts:19`、`practice/page.tsx` 删除 `isoWeek` |
| 8 | 头像上传 / 预览 / 保存 / 移除 / 持久化 | 完成 | `features/profile/avatar-upload.tsx`；端到端实测 32KB JPEG 落库 |
| 9 | 主题面板单列全宽 + 滚轮切换 | 完成 | 440px 单列、10 行、滚轮/↑↓/Esc/焦点/aria-live 全部实测 |
| 10 | 交互反馈 | 完成 | `SubmitButton`、`ProfileSaveButton`、`loading.tsx`、`error.tsx`、`not-found.tsx`、toast、hover/press/focus |

## 1. 里程碑与提交

| 里程碑 | 提交 | 内容 |
| --- | --- | --- |
| M0 | `7791d32` | `docs/V2_AUDIT.md` 追加 V3 审计（A1–A10 + 新用户数据审计）、截图脚本 |
| M1–M3 | `9a53225` | 纯白 token / 字号体系 / 深色降噪 / 落地与登录重构 / 演示账号直进 / 导航改名 / 头像上传 |
| M4 | `04e271b` | 主题面板重做、模拟与知识库单列、骨架屏 / 404 / 错误页 / 提交态 |
| M5–M6 | `166738c` | 镜像修正（pnpm 11 / next.config / entrypoint / healthcheck）、容器等价验证、`docs/DOCKER.md`、`docs/UI_V3.md`、验收截图、E2E 与空态修复、README |

## 2. M0：审计基线

- 完整跑通 `install → typecheck → lint → test`，19 个单测通过。
- 用 `scripts/v3-audit-shots.mjs` 拍 33 张基线截图（1440 + 390），并注册新用户
  `v3auditbase01@lunheng.app` 做数据审计。
- 发现并写入 `docs/V2_AUDIT.md`：落地页假练习卡（第 12 次 / 82 分 / NEXT 浮层 / 大圆环）、
  登录页大圆环与「已练 12 天」、练习页「第 49 周」、导航「练习」、头像无上传、主题面板三列小卡、
  9–11px 小字号 633 处。

## 3. M1：设计地基

- `app/globals.css`
  - `mono` token 全量换成纯白（canvas 255 / ink 17 / line 226 / accent 34 …）；
  - 新增玻璃 token（`--glass-bg`、`--glass-bg-alpha .62`、`--glass-sheen`、`--glass-shadow`）；
  - `.label-caps` 10.5→12px、`.pill` →13px、`.input-base` →15px；
  - `.theme-photo` 深色 `.34 + saturate(.78) brightness(.68) contrast(.96)`；
  - `html[data-tone="dark"]` 下 `.card / .glass / .card-flat` 改为白色薄层，`.theme-panel` 深色玻璃。
- `tailwind.config.ts` 新增 `display / h1 / h2 / h3 / body / body-sm / caption / label` 八个 fontSize token。
- `app/layout.tsx` `themeColor` 改 `#FFFFFF`；`lib/theme/themes.ts` 的 `mono` 改名「纯白 / PURE WHITE」。
- `scripts/v3-typography.mjs` 一次性把 9–11.5px 提到 13px、12→13.5、12.5→14、13/13.5/14→15：
  实际替换 **633 处 / 38 个文件**，之后手工补 `8.5px` 的 3 处。
- 坑：改完 `tailwind.config.ts` 必须重启 `next dev`，否则 `text-display` 等自定义字号不生成，H1 会退化成 16px（已复现并修正）。

## 4. M2：落地页 / 登录页 / 演示账号

### 4.1 落地页 `app/page.tsx`（重写）

- 删除：`TODAY'S PRACTICE` 假练习卡（第 12 次 / 程序正义 / 82 分 / 88-74-80）、`NEXT` 浮层、三个装饰大圆环。
- 新结构：顶栏 → Hero（左文案 + 右「读 15 分钟 / 讲 3–5 分钟 / 复盘 立刻」三层玻璃卡）→ 128/24/8/100 数据条 →
  怎么练 → 四种练法 → 为什么是论衡 → Footer。
- CTA：主 `开始今天的 15 分钟` → `/register`；次 `直接体验演示账号` → `DemoLoginButton` **直接提交** `demoLoginAction`。
- 文案：`AI 逻辑表达训练场` / `每天 15 分钟，练会把话说清楚。` / 副标题按提示词原文。

### 4.2 登录 / 注册 `components/auth/auth-shell.tsx`（重写）

- 删除左侧营销 aside、大圆环玻璃球、`DEMO DATA` 区块、`「陈屿」已练 12 天`。
- 改为全屏背景 + 可读遮罩 + 居中 460px 玻璃卡：Logo → 标题 → 副标题 → 表单 → 主按钮 → 次入口 → 演示区 → 隐私行。
- 登录页标题 `登录论衡`，注册页标题 `开始第一次训练`；演示区文案
  `没有账号？直接体验演示账号` + `演示账号01 已准备完整训练数据，可浏览全部页面。`

### 4.3 演示账号

- 新增 `components/auth/demo-login-button.tsx`（`useActionState` + `useFormStatus`，pending 文案「正在进入演示…」，
  失败 `toast.error`）。
- `features/auth/actions.ts`：抽出 `ensureDemoSession()`，`demoLoginAction()` 与 `demoLoginStateAction()` 共用；
  已存在 Demo 时把名字纠正为「演示账号01」，**只动 `isDemo` 用户**，同邮箱真实用户不碰。
- `lib/constants.ts` 的 `DEMO_NAME = "演示账号01"`（不能写在 `"use server"` 文件里导出常量，会触发
  `Only async functions are allowed to be exported in a "use server" file`，已踩坑并修正）。

## 5. M3：导航 / 头像 / 新用户数据

### 5.1 导航与练习页

- `components/shell/nav-config.ts:19`：`练习` → `今日`（href 仍 `/practice`，移动 TabBar 同步）。
- `app/(app)/practice/page.tsx`：删除 `isoWeek()` 与「第 N 周」，日期行只剩 `SUN · 12/06`；
  删除主卡右侧装饰圆环与 215px 光泽球，换成「TODAY'S NOTE / 今日提醒」三条实操提示。

### 5.2 头像上传（M3 核心）

- `prisma/schema.prisma`：`User.avatarUrl String?`（保留 `avatarSeed`），`prisma db push` 同步。
- `features/profile/avatar-upload.tsx`：点击头像/相机按钮开文件选择（`aria-label="更换头像"`），
  客户端中心方裁 + canvas 320×320 + JPEG 自适应质量压到 ≤120KB，object URL 预览，
  可「移除头像」，隐藏域 `name="avatarUrl"` 随基础资料表单一起提交，全程 `aria-live` 提示。
- `features/profile/actions.ts`：`normalizeAvatar()` 校验 `data:image/(jpeg|png|webp);base64,` 前缀、base64 字符集、
  解码字节 ≤120KB；非法则 `redirect("/profile?error=avatar")`；空串存 `null`。
- 端到端实测（`scripts/v3-avatar-test.mjs`，Demo 登录 → 上传 `public/themes/bamboo.jpg` → 保存 → 刷新）：

```
beforeImages 0
previewPrefix data:image/jpeg;base64   previewBytes 32150
persistedPrefix data:image/jpeg;base64 persistedImages 1
toastText "资料已保存"                 errors []
```

### 5.3 新用户数据审计（V3 关键验收）

新注册用户 `v3auditprod01@lunheng.app`（生产模式下、独立数据库）实测：

```json
{ "sessions":0,"completedSessions":0,"conceptProgress":0,"wordProgress":0,
  "reviews":0,"dailyStats":0,"badges":0,"notes":0,
  "streak":0,"weeklyScore":0,"level":1,"isDemo":false }
```

逐页表现（截图 `shots/v3-prod/new-*.png`）：

| 页面 | 显示 | 结论 |
| --- | --- | --- |
| `/practice` | 今日 15 分钟、连续 0 天、今天还没开始、0/7、表达「暂无趋势」 | 无假数据 |
| `/leaderboard` | 未上榜、共 0 位学习者、完成第一次训练后进入排行榜 | Demo 已隔离 |
| `/knowledge` | 128 个概念、已练 0、平均掌握 0%、本周新增 0、待复习 0、图谱空态 | 128 是官方总量 |
| `/english/vocabulary` | 0/20、retention 0 / —、无假柱状 | 无假数据 |
| `/profile` | 0 概念 / — 平均分 / 0 连续天 / 0/24 徽章、头像可上传 | 无假数据 |
| `/` `/login` | 只有产品介绍与演示入口，不出现「已练 12 天 / 128 概念」 | 合格 |

## 6. M4：主题面板 / 单列 / 交互

### 6.1 主题面板（`components/theme/theme-switcher.tsx` 重写 + `globals.css`）

- 面板 440px 单列，行高 56–64，48×48 缩略图，名称 15px + 说明 13px + 右侧勾选/类型，当前项左侧 2px 指示条。
- 选择后**不关闭**；`Esc` 关闭并回焦触发按钮；打开时焦点进第一项；`↑↓` 循环、`Enter` 选中。
- 滚轮切换：`{ passive:false }`、280ms 节流、循环、立即应用；移动端与输入控件上不拦截。
- 实测（`scripts/v3-theme-panel-test.mjs`）：

```json
{ "panelWidth":440, "panelHeight":702, "rows":10, "rowWidth":406, "thumbWidth":48,
  "afterPick": { "open":true, "theme":"bamboo", "announce":"已切换到 竹影" },
  "afterWheel": { "theme":"mist", "open":true },
  "afterWheelUp": { "theme":"bamboo" },
  "afterEsc": { "open":0, "focusIsTrigger":"外观与主题，当前竹影" },
  "mobile": { "width":374, "bottom":8 } }
```

- 坑：曾用 PowerShell `-replace` 批量改 `text-[12px]`，方括号被当成字符类，把文件写成非 UTF-8 并损坏；
  已改用整文件写入。**教训：不要用正则批量改含方括号的 Tailwind 类名。**

### 6.2 单列布局

- `simulation/page.tsx`：场景卡整行（左序号+模式 / 中标题+面试官+描述+3 chips / 右题数+开始），`min-h 172px`；右栏 1280px 以下下沉。
- `knowledge/page.tsx`：概念行单列 132 | 1fr | 150，标题 21px、定义 15px 两行截断，右来源+进度+箭头，行高 ≥104px。

### 6.3 交互反馈

- `components/ui/button.tsx` 增加 `loading`（spinner + `aria-busy`）；新增 `submit-button.tsx`（`useFormStatus`）。
- 骨架屏 `app/(app)/loading.tsx` + practice / knowledge / leaderboard / vocabulary 各自 `loading.tsx`，扫光动画 1.5s。
- `app/(app)/error.tsx`（重试 / 回到今日）、`app/not-found.tsx`（404）、页面切换 190ms `page-enter`。
- 全局 hover 抬升 1px、active `scale(.985~.995)`、`focus-visible` 2px 外环；`prefers-reduced-motion` 降级。

## 7. M5：Docker（阻塞，已修复镜像侧问题）

- 真实环境：非管理员、WSL2 Disabled、无 Docker CLI；
  `winget install Docker.DockerDesktop` 因无法提权失败（exit `4294967291`），`dism` 报 `Error: 740`。
  详见 `docs/DOCKER.md`。
- 发现并修复一个会让 `docker build` 必然失败的 bug：pnpm 11 用 `allowBuilds` 取代 `onlyBuiltDependencies`，
  旧配置导致 `pnpm install --frozen-lockfile` 以 `ERR_PNPM_IGNORED_BUILDS` 退出 1；
  修复后干净副本 install **exit 0 / 15.9s**。
- Dockerfile：固定 `pnpm@11.28.5`、补 COPY `next.config.ts`/`tsconfig.json`、加 `HEALTHCHECK`、
  新增 `docker-entrypoint.sh`（`db push` → 空库播种 → `next start`）。
- 无 Docker 条件下复刻 builder 阶段：干净副本 install + generate + build 全部通过（见 §8）。
- 运行阶段用独立数据目录模拟 `/app/data`：空库建表、首次播种、二次启动跳过播种、重启后数据仍在。

## 8. M6：全量验证

（构建与测试输出见本节末尾表格；每项均为本机真实执行。）

### 8.1 质量门（生产构建）

| 项目 | 命令 | 结果 |
|---|---|---|
| 类型 | `node node_modules/typescript/bin/tsc --noEmit` | exit 0，无错误 |
| Lint | `next lint` | ✔ No ESLint warnings or errors |
| 单元 | `vitest run` | 4 files / **19 passed**（srs 5、chunk 3、evaluation 5、shadowing 6） |
| 构建 | `next build`（`DATABASE_URL=file:./data/app.db`） | exit 0，18 条路由 + middleware，First Load JS 102 kB，BUILD_ID `qB4YbLA66gZ3KytxoYRZf` |
| E2E（开发模式） | `playwright test` | **5 passed**（25.3s） |
| E2E（生产模式 `next start`） | `playwright test` | **5 passed**（11.5s） |

> E2E 覆盖：演示账号直达 → 练习/报告/模拟/知识库/排行、未登录拦截、新用户空态、主题持久化、390 宽无横向滚动。

### 8.2 验收截图（`shots/v3-acceptance/`，13 张，生产构建实拍）

`v3-landing-desktop` / `v3-landing-mobile` / `v3-login-desktop` / `v3-practice-desktop` /
`v3-theme-panel` / `v3-theme-panel-mobile` / `v3-theme-dark-bamboo` / `v3-theme-dark-forest` /
`v3-theme-dark-mountain` / `v3-theme-dark-bamboo-390` / `v3-knowledge-list` / `v3-simulation-list` / `v3-profile-avatar`。

`v3-docker-ps.png`、`v3-docker-login.png`、`v3-docker-practice.png` **未生成**：本机无 Docker 权限，
按 §10 要求不伪造，`docs/DOCKER.md` 已列出管理员侧复现命令与期望输出。

### 8.3 新用户复审截图（`shots/v3-final/`，37 张）

脚本 `scripts/v3-audit-shots.mjs` 注册 `v3auditfinal03@lunheng.app`，逐页 1440 + 390 实拍，ERRORS `[]`：
`new-practice`（第 N 次=今天还没开始、连续 0 天、暂无趋势）、`new-leaderboard`（未上榜 / 共 0 位学习者）、
`new-knowledge`（128 概念 / 已练 0 / 本周新增 0 / 图谱空态）、`new-vocabulary`（今日已学 0、RETENTION 0 + —）、
`new-shadowing`（得分/时长/置信度/发音准确/重音节奏/流利连贯 全为 —）、`new-profile`（0 概念 / — / 0 连续天 / 0/24 徽章 / 可上传头像）。
数据库侧：sessions / conceptProgress / wordProgress / reviews / dailyStats / badges / notes 全 0。

### 8.4 数据一致性

| 场景 | 结果 |
|---|---|
| 普通注册用户 | 全页 0 数据；排行榜「未上榜 / 共 0 位学习者」；知识库 128 为官方总量 |
| Demo 账号 | 12 天 / 812 分 / 128 概念 / 7 徽章，头像可上传并持久化 |
| 440 演示学员 | 仅存在于 `SEED_DEMO=1` 的库；排行榜查询带 `isDemo=false`，未混入真实榜 |
| 空库首次启动 | `docker-bootstrap.mjs` 播种 1 Demo + 128 概念 + 8 场景 + 120 词；二次启动跳过 |

### 8.5 自动自检（`scripts/v3-final-check.mjs`，生产构建实跑）

```json
{
  "theme": { "htmlTheme": "mono", "htmlTone": "light", "bodyBg": "rgb(255, 255, 255)", "colorScheme": "light" },
  "landing": { "hasFakeCard": false, "h1": "每天 15 分钟， 练会把话说清楚。", "demoButton": true, "demoLinksToLogin": false },
  "demoEntry": { "finalUrl": "/practice", "greeting": "夜深了，演示账号01。今天只练这 15 分钟。" },
  "nav": { "labels": ["今日","训练","模拟","英语","知识库","排行"], "hasWeekNumber": false, "dateLine": "SUN · 12/06" },
  "themePanel": { "width": 434, "rows": 10, "rowWidths": [400], "rowHeights": [61], "thumb": 47, "activeLabel": "纯白" },
  "typography": { "navLink": 15, "primaryButton": 15, "minRenderedFont": 12 },
  "pages": { "/practice": 200, "/training": 200, "/simulation": 200, "/english/vocabulary": 200, "/english/shadowing": 200, "/knowledge": 200, "/leaderboard": 200, "/profile": 200 },
  "dark": { "theme": "bamboo", "tone": "dark", "color": "rgb(241, 237, 228)", "scheme": "dark" },
  "static": { "reducedMotion": true, "skeleton": true, "pageEnter": true, "darkPhotoFilter": true, "themePanel440": true, "isoWeekRemoved": true, "navToday": true },
  "errors": []
}
```

- 面板 `width: 434 / row 400` 是 180ms 入场缩放动画（`scale .986`）采样时的瞬时值，CSS 定义值为 `440px`（`themePanel440: true`）。
- `minRenderedFont: 12` 只出现在 `.label-caps` 英文标签与徽章名（规范允许标签 12px、英文大写 ≥11px）；中文正文与辅助文案均 ≥13px。
- 密码登录同样可用：`scripts/v3-password-login-check.mjs` 用 `demo@lunheng.app` / `Lunheng2026!` 走表单 → `/practice`（`{"ok":true}`）。

## 9. 剩余风险

1. **Docker 未实跑**：本机无权限，`docs/DOCKER.md` 已给出管理员命令；镜像内启动脚本只做了等价验证。
2. SQLite + 单进程：并发写入能力有限，比赛演示够用。
3. Demo 用户与新用户共用同一套页面逻辑，仅靠 `isDemo` 过滤；新增查询时需继续带 `isDemo` 条件。
4. 头像存 base64 于 SQLite，单用户上限 120KB，不适合大规模生产。
5. 440 位演示学员仍存在于 `SEED_DEMO=1` 的库中（排行榜已过滤），生产部署应使用不带该开关的种子。
