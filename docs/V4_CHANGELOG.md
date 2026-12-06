# V4 改造记录

> 基线：V3 `9598813`。V4 不重写项目，只修语音、字号、主题面板、隐藏 BUG、概念库与 Docker。
> 以下命令与数字均为 2026-12-06 本机实跑结果。

## M0 · 基线审计与保留修复

- 补写 `docs/V4_AUDIT.md`：环境、路由/标签矩阵、语音代码、主题面板、字号、新用户数据、Docker/启停。
- 保留 V3 工作树修复并纳入提交：`/settings` 重定向、profile 导出改原生 `<a>`、训练面包屑「今日」、模拟 metadata 去重、compose 项目名、Docker 入口。

提交：`938cf9e M0: audit V3 baseline and preserve root fixes`

## M1 · 语音：看得见、留得住、可降级

- 重写 `features/training/use-recorder.ts`：
  - `RecorderState = idle | requesting | recording | stopping | recorded | error`
  - `TranscriptState = idle | connecting | listening | finalizing | done | unsupported | error`
  - 权限/设备错误中文映射；失败自动切文字输入。
  - `MediaRecorder.start(1000)`、Analyser 音量、计时、KB、300s 上限、停止后保留 blob + `audioUrl`。
  - Web Speech 分级：final 追写、interim 预览、network/no-speech 不阻塞录音、停止先 finalize 再 abort。
  - 服务端 ASR 兜底：仅在 `serverAsrEnabled` 时调用；未配置时明确「浏览器无实时转写」并保留录音。
- 新增 `app/api/asr/route.ts`：登录、限流 10 次/分钟、≤25MB/≤300s、webm/wav/mpeg、mock/whisper 双模式、音频不落盘。
- 新增 `lib/voice/voice-utils.ts`：错误映射、formatBytes、WAV 编码。
- `training-workspace` 录音态/转写态/回放/重录/错误提示；`topic-workspace` 适配新状态名。
- 测试 `tests/unit/voice.test.ts` 9 项；`scripts/v4-voice.mjs` fake mic 实测录音 4s/63KB/回放/文字提交报告。

提交：`da65815 M1: make voice capture visible, recoverable, and ASR-backed`

## M2 · 字号与主题面板

- 字号：13/13.5/14/15 → 16px，11 → 12px；43 个文件。最终 661 处 16px，12px 仅品牌标签。
- `.btn` / `.pill` / `.input-base` / `.textarea-base` 全部 ≥16；面包屑、徽章、说明、按钮同步。
- 默认 `mono` 从 V3 的「纯白」恢复为 V4 要求的「墨白」：暖灰纸底 `#E5E4E1`、墨色字 `#25231F`，非纯黑纯白；`themeColor` 同步。
- 主题面板：单列 10 行，464×640，40px 行高，10 项一屏；删除 `scrollIntoView`；滚轮 20px/260ms；移动 390×676 底部 sheet。
- 双背景交叉淡入、切换只改 token、不重挂载；`aria-live` 反馈。

提交：`3f33f7a M2: enlarge type scale and fit theme panel in one screen`

## M3 · 隐藏 BUG 与路由/标签矩阵

- 修复训练话题页缺少 `TrainingTabs`。
- 修复 `/settings`、导出、面包屑、模拟标题；全路由矩阵 18 页 200/307，console/pageerror/404 = 0。
- 标签矩阵：训练概念/话题、知识库分类/搜索、英语 CET/组、排行 scope、profile#settings、模拟房间全部可点。

提交：`d8792e2 M3: cover hidden routes and tab matrix`

## M4 · 概念库 360

- 保留原 128，新增 232：政治 25、逻辑 28、经济 34、心理 36、英语 27、语言 40、社会 42。
- 7 类目标 52/52/52/52/52/50/50；60 deep + 300 brief。
- 拆分 `prisma/seed-data/concepts/{politics,logic,economics,psychology,english,linguistics,sociology,index}.ts`，`concepts/index.ts` 统一导出。
- seed 合并 + 幂等校验：总数 360、slug/title 唯一、sources 非空；`scripts/check-concepts.ts` 全绿。
- 全站数字动态：360 / 60 / 300 / 120；训练入口、知识库、落地页、seed 文案。

提交：`ad22d9d M4: expand official concept library to 360 entries`

## M5 · Docker 真实构建与运行

- 修复 `docker compose` 项目名、entrypoint、Prisma openssl、bootstrap 空库播种。
- `lunheng:v4` 镜像 ID `e95d2fa607b7`，1.83GB；build 49.2s（Next 20.3s），容器 healthy 12s。
- 容器内 `db push` + seed：360 概念/60 deep/30 话题/8 场景/120 词/1 demo。
- 登录 200、demo 练习、知识库 360、重启数据保留；启动脚本 `scripts/start-local.ps1` 支持 3002。
- 完整日志与失败修复见 [DOCKER.md](DOCKER.md)。

提交：`7c9ed45 M5: verify Docker v4 build, health, restart, and seeded data`

## M6 · 最终 QA

- `pnpm typecheck` / `next lint` / `pnpm test`（28）/ `pnpm test:e2e`（5）/ `next build`（19/19）。
- 最终 BUILD_ID `usjWcmS45yZmnTf-ZWEDz`；Docker 容器内 BUILD_ID `ifdwLyR4j0iLemYu-DQos`。
- 11 页 ×1440/390 截图：`shots/v4-acceptance/`，无 console error、无横向溢出。
- 文档：V4_AUDIT、V4_CHANGELOG、VOICE、THEME、CONCEPTS、DOCKER、README、TEST_PLAN。

## 已知边界

- 真实麦克风只用 Chrome fake device 自动化；未覆盖所有浏览器 Web Speech 差异。
- Whisper / 真实模型未在 CI 覆盖（无 Key），但 401、未配置、mock 路径已覆盖。
- Docker 镜像未做多阶段瘦身。
