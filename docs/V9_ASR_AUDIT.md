# V9 ASR 幻觉与麦克风修复审计

> 日期：2026-12-08  
> 范围：V9 M0–M4  
> 原则：不伪造 ASR；静音必须返回空文本；正常语音原有链路不能回归。

## 1. 真实复现

对本地 faster-whisper 服务直接发送 11 秒静音：

```bash
curl -X POST http://localhost:8000/v1/audio/transcriptions \
  -F "file=@shots/asr-silence-11s.wav" \
  -F "model=whisper-1" -F "language=zh"
```

返回：

```json
{"text":"我只想要你和我一起去我只想要你和我一起去……"}
```

控制台输出为 13 次重复。同一服务对正常语音返回：

```text
今天我想讲清楚程序正义和结果公平的区别。
程序正义看的是规则是否公开,双方有没有机会说话。
```

说明模型本身可用，但**静音/低信噪比音频未被门控**，Whisper 会产生训练语料中的幻听句。

旧版客户端还会把 2.5 秒的静音 chunk 全部发给服务端，最终将 chunk 文本或 final 结果直接写入 textarea，并显示“转写完成”，因此用户会看到幻听文本。

## 2. 根因

| 层 | 问题 | 位置 |
|---|---|---|
| 采集 | 未枚举/选择麦克风，无法证明采到的是正确设备 | `features/training/use-recorder.ts` |
| 门控 | 每个 2.5s chunk 无论是否有人声都上传 | 同上 |
| VAD | 没有客户端 voiced ratio / peak / 噪声底 | 同上 |
| 服务端 | 请求没有 `vad_filter` / `condition_on_previous_text=false` | `lib/asr/transcribe.ts` |
| 输出 | 无幻听句、重复句拦截 | 新增 `lib/voice/guard.ts` |
| UI | 静音停止后仍显示“转写完成”，无“没有检测到人声” | `features/training/training-workspace.tsx` |

## 3. 修复

### 3.1 麦克风真实性与自检

- `useRecorder` 枚举 `audioinput`，支持 `deviceId` 选择，显示 `track.label`。
- `testMicrophone()` 3 秒采样，返回峰值、voicedRatio、设备名，并给出人声过低提示。
- 录音参数：关闭 `echoCancellation/noiseSuppression/autoGainControl`，单声道；避免浏览器处理把真实音量“抹平”。
- 新增 `components/voice/mic-source.tsx`：设备下拉、检查麦克风、峰值与已录/人声数据。

### 3.2 VAD 与 chunk 门控

- AudioWorklet 每 2.5 秒输出 PCM 统计（rms、peak、voicedMs）。
- 自适应噪声底（0.004–0.03）+ 门限（≥0.016 且 ≥2.2×噪声底）。
- 仅当 chunk `voicedMs≥300ms` 才入队；否则 `skippedChunks++`，不发请求。
- final 前若 `voicedMs<500ms` 且 `voicedRatio<0.08`、peak<0.05，则判定无人声，不调用 ASR。
- 客户端保留 0.2 秒预卷，避免切掉句首。

### 3.3 服务端 VAD 与幻听拦截

`lib/asr/transcribe.ts`：

```text
vad_filter=true
condition_on_previous_text=false
no_speech_threshold=0.6
```

`lib/voice/guard.ts`：

- `guardTranscript()`：
  - 空文本；
  - 已知幻听句（“我只想要你和我一起去”“请不吝点赞”“订阅”“字幕由…提供”“谢谢观看”等）；
  - 4–32 字短语连续重复 ≥3 次。
- `dedupeTranscript()`：连续相同分句折叠。
- `mergeTranscript()` 每段先 guard，坏段不进入累计文本。
- final 结果若 guard 失败，返回 `422 ASR_HALLUCINATION`，客户端进入“没有检测到人声”，不写 textarea。

### 3.4 UI 真实性

- 录音中：`已录 12.0s · 人声 3.2s · 输入峰值 18% · 已跳过静音 5 段`。
- 静音停止后：chip「没有检测到人声」，textarea 0 字，提交按钮禁用。
- 提供「重新录」「改用文字输入」「检查麦克风」三个操作。
- 设备名与“检查麦克风”说明直接显示在录音卡内。
- 话题/模拟/跟读同步使用同一状态（跟读静音不评分）。

## 4. 验收证据

### 4.1 API

| 输入 | 结果 |
|---|---|
| `asr-silence-11s.wav` | 直接模型仍幻觉；经 `transcribeAudio` guard 后 422；UI 不写入 |
| `asr-speech.wav` | 正常中文文本 |
| 11s 静音 + 浏览器录音 | 0 字，无幻听句，无“转写完成”，提交禁用 |

### 4.2 Playwright

```text
tests/asr/streaming.spec.ts   20s 正常语音 → 转写 → 提交报告   PASS
tests/asr/silence.spec.ts     11s 静音 → 无文本/无幻听 → 改文字  PASS
tests/asr/fallback.spec.ts    ASR 503 → 录音保留/重试/文字       PASS
```

报告：3 passed（26.8s / 18.9s / 14.9s）。

### 4.3 单元

`49 passed / 7 files`，新增：

- guard：空、已知幻听、连续重复、正常文本；
- merge：重叠去重、尾重启片段；
- strip：长文本尾重复。

### 4.4 构建与容器

- host `tsc --noEmit` 通过；`next build` 19/19，BUILD_ID `ICE9IdxN9kQpRCLwC73vN`。
- Docker v9：镜像 `sha256:c731b5f038b960d0c309136395640b0d6b8d4ef884991853fd3922990567adbb`，build 46.4s；app `2DcInf5Xc8MpJewZqfIcQ`，asr healthy；`/login` 200。
- Docker 3000 上 390/1440 静音验收均通过，console 0。

### 4.5 截图

- `shots/v9-asr/silence-recording-1440.png`
- `shots/v9-asr/silence-blocked-1440.png`
- `shots/v9-asr/silence-text-fallback-1440.png`
- `shots/v9-asr/silence-blocked-390.png`
- `shots/v9-asr/silence-text-fallback-390.png`

## 5. 边界

- 本机模型为 `faster-whisper-small`，不是声学级评测；Tutor 分数仍是文本/时长启发式。
- 麦克风设备名依赖浏览器权限；未授权时显示“默认输入设备”。
- 真实手机麦克风需要 HTTPS；本地 Docker 的 3000 是 HTTP，桌面 Chrome 可授权，手机局域网需 HTTPS 才能稳定使用。
- 静音幻听无法 100% 从模型层根除；本版通过 VAD 门控 + guard 双重拦截，并把真实状态如实显示。
- 没有改动语音之外的评分、Agent、RAG 逻辑。
