# 论衡 · V4 审计与验收（M0–M6）

> 时间：2026-12-06 · Asia/Shanghai
> 基线：V3 生产容器 `lunheng:v3`，`http://localhost:3000`
> 原则：先记录事实，再动车；本文数字来自实际查库、Playwright、Docker CLI。

## 1. 环境与启动

| 项 | 值 |
|---|---|
| 项目根 | `D:\传智杯国赛项目` |
| Node | `C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6\node.exe`（v22.23.4） |
| 包管理 | `node node_modules/pnpm/bin/pnpm.cjs` |
| Docker CLI | `C:\Program Files\Docker\Docker\resources\bin\docker.exe`，Engine 29.10.1 |
| 审计时容器 | `lunheng`，镜像 `lunheng:v3`，`Up (healthy)`，`3000->3000` |
| 数据 | `data/app.db`（SQLite），Docker volume `lunheng-data` |
| V3 提交 | `9598813 test(v3): 演示账号密码登录自检` |

生产 `/login` 返回 200；容器 healthcheck 正常。

## 2. 路由与交互基线

Playwright（1440×900，已登录 demo）逐个打开：

`/`、`/practice`、`/training`、`/training/topic`、`/training/procedural-justice`、`/simulation`、`/knowledge`、`/knowledge/procedural-justice`、`/knowledge/new`、`/english/vocabulary`、`/english/shadowing`、`/leaderboard`、`/profile`、`/settings`、`/sessions/s_demo_report`。

结果：全部 200（`/settings` 307 → `/profile#settings`）；console error、pageerror、HTTP≥400 均为 0。

导出：

```text
GET /api/account/export
200
content-type: application/json; charset=utf-8
content-disposition: attachment; filename="lunheng-learning-records.json"
```

未登录 `/login`、`/register` 正常；登录后访问认证页会跳 `/practice`。

### 2.1 已存在的 V3 修复（V4 保留）

- `app/(app)/settings/page.tsx`：`/settings` → `/profile#settings`。
- profile 导出从 `<Link>` 改原生 `<a href="/api/account/export">`。
- 训练面包屑「练习」→「今日」。
- 模拟 metadata 只保留「模拟面试」。
- compose `name: lunheng`；Dockerfile 显式 pnpm/openssl；entrypoint 用 node 执行 Prisma/Next。

## 3. 六类问题的审计结果

### 3.1 语音

文件：`features/training/use-recorder.ts`、`features/training/training-workspace.tsx`。

审计发现：

- 只依赖 Web Speech；`SpeechRecognition` 不存在时仅 `setError`，不切文字输入；
- `onerror` 只处理 `not-allowed`；`network`/`no-speech` 直接结束；
- `rec.start()` 抛错不降级；`stop()` 立即 abort，可能丢 final；
- UI 无音量/计时/KB/回放；有 `WHISPER_*` 配置但没有 `/api/asr`。

目标状态机与降级策略见 [VOICE.md](VOICE.md)。

### 3.2 字号

审计计数：

```text
text-[13px]   461
text-[14px]    47
text-[12px]     6
text-[11px]     1
导航 15px；主题 trigger 13px
```

问题：正文与说明过小，1440 下读感紧，390 下更明显。

### 3.3 主题面板

审计：

```text
#theme-panel 440×702
scrollHeight 854 / clientHeight 530
可见 7/10；需要内部滚动
滚轮直接 stepTheme，过渡闪跳
```

### 3.4 隐藏 BUG

- `/settings` 曾 404；profile 导出曾挂起（Link 预取 API）；
- 训练面包屑曾写「练习」；模拟 metadata 重复；
- 训练话题页缺 `TrainingTabs`，从训练进入话题后 tab 丢失；
- 通知红点与真实训练状态不一致；
- 排行榜 0 分用户仍显示名次/百分位。

### 3.5 概念库

审计：128 概念、24 deep；7 类实际 27/24/18/16/25/10/8，与 32/28/21/18/29/12/9 不一致。
目标：360 概念、7 类 52/52/52/52/52/50/50、60 deep + 300 brief。

### 3.6 Docker

审计时 v3 容器 healthy；V4 必须重新 build/up，不引用旧结论。CLI 不在 PATH，`credsStore=desktop` 导致首次 build 的 credential helper 失败。

## 4. 修复结果

| 项 | 结果 |
|---|---|
| 语音 | 录音状态机、计时/音量/KB/回放、停止后转写、ASR 兜底、失败转文字；fake mic 实测 4s/63KB/blob 回放；9 个单测 |
| 字号 | 13/14/15→16，11→12；661 处 16px，12px 仅品牌标签；按钮/输入 16 |
| 主题面板 | 464×640，10 行一屏、无内部滚动、40px 行高；移动 390×676 sheet；滚轮一次一个；10 主题截图 |
| 隐藏 BUG | `/settings` 307、导出 200 attachment、面包屑「今日」、模拟标题去重、训练话题 tab 恢复、全路由/标签矩阵通过 |
| 概念库 | 360 条、60 deep、7 类 52×5+50×2、slug/title/source 校验全绿；全站数字动态 |
| Docker | `lunheng:v4` ID `a64d83cc098e`，build 51.2s、healthy 12s、seed 360、登录 200、restart 数据保留 |

## 5. 验证命令与结果

```text
pnpm typecheck      ✓
next lint           ✓ No ESLint warnings or errors
pnpm test           ✓ 5 files / 28 tests
pnpm test:e2e       ✓ 5 passed (17.8s)
pnpm build          ✓ 19/19, BUILD_ID TrQD4Lyb26z7kUW1Yu8cM
scripts/check-concepts.ts  ✓ 360/60/52...
docker compose build ✓ lunheng:v4（容器内 BUILD_ID v4rLaIzKsdQJGosRln52L）
docker compose up -d ✓ healthy
```

截图：

- `shots/v4-acceptance/*-1440.png`、`*-390.png`（11 页 ×2）
- `theme-panel-1440/390/wheel.png`
- `voice-recording-1440.png`、`voice-recorded-1440.png`
- `v4-docker-login/practice/knowledge.png`
- `baseline-theme-panel.png`（审计基线）

## 6. 已知边界

- Docker 与本机 3000 不能同时占用；最终交付保持容器运行。
- 真实麦克风用 Chrome fake device 自动化；未覆盖所有浏览器 Web Speech 差异。
- Whisper 与真实模型调用无 Key，未在 CI 覆盖；401/未配置/mock 路径已测。
- 360 概念为 AI 辅助撰写 + 结构校验，学术表述建议按引用复核。
- 镜像 1.83GB，未做多阶段瘦身。

## 7. 结论

V4 六项问题均已修复并在真实构建/容器上验证；新用户空态、主题一屏、录音回放、360 概念库与 Docker 启停均达到验收条件。
