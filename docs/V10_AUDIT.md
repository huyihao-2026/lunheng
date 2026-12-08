# V10 审计：麦克风「明明说话却 peak=0%」与设备诊断

审计时间：2026-12-09（Asia/Shanghai）
仓库：`D:\传智杯国赛项目`（Next 15.5.29 / React 19 / Prisma 6.19 / SQLite）
复跑入口：`scripts/v10-mic-audit.mjs`、`tests/unit/recorder-issue.test.ts`

## 0. 结论

| 项目 | 结论 | 证据 |
| --- | --- | --- |
| 问题可复现 | 是 | 静音输入设备 8 秒：`elapsed 8.0s / voiced 0.0s / peak 0% / skipped 3`，停止后只显示「没有检测到人声」，提交按钮禁用 |
| 根因 | 3 处（见 §2） | `features/training/use-recorder.ts:296`、`:154-177`、`:132` |
| 修复后行为 | 输入流静音 → 「当前麦克风没有输入信号」，与「没说话」彻底分开 | `shots/v10/mic-evidence-after.json` |
| 单测 | 8 文件 / 63 用例全绿（新增 14 条） | `node node_modules/vitest/vitest.mjs run` |
| E2E | 6/6 通过（smoke 2 + v6 4） | 见 §4.4 |
| Docker 内行为 | 与 dev 一致（`device-silent` 生效、无 console error） | `shots/v10/mic-docker-evidence.json` |
| typecheck | exit 0 | `node node_modules/typescript/bin/tsc --noEmit` |
| 真实 iKF 蓝牙硬件 | **未验证**（本机没有该设备，只用“数字静音输入设备”复现同一状态） | 见 §6 |

## 1. 复现过程（真实命令）

### 1.1 复现环境

Chromium 用本机 Chrome（Playwright 无自带浏览器）：

```
chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  args: [
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    "--use-file-for-fake-audio-capture=<wav>",
  ],
})
```

- 用 `shots/asr-silence-11s.wav` 作“输入流是数字静音”的设备（全零采样）。
- 登录演示账号 → 今日 →「开始这 15 分钟」→ 概念页 →「我已理解，开始复述」→ 点「开始录音」→ 录 8 秒 → 截图 →「停止录音」（`exact: true`，否则会撞上提交按钮里的「请先停止录音」）→ 等 6 秒 → 再截图。

### 1.2 修复前（跑 Docker v9 旧镜像，`http://localhost:3000`）

```
$env:BASE_URL="http://localhost:3000"; $env:TAG="before"; $env:RECORD_MS="8000"
node scripts/v10-mic-audit.mjs
```

```json
"statsWhileRecording": {
  "elapsed": "8.0", "voiced": "0.0", "peakPercent": "0", "skipped": "3",
  "hasDeviceSilentCopy": false, "hasNoSpeechCopy": false
},
"afterStop": {
  "hasDeviceSilentCopy": false, "hasNoSpeechCopy": true,
  "hasTranscribed": false, "submitDisabled": true
}
```

证据文件：`shots/v10/mic-before-evidence.json`；截图：`shots/v10/mic-before-recording.png`、`shots/v10/mic-before-after-stop.png`（与用户提供的截图同构：`已录 8.1s / 人声 0.0s / 输入峰值 0% / 已跳过静音 3 段`、`没有检测到人声`、两个「重新录」、`MIC / 输入设备` 面板标签被挤压）。

### 1.3 修复后（dev server `http://localhost:3100`，同一虚拟设备）

```
$env:BASE_URL="http://localhost:3100"; $env:TAG="after"; $env:RECORD_MS="8000"
node scripts/v10-mic-audit.mjs
```

```json
"statsWhileRecording": { "hasDeviceSilentCopy": true, "hasNoSpeechCopy": false },
"afterStop": { "hasDeviceSilentCopy": true, "hasNoSpeechCopy": false,
               "hasTranscribed": false, "submitDisabled": true }
```

证据文件：`shots/v10/mic-after-evidence.json`；截图：`shots/v10/mic-after-recording.png`、`shots/v10/mic-after-after-stop.png`。
目视确认：状态胶囊为「麦克风没有输入信号」，问题卡出现「波形全是平的…这不是你没说话」+「用系统默认设备 / 改用文字输入 / 检查麦克风 3 秒」，页面只剩一个「重录」。

## 2. 根因

### 2.1 判定把两种完全不同的情况合并了（主因）

`features/training/use-recorder.ts:296`（修复前）：

```ts
const noVoice =
  currentStats.voicedMs < 500 ||
  (currentStats.voicedRatio < 0.08 && currentStats.peak < 0.05);
if (noVoice && !chunkTextRef.current.trim()) {
  setTranscriptState("no-speech");
  setTranscriptMessage("没有检测到人声。请检查输入设备，或改用文字输入。");
}
```

`peak === 0`（输入流本身是数字静音）与 `peak 正常但没说清`（环境声/气声）落进同一分支，UI 只能给出一句「没有检测到人声」。用户看到这句话的自然理解是“我说了但系统没听见”，于是反复重录、换设备，而真正的原因是**系统默认输入设备是一条没有声音的轨道**。

### 2.2 设备选择从不落到「系统默认」，且自动选第一个

`features/training/use-recorder.ts:154-177`（修复前）：`refreshDevices()` 枚举 `audioinput` 后直接 `selectedDeviceRef.current = inputs[0].deviceId`。Windows 上枚举首项常是已断开的蓝牙耳机、虚拟声卡或「立体声混音」；`getUserMedia({deviceId:{exact}})` 因此拿到一条静音轨道，Opus 也几乎编码不到语音（约 2KB / 8s）。

### 2.3 完全不读设备状态

修复前只保存 `track.label`，从不读 `track.muted / readyState / getSettings()`，不监听 `mute/unmute/ended`，也不看 `AudioContext.state`。所以界面无法区分“设备被静音键关掉”“设备已拔出”“浏览器把上下文挂起”这些都会导致 `peak=0` 的情况。

## 3. 修复（对应提示词 §1 A–E）

### A. 设备状态

`features/training/use-recorder.ts:126-152` 新增 `syncMicState(track, ctx)`，读取 `label / deviceId / readyState / muted / enabled / sampleRate / channelCount / contextState` 写入 `micState`；`start()` 里注册 `mute / unmute / ended` 监听与 `statechange`；`track.muted` 时直接置 `device-silent`。UI 侧 `MicPanel` 折叠面板展示真实设备名 + 状态胶囊（`运行中 / 已静音 / 已断开 / 待检测`）+ `ID 后四位` + 采样率/声道。

### B. `RecorderIssue` 分类

`lib/voice/voice-utils.ts:18`：

```ts
export type RecorderIssue = "none" | "device-silent" | "no-speech" | "permission" | "unsupported";
```

`classifyRecorderIssue()`（`lib/voice/voice-utils.ts:159-173`）：

```ts
if (opts.supported === false) return "unsupported";
if (opts.error) return "permission";
if (opts.hasTranscript) return "none";
if (stats.totalMs < 1500) return stats.voicedMs >= 500 ? "none" : "no-speech";
if (stats.peak < DEVICE_SILENT_PEAK) return "device-silent"; // 0.005
if (stats.peak < AUDIBLE_PEAK) return "device-silent";       // 0.01
if (stats.voicedRatio < 0.05) return "no-speech";
if (stats.voicedMs < 500) return "no-speech";
return "none";
```

`finalize()` 与 `transcribeBlob()` 都改为用 `classifyRecorderIssue()` 决定状态与文案（`use-recorder.ts:296`、`:381`），`MIC_ISSUE_COPY` 提供两套完全不同的标题/正文/动作。

`device-silent` 还会**提前暴露**：`loop()` 在 `totalMs >= 2000 && peak < 0.002` 时立即置位并写提示，不用等用户说完 8 秒（`use-recorder.ts:436-444`）。

### C. 3 秒实测录音 + 回放 + 四步检查

`testMicrophone()` 重写（`use-recorder.ts`）：真实采集 3 秒 → 用 `MediaRecorder` 录下这 3 秒生成 `audioUrl` → `evaluateMicTest({peak, voicedRatio, muted, readyState, contextState})` 判定 → `MicPanel` 里可直接播放回放，并显示峰值、人声占比、实际设备名。四步检查清单 `MIC_CHECK_STEPS` 放在 `<details>` 里。

`evaluateMicTest()` 的判定顺序：`muted` → `AudioContext !== running` → `ended` → `peak < 1%` → `voicedRatio < 12%` → 通过，每一档都有各自的 `detail` 说明。

### D. 设备回退

- 列表首项固定为 `{ deviceId: "", label: "系统默认（跟随系统）" }`，不再默认拉第一个真实设备。
- 显式设备 `getUserMedia` 抛 `OverconstrainedError / NotFoundError` 时，只**降级一次**到系统默认，并 `setDeviceNotice("选中的麦克风不可用（可能已断开），已退回系统默认输入。")`，绝不静默换设备。
- 已选设备从枚举里消失时，回退到 `""` 并提示「之前选中的麦克风已断开，已切回系统默认输入。」
- 「用默认」按钮 `useSystemDefault()` 清空选择并重新枚举。

### E. 回放位置

「本次录音」回放从页面中部移进「检查麦克风」面板（`MicPanel`），与 3 秒测试回放并排；主流程只保留统计行与状态。

### 文案对照

| 场景 | 修复前 | 修复后 |
| --- | --- | --- |
| 输入流全零（peak<0.005，已录≥1.5s） | 没有检测到人声。请检查输入设备… | **当前麦克风没有输入信号** / 波形全是平的：系统把一个没有声音的设备设成了默认输入（常见是已断开的蓝牙耳机、虚拟声卡或「立体声混音」）。这不是你没说话。 |
| 有环境声但没人声（peak≥0.01、voicedRatio<0.05） | 同上 | **检测到环境声，但没有检测到人声** |
| 有话但没听清 / ASR 无结果 | 没有检测到人声（误导） | 「没有识别到有效语音，可以重录或直接改文字」 |

VAD 阈值与评分维度**未改动**：`threshold = Math.max(0.016, noiseFloor * 2.2)`、跳过静音分块逻辑保持原样，新增的只是“为什么没声音”的诊断与分流。

## 4. 验证

### 4.1 单测（新增 14 条，总 63 条）

`tests/unit/recorder-issue.test.ts` 覆盖：

- `peak=0, totalMs=8000` → `device-silent`
- `peak=0.003` → `device-silent`；`peak=0.02, voicedRatio≈0` → `no-speech`
- `peak=0.02, voicedRatio=0.3` → `none`；`totalMs<1500` 不判 `device-silent`
- `error` → `permission`；`supported=false` → `unsupported`；有转写文本 → `none`
- `evaluateMicTest`：`muted` / `suspended` / `peak=0` → `device-silent`；`peak=0.2, ratio=0.3` → ok
- 两套文案互不相同；`idSuffix("default") === "ault"`、空串返回「默认」

```
Test Files  8 passed (8)
     Tests  63 passed (63)
```

### 4.2 修复前/后对比

| 观测点 | 修复前（Docker v9） | 修复后（dev 3100） |
| --- | --- | --- |
| 录音中是否出现「麦克风没有输入信号」 | 否 | 是（2 秒内） |
| 停止后文案 | 没有检测到人声 | 当前麦克风没有输入信号 |
| `hasNoSpeechCopy` | true（误报） | false |
| 提交按钮 | 禁用 | 禁用（无内容，符合预期） |
| 「重新录」按钮数量 | 2 | 1 |

### 4.3 截图

- 修复前：`shots/v10/mic-before-recording.png`、`shots/v10/mic-before-after-stop.png`
- 修复后：`shots/v10/mic-after-recording.png`、`shots/v10/mic-after-after-stop.png`
- Docker 内：`shots/v10/mic-docker-recording.png`、`shots/v10/mic-docker-after-stop.png`
- 修复后 UI 全站（桌面/手机）：`shots/v10/ui/`（清单见 `docs/V10_UI_AUDIT.md`）

### 4.4 E2E 与 Docker 内回归（真实执行）

```powershell
$env:BASE_URL="http://localhost:3100"
node node_modules/@playwright/test/cli.js test tests/e2e/smoke.spec.ts --reporter=line
node node_modules/@playwright/test/cli.js test tests/e2e/v6.spec.ts --reporter=line
```

- `smoke.spec.ts`：2 passed（演示账号可进入练习/报告/模拟/知识库/排行；未登录跳登录）
- `v6.spec.ts`：4 passed（资料保存提示、表单同源、非法设置不白屏、390 宽主操作首屏可见且不被底栏遮挡）

Docker 侧（`lunheng:v10`，容器 `lunheng-v10`，`:3001`，healthy）：

```json
{"statsWhileRecording":{"hasDeviceSilentCopy":true,"hasNoSpeechCopy":false},
 "afterStop":{"hasDeviceSilentCopy":true,"hasNoSpeechCopy":false,"submitDisabled":true},
 "consoleErrors":[]}
```

证据：`shots/v10/mic-docker-evidence.json`。说明 V10 的新诊断逻辑不依赖 dev server，生产构建产物同样生效。

## 5. 如何复跑

```powershell
# 1) dev server
node node_modules/next/dist/bin/next dev -p 3100

# 2) 录音链路证据（默认 BASE_URL=http://localhost:3000，可用环境变量覆盖）
$env:BASE_URL="http://localhost:3100"; $env:TAG="after"
node scripts/v10-mic-audit.mjs

# 3) 单测
node node_modules/vitest/vitest.mjs run tests/unit/recorder-issue.test.ts
```

## 6. 限制与未验证项（如实记录）

1. **没有真实 iKF 蓝牙耳机**：本机无该硬件，用 `--use-file-for-fake-audio-capture` 喂全零 WAV，复现的是“输入流是数字静音”这一**同一状态**；真机上「耳机麦被系统静音 / 连接了但未设为默认」应产生同样的 `peak=0`，但未做硬件实测。
2. 虚拟设备的 `deviceId` 字面量就是 `default`，所以 UI 后四位显示为 `ault`；真实设备是十六进制后缀，逻辑无差异。
3. Next dev 左下角偶发「1 Issue」浮标，页面 console 无 error，生产 `next build` 不包含该浮层；未定位到业务错误，记录为 dev-only 噪声。
4. 3 秒测试回放依赖浏览器 `MediaRecorder` 对 `audio/webm` 的支持；Safari 旧版回退为不可播放时面板会提示但诊断仍生效。

## 7. 与提示词验收项对照

| 验收项 | 状态 |
| --- | --- |
| `peak=0%` 被识别为设备侧静音 | ✅ `classifyRecorderIssue` + 2 秒提前暴露 |
| `device-silent` 与 `no-speech` 文案不同 | ✅ 单测断言两套文案互异 |
| 3 秒测试可回放 | ✅ `MicPanel` 内 `audio` |
| 设备切换 / 回退 / 不静默换设备 | ✅ 降级只发生在 `Overconstrained/NotFound` 且提示 |
| 不删 V8/V9 语音安全逻辑 | ✅ 阈值、跳过静音、guard 未改 |
| 真机 iKF 验证 | ❌ 无硬件，见 §6 |
