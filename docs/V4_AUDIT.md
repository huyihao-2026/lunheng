# 论衡 V4 审计报告（M0）

> 时间：2026-12-06 19:47–19:55（Asia/Shanghai）
> 基线：V3 生产容器 `lunheng:v3`，`http://localhost:3000`
> 原则：先记录事实，再动车。本文所有数字来自实际查询、Playwright 或 Docker CLI。

## 1. 环境与启动

| 项 | 值 |
|---|---|
| 项目根 | `D:\传智杯国赛项目` |
| Node | `C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6\node.exe`（v22.23.4） |
| 包管理 | `node node_modules/pnpm/bin/pnpm.cjs`（项目本地 pnpm） |
| Docker CLI | `C:\Program Files\Docker\Docker\resources\bin\docker.exe`，Server 29.10.1 |
| 当前容器 | `lunheng`，镜像 `lunheng:v3`，`Up (healthy)`，端口 `3000->3000` |
| 数据 | `data/app.db`（SQLite），Docker volume `lunheng-data` |
| Git V3 提交 | 最近 `9598813 test(v3): 演示账号密码登录自检` |

生产页面 `/login` 返回 200；容器 healthcheck 正常。

## 2. 路由与交互基线

Playwright（1440×900，已登录 demo）逐个打开：

`/`、`/practice`、`/training`、`/training/topic`、`/training/procedural-justice`、`/simulation`、`/knowledge`、`/knowledge/procedural-justice`、`/knowledge/new`、`/english/vocabulary`、`/english/shadowing`、`/leaderboard`、`/profile`、`/settings`、`/sessions/s_demo_report`。

结果：全部返回 200（`/settings` 307 → `/profile#settings`）；console error、pageerror、HTTP≥400 均为 0。

导出接口：

```text
GET /api/account/export
200
content-type: application/json; charset=utf-8
content-disposition: attachment; filename="lunheng-learning-records.json"
```

未登录 `/login`、`/register` 正常；登录后访问认证页会跳 `/practice`。

### 2.1 已存在的 V3 修复

工作树中已有、V4 必须保留：

- `app/(app)/settings/page.tsx`：`/settings` → `/profile#settings`；
- `app/(app)/profile/page.tsx` 导出改为原生 `<a>`，不再触发 RSC prefetch；
- `app/(app)/training/[conceptId]/page.tsx` 面包屑「今日」；
- `app/(app)/simulation/page.tsx` metadata「模拟面试」；
- `docker-compose.yml` `name: lunheng`；
- `Dockerfile` builder 安装 pnpm@11.28.5 + openssl/ca-certificates，runner 安装 openssl/ca-certificates；
- `docker-entrypoint.sh` 用 `node node_modules/prisma/build/index.js db push` 与 `node node_modules/next/dist/bin/next start`；
- `prisma/schema.prisma` generator `binaryTargets = ["native", "debian-openssl-3.0.x"]`。

### 2.2 标题审计

根 layout 使用：

```ts
title: { default: "论衡 · AI 逻辑表达训练场", template: "%s · 论衡" }
```

各页 title 为「模拟面试」「随机话题」「排行榜」等，未出现「论衡 · 论衡」重复。此项现状合格，V4 回归覆盖。

## 3. 六个问题的根因

### 3.1 Docker 后网页无法打开

V3 已有一轮修复并跑通（见 §2.1），但当前源码未重新构建为 V4 镜像。V4 必须重新执行 `docker compose build` / `up -d` / `restart` 并记录真实结果，不能引用 V3。

### 3.2 语音：无法实时转写 / 像没录到

`features/training/use-recorder.ts`（245 行）：

- 只有 `idle | requesting | recording | stopped | denied | unsupported`，没有 `recorded` / `error`；
- `MediaRecorder.start()` 未传 timeslice，`audioUrl` 只在 `onstop` 后生成；
- 无音量级别、无字节数、无回放、无转写状态；
- Web Speech 不存在时只 `setError` 并切文字，不会自动进入服务端 ASR；
- `onerror` 只处理 `not-allowed` / `service-not-allowed`；
- `stop()` 立即 `recognizer.abort()` 并 teardown，可能丢失最后一段 final；
- 没有 `/api/asr`，虽然 `.env` 有 `WHISPER_*`。

`features/training/training-workspace.tsx`（483 行）：

- voice 波形是固定数组动画，不反映真实音量；
- 停止后只显示「已停止」，没有 audio 回放、字节数、时长证据；
- 错误色用 `accent` 而非 `danger`；
- 无「正在转写」/ASR 降级状态。

结论：录音通常成功，但 UI 没有证据；Web Speech 在部分浏览器不可用时无兜底。V4 按 §2 状态机 + `/api/asr` + 回放/字节/音量修复。

### 3.3 字号偏小

实测：

```text
text-[13px] 461 处
text-[14px] 47 处
text-[12px] 6 处
text-[11px] 1 处
```

与 V4 §3 描述一致。目标：正文/说明/表单 ≥16px，导航 ≥16px，仅 label-caps 允许 12px；清理 13/14/11。

### 3.4 主题面板一屏看不全 / 滚轮跳

`components/theme/theme-switcher.tsx`（421 行）：

- 面板 440×702，`scrollHeight=854`，`clientHeight=700`，`overflow-y:hidden`；
- 只显示基础 3 + 底图 4 = 7/10，朱砂/远山/花窗、自定义、模式、底部被裁切；
- 每项约 61px，含 44px 缩略图、15px 名称、13px 描述；
- 4 个 section 标题；
- wheel 阈值 2px、280ms debounce，切换后 `scrollIntoView({block:"nearest"})`，导致面板内容滚动/跳。

截图：`shots/v4-acceptance/baseline-theme-panel.png`。

### 3.5 隐藏 BUG

| 项 | 现状 | V4 动作 |
|---|---|---|
| `/settings` | 307 → `/profile#settings` | 保留并回归 |
| 导出 | 原生 a，200 attachment | 保留并回归 |
| 训练面包屑 | 「今日」 | 全页检查 |
| 模拟标题 | 「模拟面试」 | 防止重复模板 |
| 主题 7/10 | 复现 | §3.4 修复 |
| 通知红点 | `user.todayTrained` 时隐藏 | 回归 |
| 假数据 0/8%/440 | V3 已修 | 复验新用户与 demo |
| 主题持久化 | cookie + localStorage | 回归 |
| 移动底栏遮挡 | 已有 padding | 390 全页复验 |

路由/标签矩阵需在 V4 构建后重跑：训练概念/话题，模拟四模式，知识库全部/最近/掌握度/分类/搜索/新建，英语词汇/跟读/四级六级/上下组/换书，排行全部/好友/同水平，资料信息/设置/导出/退出。

### 3.6 概念 128 太少

数据库：`concepts=128`，`deep=24`。主 domain：

```text
心理学 16 / 政治哲学 27 / 社会学 8 / 经济学 18
英语表达 25 / 语言学 10 / 逻辑与论证 24
```

deep 分布：心理 5 / 政治 5 / 社会 2 / 经济 5 / 英语 2 / 语言 2 / 逻辑 3。

V4 目标 ≥360，7 类 52/52/52/52/52/50/50，60 deep + 300 brief。现有 24 deep，需新增 36 deep + 232 brief；内容必须真实、来源非空、无重复。

## 4. V3 已有 vs 本轮新增

| 类别 | V3 已有 | V4 新增 |
|---|---|---|
| 主题 | 10 主题、IndexedDB 上传、auto/random | 面板一屏、44px 行、无滚动跳、双层淡入 |
| 英语 | CET4/CET6、组数/组大小、空态 | 字号提升、标签矩阵回归 |
| 排行 | demo 隔离、未上榜 | 字号/移动回归 |
| 概念 | 128 / 24 deep | ≥360 / 60 deep |
| 语音 | MediaRecorder + Web Speech | 状态机、音量/字节/回放、ASR 兜底 |
| Docker | v3 跑通 | v4 真实重建并记录 |
| 字号 | 13/14 为主 | 16px 基线 |

## 5. 本轮改造计划

- **M0 审计**：本文 + 基线截图 + 路由矩阵（完成）。
- **M1 语音**：`use-recorder` 状态机、音量/字节/回放、三级转写、`/api/asr`、单测/组件测/E2E。
- **M2 字号+主题**：token 化，清 13/14/11；面板 10 项一屏、滚轮过渡、双层背景。
- **M3 隐藏 BUG**：路由/标签矩阵、通知、主题持久化、移动底栏、标题。
- **M4 概念 360**：拆 seed 文件、232 新增、校验脚本、动态数字、分页/搜索。
- **M5 Docker**：真实 build/up/restart、日志、截图、DOCKER.md。
- **M6 QA**：typecheck/lint/test/build/e2e、截图矩阵、文档、commit。

## 6. 验收命令

```powershell
node node_modules/typescript/bin/tsc --noEmit
node node_modules/next/dist/bin/next lint
pnpm test
pnpm build
pnpm test:e2e
node scripts/check-concepts.mjs
node shots/v4-smoke.cjs
docker compose config
docker compose build
docker compose up -d
docker compose ps
```

## 7. 已知边界

- Docker 必须停宿主 3000 才能 `up`，会短暂中断。
- 真实麦克风无法在 CI 验证，使用 Chrome fake device + `/api/asr` mock。
- 360 概念新增内容需人工抽检，脚本只能校验字数/来源/重复，不能判断学术正确性。
- 本机字体 `Noto Serif SC` 为本地副本，Docker 镜像需包含 `public/fonts`。
