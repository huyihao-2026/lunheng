# 论衡 V9：ASR 幻觉与麦克风可用性修复提示词

> 交给同工作区另一条 DSH 会话执行。  
> 本轮**只修语音链路**，不重写项目、不换框架、不删除已有 V8 功能。  
> 目标不是“能转写”，而是“**没有声音时不伪造文字，有声音时能稳定转写**”。

---

## 0. 执行契约

1. 工作目录：`D:\传智杯国赛项目`。
2. 当前生产栈：
   - `lunheng`：`lunheng:v8`，`http://localhost:3000`，healthy；
   - `lunheng-asr`：`fedirz/faster-whisper-server:latest-cpu`，本地 `http://localhost:8000/v1`，healthy；
   - `.env` 已是 `ASR_PROVIDER="whisper"`、`WHISPER_BASE_URL="http://localhost:8000/v1"`，`WHISPER_API_KEY` 有本地占位值。
3. 先读代码、先复现，再改。不要先问用户。
4. 不要伪造“已修复”；必须给出真实命令输出、截图、测试结果。
5. 不碰数据库里的学习数据；不改评分维度；不删 V8 已完成的文案精简。
6. 所有新增 UI 必须有 loading / empty / error / 手机端状态。
7. 完成后写 `docs/V9_ASR_AUDIT.md`，并提交 Git。

---

## 1. 已确认的事实：这不是显示 BUG

### 1.1 用户看到的现象

- 11 秒录音，音频约 3 KB；
- 音量条几乎全灰；
- 转写固定为 90 字左右的：

  > 我只想要你和我一起去我只想要你和我一起去……

- 无论说什么都相同或高度相似。

### 1.2 用真实服务复现

对本地 ASR 直接发一段 **11 秒纯静音 WAV**，返回的正是同一句：

```text
我只想要你和我一起去……（重复 13 次）
```

对一段真实中文语音 WAV，返回正常：

```text
今天我想讲清楚程序正义和结果公平的区别。程序正义看的是规则是否公开，双方有没有机会说话。
```

结论：

- **不是前端显示 BUG**；前端只是把 ASR 返回的幻觉文字显示出来。
- 根因是 **Whisper 在静音/近静音音频上产生幻觉**，而当前链路没有语音活动检测（VAD）和幻觉拦截。
- 3 KB / 11 秒说明浏览器采集到的很可能是**近乎静音**；需要同时修“麦克风采集”和“静音幻觉”两层，不能只改文案。

### 1.3 当前链路为什么会重复

```text
MediaRecorder + AudioWorklet
  → 每 2.5 秒 encodeWav 一个 chunk
  → POST /api/asr?mode=chunk
  → mergeTranscript(chunkTextRef, text)
  → 停止后再整段 POST /api/asr
  → stripTrailingRepeat(final)
```

问题：

- 每个静音 chunk 都可能被 Whisper 幻觉成同一句；
- `mergeTranscript` 会把它们拼接；
- `stripTrailingRepeat` 只去掉“结尾与开头相同”的一段，**去不掉中间反复出现的同一句**；
- 没有 `voicedRatio`、没有“这段到底有没有人说话”的判断；
- `transcriptState` 仍然会变成 `done`，用户看到“转写完成”，误以为识别成功。

### 1.4 相关代码位置

- `features/training/use-recorder.ts`
  - `SILENCE_RMS = 0.012`（只用于停顿统计，不用于拒绝静音 chunk）；
  - `enqueueChunk()` 对所有 chunk 入队；
  - `requestChunk()` 收到任何 `text` 都 `mergeTranscript`；
  - `transcribeBlob()` 整段转写后 `stripTrailingRepeat`；
  - `loop()` 只算 RMS 和停顿，没有累计 `voicedMs / totalMs`。
- `lib/voice/merge.ts`
  - `mergeTranscript()` 只做前后缀去重；
  - `stripTrailingRepeat()` 只处理整段首尾重复。
- `app/api/asr/route.ts`
  - 只校验类型/大小/登录/限流；
  - 没有任何静音或幻觉拦截。
- `lib/asr/transcribe.ts`
  - 只发 `file/model/language/response_format`；
  - 没有 VAD、`condition_on_previous_text=false`、`no_speech_threshold` 等参数。
- `features/training/training-workspace.tsx`
  - 音量条来自 `recorder.volume`；
  - 提交按钮只判断 transcript 长度 ≥10 字；
  - 没有“未检测到语音”的阻断。

---

## 2. 任务 A：麦克风采集与设备自检

### 2.1 设备选择

在 `useRecorder()` 增加：

```ts
type MicDevice = { deviceId: string; label: string };
```

- `navigator.mediaDevices.enumerateDevices()` 过滤 `audioinput`；
- 首次授权前 label 可能为空，授权后重新枚举；
- 默认使用 `deviceId === "default"` 或系统默认；
- 用户可在录音卡片里选择设备，选择存 `localStorage`（只存 deviceId，不存权限）；
- 录音时显示当前 `track.label`（如 “麦克风阵列 (Realtek)”），让用户知道到底用了哪个输入。

`getUserMedia` 建议：

```ts
navigator.mediaDevices.getUserMedia({
  audio: {
    deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
  },
});
```

如果约束失败，降级为 `{ audio: true }`，并把实际 `track.label` 和 `getSettings()` 显示出来；不要静默换设备。

### 2.2 录音前“测试麦克风”

在复述卡片中加一个小按钮：

```text
测试麦克风（3 秒）
```

行为：

- 显示实时电平条；
- 3 秒后给出：
  - “检测到声音，峰值 0.42”；
  - 或“几乎没声音，请检查：Windows 声音设置 → 输入、麦克风静音键、Chrome 站点麦克风权限、是否选错设备”；
- 不写数据库，不上传。

### 2.3 录音时必须可见

- 当前设备名；
- 实时电平；
- 已录时长；
- 已捕获字节；
- 当前是否检测到人声（`voicedRatio`）。

如果 3 秒内 `peak < 0.01`：

- 显示黄色提示“没有检测到明显声音”；
- 不自动停止，但停止后不做 ASR，直接进入“无有效语音”状态。

---

## 3. 任务 B：客户端 VAD 与 chunk 门控

### 3.1 统计量

在 AudioWorklet 的 PCM 回调或主线程中累计：

```ts
type SpeechStats = {
  totalMs: number;
  voicedMs: number;
  peak: number;       // 0..1
  voicedRatio: number; // voicedMs / totalMs
};
```

判定“有声帧”：

```ts
const noiseFloor = 0.006; // 启动后前 300ms 估计，可自适应
const voiceThreshold = Math.max(0.012, noiseFloor * 3);
const isVoiced = rms >= voiceThreshold;
```

不要只用固定 `SILENCE_RMS`；固定阈值在安静房间/不同麦克风上会误判。

### 3.2 只发“有语音”的 chunk

当前 `enqueueChunk` 每个 2.5 秒块都发。改为：

1. 每个 chunk 计算 `chunkVoicedMs`；
2. 只有 `chunkVoicedMs >= 300ms` 才入队；
3. 保留 200ms pre-roll（上一块末尾）避免切掉字头；
4. 纯静音 chunk 只累计，不发网络请求；
5. `chunkSeq` 仍连续，但只对实际发送的段递增，UI 显示“已转写 N 个语音段”。

这样既省 ASR 调用，也从源头减少静音幻觉。

### 3.3 停止后的总判断

```ts
if (stats.voicedRatio < 0.05 || stats.peak < 0.01) {
  // 不调用整段 ASR
  setTranscriptState("no-speech");
  setTranscriptMessage("没有检测到有效人声。请检查麦克风输入设备，或改用文字输入。");
  setRetryable(true);
  return;
}
```

注意：

- 不要因为“没声音”就自动切文字模式；保留录音和重录按钮；
- 不要把空 transcript 标成 `done`；
- 不要显示“转写完成”。

---

## 4. 任务 C：ASR 参数与请求

### 4.1 请求参数

在 `lib/asr/transcribe.ts` 的表单中追加（服务端支持则生效，不支持也不会破坏）：

```ts
outbound.append("vad_filter", "true");
outbound.append("condition_on_previous_text", "false");
outbound.append("no_speech_threshold", "0.6");
outbound.append("log_prob_threshold", "-1.0");
outbound.append("compression_ratio_threshold", "2.4");
outbound.append("temperature", "0");
outbound.append("without_timestamps", "true");
```

说明：

- `condition_on_previous_text=false` 很关键，避免上一段幻觉污染下一段；
- `vad_filter=true` 只对支持的 faster-whisper 服务有效；即使服务忽略，客户端 VAD 仍然生效；
- 不要设置 `initial_prompt` 为长文本，避免模型复读提示词。

### 4.2 分块与整段

- 分块：只发语音块；请求参数加 `is_chunk=1` 便于日志；
- 整段：仍然发原始 webm，让服务端做一次完整识别；
- 如果整段返回明显幻觉，而分块有正常文本，以分块为准；
- 如果整段和分块都像幻觉，走任务 D 拦截。

### 4.3 服务端兜底

`app/api/asr/route.ts` 增加可选请求字段：

```ts
form.append("clientVoicedRatio", String(stats.voicedRatio));
form.append("clientDurationMs", String(stats.totalMs));
```

服务端只做**粗校验**：

- `clientVoicedRatio < 0.03` 且 `clientDurationMs > 2000` → 422 `NO_SPEECH`；
- 不要把客户端字段当安全边界，只作为 UX 兜底；
- 真正的安全仍由客户端 VAD + 后处理保证。

---

## 5. 任务 D：幻觉检测与合并修复

### 5.1 新增 `lib/voice/guard.ts`

```ts
export type HallucinationReason =
  | "NO_SPEECH"
  | "TOO_DENSE"
  | "LOW_DIVERSITY"
  | "REPEATED_PHRASE"
  | "KNOWN_HALLUCINATION"
  | "CHUNK_LOOP";

export function detectHallucination(input: {
  text: string;
  stats: SpeechStats;
  chunkTexts?: string[];
}): { blocked: boolean; reason?: HallucinationReason };
```

规则（全部要单测）：

1. **NO_SPEECH**
   - `stats.voicedRatio < 0.05` 或 `stats.peak < 0.01`；
2. **TOO_DENSE**
   - 中文字符数 / 秒 > 8；11 秒 90 字 ≈ 8.2，已在边缘；
3. **LOW_DIVERSITY**
   - `new Set(text.replace(/\s/g, "")).size / text.length < 0.18`；
4. **REPEATED_PHRASE**
   - 2–8 字 n-gram 重复 ≥3 次，且被重复覆盖的字符 > 全文字符的 50%；
5. **KNOWN_HALLUCINATION**
   - 包含已知静音幻觉片段：
     - `我只想要你和我一起去`
     - `好好好好`
     - `谢谢观看`
     - `字幕由`
     - `请不吝点赞`
     - `明镜与点点`
   - 注意：这是“高风险词”，不是一出现就必然拦截；要和 `REPEATED_PHRASE`/`NO_SPEECH` 联合判断。
6. **CHUNK_LOOP**
   - `chunkTexts.length >= 3` 且至少 60% 的 chunk 文本完全相同或互为前缀。

### 5.2 合并去重

在 `lib/voice/merge.ts` 增加：

```ts
export function dedupeRepeatedSegments(text: string): string;
```

- 按句号/问号/感叹号/换行切句；
- 如果连续 3 句以上完全相同，只保留 1 句；
- 如果整段是同一短语重复，直接返回空串（交给 guard 拦截）；
- `mergeTranscript` 只合并“语音块”，不要合并静音块。

### 5.3 拦截后的 UI

新增 `transcriptState` 值：

```ts
type TranscriptState = "idle" | "connecting" | "listening" | "finalizing" | "done" | "unsupported" | "error" | "no-speech";
```

`no-speech` 时：

- 转写区显示空；
- 显示“未检测到有效人声，录音已保留”；
- 显示“重录”“改用文字”“检查麦克风”三个操作；
- 提交按钮禁用；
- 不显示“转写完成”。

`error` 时保留现有重试逻辑。

---

## 6. 任务 E：UI 真实性

### 6.1 录音卡片

显示：

```text
输入设备：麦克风阵列 (Realtek)
电平：▂▄▆█
已录：00:11
检测到人声：8.4s / 11.0s（76%）
转写：本地 Whisper（small）
```

没有声音时：

```text
几乎没检测到声音。请检查：
1. Windows 设置 → 系统 → 声音 → 输入
2. 麦克风硬件静音键
3. Chrome 地址栏左侧 → 网站设置 → 麦克风
4. 是否选错输入设备
```

### 6.2 错误文案

- 静音：`没有检测到有效人声，录音已保留。`
- 服务失败：`转写服务暂时不可用，录音已保留，可以重试或改用文字。`
- 幻觉拦截：`这段音频没有识别出可信文字，请重录或手动输入。`
- 不要出现“转写完成”但正文是重复句。

### 6.3 不要过度承诺

- `asrProvider` 显示 `本地 Whisper` / `mock`；
- mock 模式必须标注“演示转写，不代表真实识别”；
- 不要显示“准确率 99%”之类无依据数字。

---

## 7. 测试与验收

### 7.1 单元测试

新增 `lib/voice/guard.test.ts`：

- 11 秒静音 + 重复句 → `NO_SPEECH` 或 `REPEATED_PHRASE`；
- 真实中文 11 秒 → 不拦截；
- 90 字重复句 + `voicedRatio=0.8` → `REPEATED_PHRASE`；
- 3 个 chunk 完全相同 → `CHUNK_LOOP`；
- 正常多句 → 通过；
- `dedupeRepeatedSegments` 单测。

### 7.2 真实服务测试

```powershell
# 静音：必须返回空/被拦截，不能出现“我只想要你和我一起去”
curl.exe -s -X POST http://localhost:8000/v1/audio/transcriptions `
  -F "file=@shots/asr-silence-11s.wav" `
  -F "model=whisper-1" -F "language=zh"

# 语音：必须返回正常中文
curl.exe -s -X POST http://localhost:8000/v1/audio/transcriptions `
  -F "file=@shots/asr-speech.wav" `
  -F "model=whisper-1" -F "language=zh"
```

注意：服务本身可能仍返回幻觉；验收标准是**应用层拦截**，不是要求模型永远不幻觉。

### 7.3 Playwright

- 用 `--use-file-for-fake-audio-capture=shots/asr-silence-11s.wav` 录 8–11 秒：
  - 不出现“转写完成”；
  - 不出现“我只想要你和我一起去”；
  - 出现“未检测到有效人声”；
  - 录音可播放；
  - 提交禁用。
- 用 `shots/asr-speech.wav`：
  - transcript 包含“程序正义”或“规则”；
  - 提交可用；
  - 不重复整句。
- 手动测试：切换输入设备、静音麦克风、拒绝权限、断网。

### 7.4 质量门

```powershell
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vitest/vitest.mjs run
node node_modules/next/dist/bin/next build
```

- 0 error；
- 不破坏 `/training/[conceptId]` 的文字输入；
- 不破坏 V8 已删除的红线文案。

---

## 8. 实施顺序（M0–M4）

### M0 复现与审计（0.5 天）

- 用 `asr-silence-11s.wav` 和 `asr-speech.wav` 直接打 ASR；
- 记录当前 app 的 chunk 请求数、返回文本；
- 写 `docs/V9_ASR_AUDIT.md`：现象、复现、根因、影响范围。

### M1 采集与 VAD（1 天）

- 设备选择 + 设备名 + 测试麦克风；
- SpeechStats、voicedRatio、peak；
- 静音 chunk 不发；
- 停止后无语音不调用 ASR；
- 单测。

### M2 幻觉拦截（1 天）

- `lib/voice/guard.ts`；
- `dedupeRepeatedSegments`；
- `no-speech` 状态；
- 单测覆盖已知幻觉。

### M3 UI 与错误（0.5 天）

- 设备/电平/人声时长；
- 错误文案；
- 重录 / 改文字 / 检查麦克风；
- 手机端布局。

### M4 验收（0.5 天）

- 静音/语音/重复/断网/拒绝权限；
- Playwright；
- 截图 `shots/v9-asr/`；
- `tsc`、`vitest`、`build`；
- Git commit。

---

## 9. 验收标准（必须全部满足）

1. 11 秒静音录音：**不出现**“我只想要你和我一起去”或任何“转写完成”；
2. 11 秒正常说话：出现与内容相关的中文，不整句重复；
3. 录音卡片显示真实输入设备、电平、已录时长、检测到的人声时长；
4. 麦克风被静音/选错设备时，有明确检查指引，不产生假文字；
5. 分块只发语音段，静音段不发请求；
6. 已知幻觉文本被拦截；拦截后可重录或改文字；
7. 文字输入路径不受影响；
8. 手机端录音卡片不溢出，主要操作首屏可见；
9. `tsc`、`vitest`、`next build` 全绿；
10. 不删除数据库学习记录，不修改评分逻辑。

---

## 10. 交付物

- 代码改动；
- `docs/V9_ASR_AUDIT.md`；
- `shots/v9-asr/` 截图；
- 测试输出；
- `docs/DOCKER.md` 不需要重复写 Docker 清理，另见 `Docker_内存与磁盘清理清单.md`；
- Git commit，message 以 `fix(voice):` 开头。

---

## 11. 启动语（复制给执行会话）

```text
请完整读取 DeepSeek_Harness_V9_ASR幻觉与麦克风修复_提示词.md，按 §0 开始执行。
不要先问我，不要重写项目。先复现“11 秒静音返回‘我只想要你和我一起去’”，
再按 M0–M4 修麦克风采集、VAD、chunk 门控、幻觉拦截和 UI 真实性；
用真实 ASR 和 Playwright 验收，最后提交 Git。
```
