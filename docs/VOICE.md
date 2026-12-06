# 语音输入与转写（V4）

> 目标：用户永远知道「麦克风有没有开、录到了多少、文字从哪来、失败后还能怎么办」。

## 1. 状态机

### 录音

```text
idle → requesting → recording → stopping → recorded
  ↘ error（permission / no-device / device-busy / start-failed）
recorded → requesting（重录）
error → requesting（重试麦克风）
```

- `requesting`：按钮 loading，文案「正在请求麦克风…」。
- `recording`：计时、音量条、已捕获 KB、停止按钮；300 秒自动停。
- `stopping`：等待 MediaRecorder `onstop`，保证 blob 完整。
- `recorded`：`audioUrl` + 原生 `<audio controls>` + 「录音已捕获 12.4s / 96KB」，可重录。
- 音频只存在页面内存，刷新即释放；不上传、不写 IndexedDB、不写数据库。

### 转写

```text
idle → connecting → listening → finalizing → done
  ↘ unsupported / error
```

- Web Speech 可用：`connecting` → `listening`，final 结果追加，interim 灰色预览。
- 不可用：`unsupported`，只提示、不阻塞录音；停止后可手动输入。
- 服务端 ASR 已配置：停止后 `finalizing`（「正在转写…」），成功 `done`，失败 `error` + 重试。
- `serverAsrEnabled` 由服务端传入：`ASR_PROVIDER=mock` 或 `whisper` 且 `WHISPER_API_KEY` 存在才为 true；未配置时前端不请求 `/api/asr`。

## 2. 失败与降级

| 情况 | 行为 |
|---|---|
| 用户拒绝麦克风 | 中文提示，自动切「文字输入」，可重试 |
| 无麦克风 / 被占用 | 同上，错误分类 |
| 浏览器无 SpeechRecognition | 录音继续，标「停止后自动转写」；实际不可用时提示转文字 |
| 识别 network 错误 | 录音不中断；停止后提示可重试 |
| no-speech | 非 fatal，继续听 |
| 停止瞬间丢失 final | `stop` 先 `finalize`，再 abort；后端仍可用录音转写 |
| ASR 未配置 | 返回明确提示，不弹技术错误、不生成空报告 |
| 转写为空 | 提交前要求 ≥10 字，引导重录/输入，不生成空洞报告 |

## 3. 服务端 ASR

`POST /api/asr`

- 必须登录；限流 10 次/分钟；音频 ≤25MB、≤300s；`webm/wav/mpeg`（允许 `;codecs=...`）。
- `ASR_PROVIDER=browser`：501 `ASR_NOT_CONFIGURED`（前端不会调用）。
- `ASR_PROVIDER=whisper`：转发 `{WHISPER_BASE_URL}/audio/transcriptions`，`model=whisper-1`（可用 `WHISPER_MODEL` 覆盖）、`language=zh`、`response_format=json`，60s 超时。
- `ASR_PROVIDER=mock`：仅非生产或 `DEMO_MODE=1`，返回固定示例文本并标 `provider:"mock"`，不伪装真实识别。
- 返回 `{ text, provider, durationMs }`；错误 `{ code, message }`。
- 音频只转发给配置的服务，不落盘、不写日志、不入库。

## 4. UI

- 麦克风 / 文字两个 tab 真切换；文字 tab 始终可用。
- 录音态：波形（12–16 条，随 RMS 起伏）、`录音中 00:12`、`已捕获 48KB`、停止。
- 转写态：状态 chip（连接中/正在听/正在整理/已完成/暂不可用）、可编辑 textarea、字数、停顿数。
- recorded：原生 audio 回放、重录、重试转写。
- 错误 `role="alert"`，成功 `aria-live="polite"`。
- 提交按钮：录音中不可提交；文字 <10 字提示；提交显示 loading。

## 5. 验证证据

- 单元：`tests/unit/voice.test.ts` 9 项全过（状态机、权限、无设备、设备占用、no-speech、fatal、停止 finalize、重录、formatBytes）。
- 浏览器：`scripts/v4-voice.mjs` 使用 Chrome fake device：
  - 录音 4s、63KB、`audio[src^="blob:"]`、时长/大小可见；
  - 停止后文字输入提交到 `/sessions/...`；
  - console error 0。
- 截图：`shots/v4-acceptance/voice-recording-1440.png`、`voice-recorded-1440.png`。
- `/api/asr` 未登录返回 401；未配置时前端不请求。

## 6. 已知边界

- 真实麦克风与真实 Whisper 未在 CI 覆盖；前者用 fake device，后者无 Key。
- Web Speech 在不同浏览器/地区的可用性差异较大，产品策略是「录音一定保留，文字一定可输入」。
- 音频不落盘意味着刷新后无法回放，报告只保留转写文本。
