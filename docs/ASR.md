# 论衡 ASR 设计（V8）

> 新增中文 Paraformer 与标点服务，启用和回退见 [Sherpa 中文转写](../services/sherpa/README.md)。

## 1. 目标

在**不依赖浏览器 Web Speech** 的前提下，为训练、话题、模拟面试、英语跟读提供可用的语音转写：

- 录音可见（音量、计时、KB）；
- 边说边转（2.5 秒分块）；
- 停止后用完整音频重新转写，覆盖分块结果；
- 失败可重试或改文字，不丢录音；
- 音频不落盘、不入库、不写日志；
- 无 Key / 服务不可用时明确降级，不伪造“转写成功”。

## 2. 架构

```
浏览器
  MediaRecorder ──────────────┐ 完整音频（试听/最终转写）
  AudioWorklet (16k mono) ────┼─ 每 2.5s WAV chunk ──┐
  useRecorder 顺序队列 ───────┘                       │
                                                     ▼
                                      POST /api/asr?mode=chunk&sessionId&seq
                                                     │
                                                     ▼
                                      faster-whisper-server :8000
                                                     ▲
                                      POST /api/asr（final 整段）
```

- V8 不再使用 Web Speech；所有转写走服务端 `ASR_PROVIDER=whisper`。
- `ASR_PROVIDER=browser` 仅保留兼容；未配置时返回 `501 ASR_NOT_CONFIGURED`，不伪装。

## 3. 接口

### POST `/api/asr`

整段：

```http
POST /api/asr
Content-Type: multipart/form-data
audio=<file>
language=zh
```

分块：

```http
POST /api/asr?mode=chunk&sessionId=<8-64位>&seq=<0-9999>
Content-Type: multipart/form-data
audio=<wav>
```

成功：

```json
{ "text": "……", "provider": "whisper", "durationMs": 2480, "seq": 3 }
```

限制：

- chunk ≤ 8MB，整段 ≤ 25MB；
- 每用户 30 chunk/分钟；
- MIME：webm/wav/mpeg/ogg/mp4；
- chunk 超时 30s，整段 60s；
- 必须登录。

错误：

```json
{ "code": "ASR_NOT_CONFIGURED" | "ASR_TIMEOUT" | "ASR_FAILED" | "AUDIO_TOO_LARGE" | "UNAUTHORIZED", "message": "……" }
```

### GET `/api/asr/health`

登录后返回：

```json
{ "provider": "whisper", "model": "whisper-1", "ok": true }
```

不返回 Key / base URL。

## 4. 客户端状态

```
RecorderStatus = idle | requesting | recording | stopping | recorded | error
TranscriptState = idle | connecting | listening | finalizing | done | unsupported | error
```

- 录音：`requesting` → `recording` → `stopping` → `recorded`。
- 转写：录音中每块返回后累计；停止后 `finalizing`，最终 `done`。
- 失败：保留 `audioUrl` 与已转写文字，显示重试。
- 提交门槛：转写文字 ≥10 字；没有文字时引导重试/手动输入。

## 5. 分块与合并

- 2.5s 一块，0.2s 重叠；
- 16kHz、单声道、16-bit PCM WAV；
- 同一 session 同一时刻只有一个 chunk 在途；
- 合并：后块前缀与前块后缀 8–56 字去重；
- final：完整音频转写覆盖分段结果；
- `stripTrailingRepeat`：删除 Whisper 在音频末尾重启开头造成的 4–40 字重复。

## 6. 模型与部署

`docker-compose.yml` 的 `asr`：

```yaml
image: fedirz/faster-whisper-server:latest-cpu
volumes:
  - ./asr-models/faster-whisper-small:/models:ro
environment:
  WHISPER__MODEL: /models
  WHISPER__INFERENCE_DEVICE: cpu
  WHISPER__COMPUTE_TYPE: int8
```

模型下载：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/download-asr-model.ps1
```

```bash
bash scripts/download-asr-model.sh
```

默认从 `hf-mirror.com` 下载 `Systran/faster-whisper-small`。模型约 484MB，首次加载约 5–6s。模型目录不入 Git、不构建进镜像。

## 7. 隐私与安全

- 音频只在浏览器内存与一次 HTTP 请求中存在；服务端不写磁盘、不入库、不写日志。
- `WHISPER_API_KEY` 只在服务端环境变量；不会进入客户端 bundle。
- `/api/asr` 必须登录；分块有 sessionId 格式校验和限流。
- 服务端日志只记录 provider/model/latency/错误码，不记录音频或 Key。

## 8. 测试

- `tests/unit/asr.test.ts`：merge / stripTrailingRepeat / WAV 头。
- `tests/asr/streaming.spec.ts`：删除 `window.SpeechRecognition`，Chrome fake mic 录 20s，分块 + final + 提交。
- `tests/asr/fallback.spec.ts`：ASR 不可用时可重试/改文字。
- 命令：

```bash
pnpm test:asr
```

## 9. 已知边界

- faster-whisper-small 不是声学评分模型；跟读分数仍由转写重合与时长规则计算，Tutor 只给文字建议。
- CPU 上长音频较慢；生产建议 2C4G 起，必要时换 medium 或 GPU。
- 首次部署需要下载模型；无网络时需手动放置 `asr-models/faster-whisper-small/`。
