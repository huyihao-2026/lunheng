# V8 语音与信息简化审计

> 审计时间：2026-12-08  
> 基线提交：`756f784`（V7 最终提交；工作树 clean）  
> 环境：Windows 10 + Chrome 143 / Edge + Node 22.23.4 + Docker Desktop 29.10.1  
> 目标：删除 `window.SpeechRecognition` 后，Chrome/Edge 录音 20 秒仍能转写并提交复盘。

## 1. 结论

V8 已完成本地 ASR 接入、2.5 秒分块转写、训练/话题/模拟/跟读统一录音状态、文案清理。

核心验收在 Docker v8 上真实通过：

```text
删除 window.SpeechRecognition / webkitSpeechRecognition
→ Chrome fake mic 录音 00:20
→ 分块转写 9 段
→ 停止后服务端整段转写 74 字
→ 提交生成复盘 /sessions/cmxero10k000bnx08gus5dzqa
→ console error 0
```

不是 mock 文本：转写由 `docker compose` 内的 faster-whisper-small 完成，模型加载日志与 HTTP 200 见 §6。

## 2. M0 审计（修复前）

| 项 | 现状 | 根因 |
|---|---|---|
| 实时转写 | 只依赖 Web Speech | `use-recorder.ts` 只创建 `SpeechRecognition`；不存在或失败后没有本地转写路径 |
| 服务端 ASR | 有 `/api/asr`，但只支持整段 | `ASR_PROVIDER=browser`，`WHISPER_API_KEY` 为空；浏览器路径返回 501 |
| 页面接入 | 仅训练页传 `serverAsrEnabled` | topic/simulation/shadowing 调用 `useRecorder()` 时没有服务端开关 |
| 分块 | 无 | 没有 AudioWorklet、PCM WAV、chunk API、队列与去重 |
| 本地模型 | 无 | `docker-compose.yml` 只有 app，没有 asr 服务/模型卷 |
| 文案 | 有演示/技术说明干扰 | “两种练法”“DEMO MODE”“不是收藏夹”等 |

复现证据：

- `.env`：`ASR_PROVIDER="browser"`、`WHISPER_API_KEY=""`。
- `features/training/use-recorder.ts:441` 中 `SpeechRecognition` 是唯一转写来源。
- 在 Chrome 中删除 `window.SpeechRecognition` 后，录音能开始，但停止后没有文字，提交被 10 字门槛拦截。

## 3. M1：本地 ASR

新增：

- `lib/asr/config.ts`：provider/baseUrl/apiKey/model。
- `lib/asr/transcribe.ts`：音频转发、超时、错误码、限流。
- `app/api/asr/health/route.ts`：登录后返回 `ok/provider/model`，不返回 Key。
- `app/api/asr/route.ts`：整段与分块统一入口。

运行时：

- `ASR_PROVIDER=whisper`
- Docker 内 `WHISPER_BASE_URL=http://asr:8000/v1`
- `WHISPER_API_KEY=local`（占位，不离开服务端）
- `WHISPER_MODEL=whisper-1`

模型：`Systran/faster-whisper-small`（CTranslate2 int8，约 484MB），由 `scripts/download-asr-model.ps1` / `.sh` 从 `hf-mirror.com` 下载到 `asr-models/faster-whisper-small/`，以只读卷挂到容器 `/models`。模型文件不进 Git、不进镜像。

## 4. M2：2.5 秒分块

- `public/worklets/pcm-capture.js`：AudioWorklet 把 Float32 转 16k 单声道，每 2.5s 发一块，保留 0.2s 重叠。
- `lib/voice/wav.ts`：PCM → WAV。
- `lib/voice/merge.ts`：按后缀/前缀去重叠 8–56 字；`stripTrailingRepeat` 处理 Whisper 在截断音频尾部的重启重复。
- `use-recorder.ts`：
  - MediaRecorder 保留完整音频用于试听；
  - AudioWorklet 分块实时转写，同时最多一个 chunk 在途；
  - 停止时先停 chunk、等队尾，再用完整音频做 final；
  - 队列失败保留已转写文字，可重试；
  - 无 `SpeechRecognition` 依赖。

## 5. M3/M4：页面接入与文案

- 训练：录音态显示“正在听写 · 第 N 段”，停止后显示“正在整理转写”“转写完成/未完成”。
- 话题：增加转写状态、重试按钮；失败可改文字。
- 模拟：底部状态与重试，面试官仍走 V7 Agent/规则回退。
- 跟读：先录音/转写完成，再评分与 Tutor，避免用旧 transcript 评分。
- 删除文案：`TRAINING / 训练`、`两种练法`、`DEMO MODE`、`KNOWLEDGE BASE` 多余标签、`不是收藏夹`、`SM-2` 页脚长说明、练习页日期行/AI 选题 chip、`公开信息会…` 等。保留 H1、操作标签、隐私提示、错误/空态。

## 6. 验证证据

### 6.1 本地 ASR

```text
docker exec lunheng-asr /v1/models        → 200（模型已加载）
55s 中文 WAV → POST /api/asr               → 200 / 13s
容器启动模型加载                             → 5.38s
```

### 6.2 核心验收（Docker v8）

```text
BASE_URL=http://localhost:3000
node node_modules/@playwright/test/cli.js test -c playwright.asr.config.ts
→ 1 passed (30.8s)
```

Playwright 在 `addInitScript` 中把 `window.SpeechRecognition` / `webkitSpeechRecognition` 设为 undefined；使用 Chrome fake audio 播放 20s 中文 WAV；录音 20s 后停止、等待转写、提交。

结果：

- 录音时长 00:21，音频 307KB；
- 转写 74 字，无尾句重复；
- 提交进入报告，AI 复盘（DeepSeek）；
- `console errors []`。

截图：

- `shots/v8-acceptance/recording-20s-1440.png`
- `shots/v8-acceptance/transcribed-20s-1440.png`
- `shots/v8-acceptance/report-20s-1440.png`
- `shots/v8-acceptance/transcribed-20s-390.png`
- `shots/v8-acceptance/report-20s-390.png`

### 6.3 回归

| 项 | 结果 |
|---|---|
| `tsc --noEmit` | 通过 |
| `next lint` | 0 warnings / 0 errors |
| Vitest | 7 files / 44 tests |
| Playwright 全量（Docker） | 12 passed / 41.8s |
| `next build` | 19/19，`D-M3SSAvL7FsrGQcXY-8L` |
| Docker app | `lunheng:v8`，healthy |
| Docker ASR | faster-whisper-small，healthy |

## 7. Docker

```text
lunheng       lunheng:v8                              Up (healthy)
lunheng-asr   fedirz/faster-whisper-server:latest-cpu Up (healthy)
```

- app 镜像：`sha256:4b69fbddfc22cba4eb09cd1d8b58160899adc9ec6325778f9d45ac0ebb70055f`（manifest list）
- 容器内 BUILD_ID：`NFRk2nLm_AEsH4t3Uyt7d`
- ASR 模型：`asr-models/faster-whisper-small`（host，只读挂载）
- 卷：`lunheng-data` 保存 SQLite；`lunheng-whisper-cache` 保存模型缓存

## 8. 已知边界

1. faster-whisper-small 在 CPU 上整段 20s 约 2–6s；更长音频更慢。生产建议 2C4G 起。
2. 首次部署必须下载模型（约 484MB）；下载脚本使用 hf-mirror，服务器需能访问该镜像或自行放置模型目录。
3. 小模型对专有名词、口音可能识别不准；界面允许修改文字，不承诺声学级评分。
4. 分块转写是“准实时”，不是流式逐字；最终以整段转写覆盖。
5. 音频默认不落盘、不入库；仅浏览器内存与 POST 转发。
6. 如果需要公网麦克风，必须 HTTPS；这是浏览器权限要求，不是代码问题。
7. 本机 Chrome/Edge fake mic 已验收；真实手机麦克风仍需在 HTTPS 环境实测。
