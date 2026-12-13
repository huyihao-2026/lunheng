# V12 变更记录

日期：2026-12-13

## 词汇

- `features/english/actions.ts`：`reviewWord` 改顺序写，`reviewVocabulary` 返回失败；`revalidatePath` 不再让写失败连带回滚。
- `features/english/vocabulary-workspace.tsx`：`try/catch/finally`、`pendingRef` 防连点、失败 toast、按钮 pending。
- 新增 `app/(app)/english/vocabulary/loading.tsx`、`error.tsx`。
- 新增 `tests/e2e/v12.spec.ts`、`tests/unit/asr-health.test.ts`。

## 语音

- `lib/asr/config.ts`：model 读取 `ASR_MODEL`/`WHISPER_MODEL`。
- `app/api/asr/health/route.ts`：统一返回 provider/model/ok/latencyMs/error/simulated。
- `lib/asr/workers-ai.ts`：无 binding 返回 `WORKERS_AI_UNAVAILABLE`，不伪装成功。
- `lib/asr/transcribe.ts`：health 失败不缓存为成功；错误可读。
- `features/simulation/simulation-room.tsx`：底部显示真实 ASR 状态与麦克风状态；默认文字输入。

## 排行

- `prisma/seed.ts`：20 位演示学员，920/900/880/850/830/760/720/680，demo 812 第 6。
- `lib/queries/leaderboard.ts`：`demoCount` 独立统计；真实榜排除演示。
- `app/(app)/leaderboard/page.tsx`：演示徽章、虚线、分数单位、20 人横幅；新用户空榜。

## 验证

- `pnpm typecheck` / `pnpm lint` / 66 单测 / 16 Playwright / 20/20 build 全过。
- 生产 ASR 3 条真实请求 + 1 条 20s webm；截图与日志在 `shots/v12/`。
- Pages AI 仍 `WORKERS_AI_UNAVAILABLE`，未声明真实语音上线。

## Docker

- `lunheng:v12` 镜像 `6a746392494e`（2.31GB），容器 `lunheng` healthy，ASR `lunheng-asr` healthy。
- 容器内 BUILD_ID `9cfDymv5OxKnQH3HqNZel`；登录 200，Docker 内 Playwright 16/16 全过。
- `docker-compose.yml` 增加 `SEED_DEMO: "1"`，空库自动生成 20 人演示赛季；已重建容器卷并复核 812 分第 6。
