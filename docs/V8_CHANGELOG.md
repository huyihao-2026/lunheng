# V8 语音与信息简化变更记录

> 基线：V7 `756f784`  
> 目标：不依赖 `window.SpeechRecognition` 完成录音转写；统一四个语音页面；删除干扰文案。

## M1 本地 ASR

- 新增 `lib/asr/config.ts`、`lib/asr/transcribe.ts`。
- 重写 `app/api/asr/route.ts`：整段 + `?mode=chunk&sessionId&seq`。
- 新增 `app/api/asr/health/route.ts`。
- `docker-compose.yml` 增加 `asr` 服务（faster-whisper-server CPU）。
- `.env.example` / `.env` 改 whisper 配置。
- 新增 `scripts/download-asr-model.ps1` / `.sh`（hf-mirror）。
- `asr-models/`、`WHISPER_API_KEY` 不进入 Git。

## M2 分块转写

- 新增 `public/worklets/pcm-capture.js`：16k mono、2.5s、0.2s overlap。
- 新增 `lib/voice/wav.ts`、`lib/voice/merge.ts`。
- 重写 `features/training/use-recorder.ts`：
  - 删除 SpeechRecognition；
  - MediaRecorder 音频 + AudioWorklet 分块；
  - 顺序队列、停止等队尾、final 整段；
  - 失败保留文字/录音、重试；
  - `lang` 传给 chunk/final。
- `stripTrailingRepeat` 清理截断音频的尾部重启重复。

## M3 页面接入

- `app/(app)/training/[conceptId]/page.tsx` 删除 `serverAsrEnabled`。
- `features/training/training-workspace.tsx`：
  - 转写状态「正在听写 · 第 N 段 / 正在整理 / 转写完成 / 转写待重试」；
  - 状态区与重试；
  - 手机与桌面共用。
- `app/(app)/training/topic/page.tsx` + `features/topic/topic-workspace.tsx`：转写状态、重试。
- `app/(app)/simulation/[sessionId]/page.tsx` + `simulation-room.tsx`：底部状态/重试。
- `app/(app)/english/shadowing/page.tsx` + `shadowing-workspace.tsx`：等录音处理完成再评分；Tutor 只基于转写。
- `lib/english/shadowing.ts` 文案由「演示评分」改「评分」。

## M4 文案清理

删除/替换：

- 训练页 `TRAINING / 训练`、`两种练法…`、`TAB / 另一个练法`。
- 模拟页 `SIMULATION / 面试模拟`、`不是题库…`、`DEMO MODE` 卡。
- 知识库 `KNOWLEDGE BASE`、`不是收藏夹…`。
- 话题页 `TRAINING`。
- 词汇页 SM-2 长说明、页脚提示。
- 练习页日期行、AI 选题 chip 的常驻展示。
- 资料页公开信息说明。
- 训练概念页演示模式半句、训练工作台演示 badge。
- Onboarding 演示模式说明。

保留：H1、功能标签、真实操作提示、隐私说明、错误/空态。

## M5 测试与回归

- `tests/unit/asr.test.ts`：merge / strip / WAV / limit。
- `tests/asr/streaming.spec.ts`：删除 SpeechRecognition + 20s 录音 + 提交。
- `tests/asr/fallback.spec.ts`：ASR 503 时保留录音、重试、文字提交。
- `playwright.asr.config.ts`。
- 单测：7 文件 / 44 项。
- 回归 E2E：12/12（Docker v8，41.8s）。
- ASR E2E：2/2（Docker v8，streaming 30.8s + fallback 10.5s）。
- `next build`：19/19，`D-M3SSAvL7FsrGQcXY-8L`。

## M6 文档与 Docker

- `docs/V8_AUDIT.md`、`docs/ASR.md`、本文件。
- Docker `lunheng:v8` + `lunheng-asr` 双服务 healthy。
- 镜像 manifest：`sha256:25fcacf2cc3e7630691f8cb503f31ea0346757fd88bd2611db96755428401146`
- 容器 BUILD_ID：`NFRk2nLm_AEsH4t3Uyt7d`
- 30s 模型加载、20s 录音转写、报告提交均已实测。

## 截图

- `shots/v8-acceptance/recording-20s-1440.png`
- `shots/v8-acceptance/transcribed-20s-1440.png`
- `shots/v8-acceptance/report-20s-1440.png`
- `shots/v8-acceptance/transcribed-20s-390.png`
- `shots/v8-acceptance/report-20s-390.png`

## 边界

- faster-whisper-small 是 CPU 小模型，准确率和速度有限；界面允许修改文字。
- 首次部署需下载约 484MB 模型，见 `scripts/download-asr-model.*`。
- 真实手机麦克风需要 HTTPS；本机 Chrome/Edge fake mic 已验收。
- 语音转写不落盘、不入库；不承诺声学级发音评分。
