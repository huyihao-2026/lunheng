# V9 变更记录

## M0 审计

- 复现 11 秒静音被 faster-whisper 转写为重复的“我只想要你和我一起去”。
- 确认旧链路无 VAD、无 chunk 门控、无幻听拦截，静音也会进入“转写完成”。

## M1 麦克风与 VAD

- `features/training/use-recorder.ts`
  - 设备枚举/选择、track.label；
  - `testMicrophone()` 3 秒自检；
  - 自适应噪声底、峰值/人声比/已录人声统计；
  - 关闭浏览器降噪/自动增益，单声道；
  - 静音 chunk 门控；
  - final 人声不足 → `no-speech`，不请求 ASR。
- `public/worklets/pcm-capture.js`
  - 2.5 秒 chunk、0.2 秒重叠；
  - 每块 rms/peak/voicedMs；
  - final 尾包。
- `components/voice/mic-source.tsx`
  - 设备下拉、检查麦克风、输入峰值与提示。

## M2 幻觉拦截与合并

- 新增 `lib/voice/guard.ts`
  - 已知幻听句；
  - 连续重复短语；
  - 空文本；
  - `dedupeTranscript`。
- `lib/voice/merge.ts`
  - 每段先 guard；
  - 合并后 dedupe；
  - 保留 0.2 秒重叠去重与尾部重启清理。
- `lib/asr/transcribe.ts`
  - `vad_filter=true`；
  - `condition_on_previous_text=false`；
  - `no_speech_threshold=0.6`；
  - 幻听结果返回 422。

## M3 UI 真实性

- 训练录音卡：
  - 设备与“检查麦克风 3 秒”；
  - `已录 / 人声 / 峰值 / 跳过静音`；
  - `no-speech` 状态与三个后续动作；
  - 提交按钮在无文本时禁用。
- 话题、模拟、跟读同步 `no-speech` 与重试语义；跟读静音不评分。
- 删除“停止后自动转写”“转写完成”等与真实状态冲突的文案。

## M4 测试与 Docker

- `tests/asr/silence.spec.ts`：11 秒静音 + 删除 SpeechRecognition + 切文字提交。
- `tests/unit/asr.test.ts`：guard/dedupe/strip 覆盖。
- 3 条 ASR Playwright 全通过；49 单测通过；`tsc`、lint、build 通过。
- Docker v9：app + asr healthy；390/1440 静音验收。

## 验证命令

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vitest/vitest.mjs run
node node_modules/next/dist/bin/next build
docker compose build app
docker compose up -d
BASE_URL=http://localhost:3000 npx playwright test -c playwright.asr.config.ts
```

## 结果

- 11 秒静音：0 字、无幻听、无“转写完成”、提交禁用；可切文字提交。
- 20 秒正常语音：转写并提交成功，尾句重复已清除。
- Docker v9 镜像 `c731b5f038b9`，容器 BUILD_ID `2DcInf5Xc8MpJewZqfIcQ`。
