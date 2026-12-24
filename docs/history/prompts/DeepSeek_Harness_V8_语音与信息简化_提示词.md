# 论衡 V8：语音转写修复 + 红线引导语清理

> 执行对象：另一条同工作区的 DeepSeek Harness 会话。  
> 本文是执行契约，不是建议。先读代码、先复现，再改；不要重写项目，不要用“浏览器不支持”作为最终结论。

---

## 0. 执行契约

1. 工作目录：`D:\传智杯国赛项目`。
2. 先读：
   - `features/training/use-recorder.ts`
   - `app/api/asr/route.ts`
   - `features/training/training-workspace.tsx`
   - `features/topic/topic-workspace.tsx`
   - `features/simulation/simulation-room.tsx`
   - `features/english/shadowing-workspace.tsx`
   - `app/(app)/training/[conceptId]/page.tsx`
   - `docker-compose.yml`、`Dockerfile`、`.env`、`.env.example`
3. 先跑：
   - `docker compose ps`
   - `curl -I http://localhost:3000/login`
   - 用 Chrome/Edge 打开 `/training/程序正义`，点麦克风，确认“录音已捕获但无转写”的现象。
4. 写 `docs/V8_AUDIT.md`：记录当前 ASR 链路、为什么失败、哪些页面没有传 `serverAsrEnabled`、哪些 env 为空。
5. 不允许：
   - 用 mock 文本冒充语音识别；
   - 用“当前浏览器不支持”作为完成状态；
   - 在客户端写 `WHISPER_API_KEY`；
   - 把音频或密钥写日志、写数据库、提交 Git；
   - 为了让测试变绿而跳过真实录音测试。
6. 完成标准：在 **不依赖浏览器 Web Speech** 的情况下，Chrome/Edge 录音 20 秒，停止后能得到中文转写；边录边转时首段文字 ≤4 秒出现；提交后能生成复盘。达不到就写清阻塞证据，不要假完成。

---

## 1. 现状与根因（必须先在审计里确认）

### 1.1 不是“浏览器不支持录音”

截图和代码证明：

- `features/training/use-recorder.ts:291-330` 已经成功 `getUserMedia` + `MediaRecorder`，页面出现“录音已捕获”、有音频大小、有回放；录音链路是通的。
- 失败的是 **转写链路**，不是麦克风。

### 1.2 当前 ASR 链路是断的

- `.env`：
  - `ASR_PROVIDER="browser"`
  - `WHISPER_API_KEY=""`
  - `WHISPER_BASE_URL="https://api.openai.com/v1"`
- `features/training/use-recorder.ts:201-258` 只依赖 `window.SpeechRecognition ?? window.webkitSpeechRecognition`。
- 浏览器没有该对象、或它连接 Google 服务失败时，`transcriptState` 变成 `unsupported`，`training-workspace.tsx:482-494` 只显示“停止后自动转写”。
- 但 `serverAsrEnabled` 只有训练页传：
  - `app/(app)/training/[conceptId]/page.tsx:80-82` 传了；
  - `features/topic/topic-workspace.tsx:38`、`features/simulation/simulation-room.tsx:55`、`features/english/shadowing-workspace.tsx:57` 都没有传。
- 即使训练页传了，当前 `serverAsrEnabled` 也是 false，因为 `.env` 是 `browser` 且 `WHISPER_API_KEY` 为空。
- `app/api/asr/route.ts:37-61` 已经支持 `whisper`，但 `browser` 直接 501，`whisper` 缺 key 也 501；所以当前必然失败。
- 结论：**需要一条不依赖浏览器、不依赖额外付费 Key 的服务端 ASR 链路。**

### 1.3 语音页的提交也会被卡住

`training-workspace.tsx:522` 在 `liveTranscript.trim().length < 10` 时禁用提交；没有转写就没有文字，核心流程直接卡死。

---

## 2. 目标

### 2.1 语音

- 录音仍然只在内存，不落盘；保留试听、计时、音量、停顿统计。
- 新增**自托管 ASR 服务**，作为默认路径；不要求用户再申请第三方 Key。
- 客户端把录音分块发给服务端，边录边出文字；停止后再做一次完整转写校正。
- 浏览器 Web Speech 仅作为可选加速器，**不得作为唯一路径**；失败时自动切到服务端，不显示“浏览器不支持”作为终点。
- 所有语音页面（训练、随机话题、模拟面试、英语跟读）共用同一条链路。
- 失败时保留录音，提供“重试转写”和“改用文字”，不丢用户输入。

### 2.2 红线引导语

删除截图中红笔标出的页面级引导语、营销式副标题、重复说明和演示模式提示；保留 H1、功能标签、必要操作说明。桌面和手机共用同一套删减结果。

---

## 3. 任务 A：语音转写

### A1. 架构（默认本地，外部可选）

```text
浏览器
  MediaRecorder（试听/最终音频）
  AudioWorklet（PCM 16k 单声道）
       │ 每 2.5s 生成 WAV chunk
       ▼
  POST /api/asr?mode=chunk&sessionId=...&seq=...
       │
       ▼
Next.js /api/asr
       │  OpenAI-compatible /v1/audio/transcriptions
       ▼
自托管 faster-whisper（Docker 服务 asr）
  或 外部 Whisper 兼容服务
```

优先级：

1. **自托管 faster-whisper**（默认，无外部 Key）；
2. 外部 OpenAI-compatible Whisper（`WHISPER_API_KEY` 存在时）；
3. 浏览器 Web Speech（仅当它在 2 秒内真的返回结果，作为可选加速）；
4. 文字输入（最后兜底，但不能是唯一路径）。

### A2. 增加自托管 ASR 服务

在 `docker-compose.yml` 增加 `asr` 服务，与应用同一网络：

- 使用 OpenAI-compatible 的 faster-whisper 服务镜像；优先 `fedirz/faster-whisper-server` 的 CPU 镜像，固定一个已验证的 tag，不要 `latest`。
- 模型：中文优先 `Systran/faster-whisper-small`；如果机器太慢，降到 `base` 或 `tiny`，但必须在验收里记录实际延迟。
- 环境：
  - `WHISPER__MODEL=Systran/faster-whisper-small`
  - `WHISPER__COMPUTE_TYPE=int8`
  - `WHISPER__LANGUAGE=zh`
- 模型缓存使用命名卷 `whisper-cache`，不要写进镜像层；如果启动下载太慢，写一个 `asr/Dockerfile` 预热模型。
- 健康检查：请求 `http://asr:8000/health` 或 `/v1/models`；`start_period` 给足 180 秒。
- 应用容器：
  - `ASR_PROVIDER=whisper`
  - `WHISPER_BASE_URL=http://asr:8000/v1`
  - `WHISPER_API_KEY=local`
  - `WHISPER_MODEL=whisper-1`（兼容服务通常忽略模型名，或以服务端配置为准）
  - `depends_on: asr: condition: service_healthy`
- 本地开发：`docker compose up -d asr`，`.env.local` 用 `WHISPER_BASE_URL=http://localhost:8000/v1`；不要把 `local` 当成真实密钥。
- `app/api/asr/route.ts` 保持 OpenAI-compatible 调用；如果镜像的接口不是 `/v1/audio/transcriptions`，在 `lib/voice/asr-provider.ts` 里适配，不要把路径写死在 UI。
- 增加 `GET /api/asr/health`，返回 `{ provider, model, ok }`，不返回 key。

**禁止**：让用户为了核心功能再去注册第三方账号；本地服务必须能跑。若镜像/模型在当前机器确实跑不起来，记录真实错误、镜像大小、CPU/内存、启动日志，并给出外部 Whisper 作为备选，但不能把核心功能标记为完成。

### A3. `/api/asr` 支持分块

保留现有整段上传，新增：

- `POST /api/asr?mode=chunk&sessionId=<id>&seq=<n>`
- 表单字段：`audio`（WAV/WebM）、`language`（默认 zh）。
- 校验：登录、大小 ≤8MB/块、总时长 ≤300 秒、MIME 白名单、`sessionId` 只允许 `[A-Za-z0-9_-]{8,64}`。
- 返回：`{ text, provider, seq, durationMs }`。
- 服务端不持久化音频；不把音频写入临时文件后忘记删除；异常要清理。
- 同一 `sessionId` 的请求串行化或允许乱序但客户端按 `seq` 合并；服务端只做无状态转写。
- 超时 30 秒/块；失败返回结构化错误码，不要 500 HTML。
- 整段 final 请求：`mode=final`，用完整录音做一次校正，返回带标点的最终文本。
- 频率限制：每用户每分钟 ≤30 块；防止刷接口。
- 不要记录音频内容；日志只记录 `sessionId`、时长、字节数、耗时、错误码。

### A4. 客户端：录音 + PCM 分块

不要只改 `serverAsrEnabled` 布尔值；要重做录音 hook 的转写部分：

1. 保留 `MediaRecorder` 用于试听和 final 整段上传。
2. 新增 `AudioWorklet`（`public/worklets/pcm-capture.js`）从 `MediaStreamAudioSourceNode` 取 `Float32Array`。
   - 单声道、16kHz；如果 AudioContext 采样率不是 16k，做线性重采样。
   - 每 2.5 秒切一个 chunk；chunk 间保留 0.2 秒重叠，服务端合并时去重。
   - 转成 16-bit PCM WAV（`audio/wav`），不要直接发 WebM 分片；WebM 只有第一块有头，后续块不可独立解码。
3. 发送队列：
   - 同一时间只允许 1 个 chunk 在途；后续 chunk 排队，避免乱序。
   - 每个 chunk 带 `sessionId`、`seq`；收到结果按 `seq` 合并。
   - 合并规则：如果新文本开头和已合并文本尾部有 ≥8 字重叠，去掉重叠；否则用空格/标点连接。
   - 只把 final 文本写回 `transcript`；partial 只更新显示。
4. 停止：
   - 停止 chunk 生产；
   - 等待最后一个 chunk；
   - 把完整 `MediaRecorder` blob 发 `mode=final`；
   - final 成功则替换全文；失败则保留 chunk 合并文本，并提示“已保留分段转写，可重试校正”。
5. 错误：
   - `ASR_NOT_CONFIGURED`：显示“服务端转写未配置”，给出 `/settings` 或文档入口，不显示“浏览器不支持”；
   - `ASR_TIMEOUT`/`ASR_FAILED`：保留音频，显示“重试转写”；
   - 网络断开：停止发送，保留本地 chunk 文本，恢复后重试 final；
   - 麦克风拒绝：保留现有 `classifyMicError`，切文字。
6. 所有语音页面统一：
   - 删除 `serverAsrEnabled` 这种只在一个页面传的布尔值；
   - 在 `useRecorder` 内部按服务端能力请求；或者所有页面统一从同一个 server component 传 `asrEnabled`。
   - 训练、随机话题、模拟面试、英语跟读都必须走同一条链路。

### A5. UI 状态（必须让用户知道在发生什么）

录音区至少显示：

- `正在录音 00:12`
- `正在转写第 3 段…` / `已转写 42 字`
- `停止并生成文字`
- `转写完成 · 可修改`
- `转写失败 · 重试` / `改用文字输入`

要求：

- 录音按钮和停止按钮不因转写请求而禁用录音本身；
- 停止后显示“正在整理最后一段”，不要空白；
- 转写文字可编辑；编辑后 `transcript` 为准；
- 提交按钮只在“录音中/请求麦克风”时禁用；转写失败但用户手动输入 ≥10 字时允许提交；
- 移动端按钮在首屏可见，不重复放一份。

### A6. 测试（硬性）

1. **无 Web Speech 测试**：
   - Playwright 启动 Chrome，`addInitScript` 删除 `window.SpeechRecognition` 和 `window.webkitSpeechRecognition`；
   - 使用 fake mic + 一段 20 秒中文 WAV（可用 Windows SAPI 生成，或录一段）；
   - 开始录音，断言 4 秒内出现第一段 partial 文字；
   - 停止，断言 15 秒内 `#transcript` 长度 ≥10，且不含“浏览器不支持”；
   - 提交，断言进入复盘/报告。
2. **本地 ASR 健康**：`docker compose up -d asr` 后 `/api/asr/health` 返回 ok；停掉 asr，页面显示可重试错误，不白屏。
3. **长音频**：60 秒录音，分块不乱序、不重复；final 校正后文本长度合理。
4. **无 Key 路径**：不设置任何外部 `WHISPER_API_KEY`，仅本地服务，完成上述流程。
5. **其他页面**：随机话题、模拟面试、英语跟读各跑一次短录音，确认都能转写。
6. **隐私**：抓包/日志确认没有音频落盘、没有 key 出现在客户端 bundle。

验收时必须附：实际命令、实际延迟数字、截图/录屏、失败日志（如有）。

---

## 4. 任务 B：删除红线引导语

### B1. 原则

- 删的是**页面级引导语、营销式副标题、重复说明、演示模式提示**。
- 保留：H1、功能标签（如 `NOTES`、`PROMPTS`）、必要操作说明、隐私/安全提示。
- 不删表单 label、按钮文字、错误提示、空态说明。
- 桌面和手机同一套；不要只 `hidden md:block` 把桌面删了、手机还留着。

### B2. 精确清单

| 页面 | 当前文案/位置 | 动作 |
|---|---|---|
| 训练首页 | `app/(app)/training/page.tsx:47` `TRAINING / 训练` | 删除整行 |
| 训练首页 | 同文件 `:49` “两种练法：把一个概念讲透，或者在三分钟里讲清一个立场。” | 删除整段 |
| 训练首页 | 同文件 `:233` “演示模式：无 Key 也能完整训练；有 Key 时由真实模型生成追问与复盘。” | 删除整块；运行模式移到 `/settings` 的“运行状态” |
| 训练-随机话题 | `app/(app)/training/topic/page.tsx:59` `TRAINING / 训练` | 删除整行 |
| 今日 | `app/(app)/practice/page.tsx:99-102` `MON · 12/07` 日期行 | 删除整行；日期不进入主视觉 |
| 今日 | 同文件 `:108` `规则选题` / `规则回退` 状态 chip | 删除；空态直接用 CTA，不用规则术语 |
| 模拟 | `app/(app)/simulation/page.tsx:34` `SIMULATION / 面试模拟` | 删除整行 |
| 模拟 | 同文件 `:39` “不是题库，是追问。面试官会根据你刚才的话继续问，直到你的理由站不住，或者真的站住。” | 删除整段 |
| 模拟 | 同文件 `:148` `DEMO MODE / 演示模式` 侧栏卡 | 删除；运行模式移到 `/settings` |
| 英语词汇 | `app/(app)/english/vocabulary/page.tsx:127` “标记「认识 / 模糊 / 不认识」，系统按 SM-2 排下一次复习” | 删除整行；SM-2 只放在“每组”旁的 `?` tooltip（`title`/`aria-label`），不占正文 |
| 知识库 | `app/(app)/knowledge/page.tsx:53` `KNOWLEDGE BASE / 知识库` | 删除整行 |
| 知识库 | 同文件 `:61` “不是收藏夹。每个概念都要经过「读 → 说 → 复盘」，才算你的。” | 删除整段 |
| 个人资料 | `app/(app)/profile/page.tsx:50` “公开信息会出现在排行榜与好友页；邮箱仅自己可见，学习设置已移到单独页面。” | 删除整段；隐私说明保留在字段 label/`title` |
| 训练-概念页 | `app/(app)/training/[conceptId]/page.tsx:160` “概念卡为人工编校内容…演示模式…” | 删除演示模式半句；只保留必要的内容来源说明，或移到 `docs` |
| 训练-复述 | `features/training/training-workspace.tsx:556` “演示模式：确定性 mock 评测，可复现” | 改成不显眼的运行状态，不在主操作区；无 Key 时也不要挡流程 |

保留：

- `TODAY'S PRACTICE / 今天这一次`（卡片内容标签）
- `RETELL / 复述`、`NOTES / 用自己的话记`、`PROMPTS / 卡住时看这里` 等功能标签
- “合上笔记，说给一个没听过的人”（核心指令）
- “录音只用于本次转写，不上传第三方、不落盘”（隐私提示，保留）
- “选择后自动进入下一个词”（操作反馈；它现在在按钮下方，保留）

### B3. 手机端

- 390、360、430 三个宽度检查：被删文案不出现；H1 不被截断；首屏主操作可见。
- 删除后如果页面顶部只剩 H1，允许把 H1 下移 8–12px 补空间，但不要加回副标题。
- 手机端不得出现“桌面删了、手机还留着”的重复文案；用同一组件，不要两套。
- 删除后检查空态：今日无待练概念、知识库无进度、模拟无记录时，仍有清晰的下一步 CTA。

### B4. 验收

```bash
# 这些字符串在页面源码/构建产物中应为 0（注释和 docs 除外）
rg "两种练法：把一个概念讲透|不是题库，是追问|不是收藏夹|公开信息会出现在排行榜|标记「认识 / 模糊 / 不认识」|TRAINING / 训练|SIMULATION / 面试模拟|KNOWLEDGE BASE / 知识库|演示模式：无 Key"
```

- 桌面 1440×900、手机 390×844 截图各一组；
- 对比删除前后，确认只删引导语，不删操作；
- 页面无横向滚动、无控制台错误。

---

## 5. 回归与质量门

必须全部通过：

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vitest/vitest.mjs run
node node_modules/next/dist/bin/next lint
node node_modules/next/dist/bin/next build
```

新增测试：

- `tests/asr-streaming.spec.ts`（无 Web Speech + fake mic + 本地 ASR）
- `tests/asr-fallback.spec.ts`（ASR 停掉 → 可重试/文字输入）
- `tests/copy-cleanup.spec.ts`（红线文案不存在；桌面/手机）
- 现有 19 个测试不得回归。

Docker：

```bash
docker compose build
docker compose up -d
docker compose ps
curl -I http://localhost:3000/login
curl http://localhost:3000/api/asr/health
```

`asr` 与应用都 healthy；首次启动模型下载时间要记录，不能假装秒开。

---

## 6. 里程碑

- **M0 审计**：复现、读代码、写 `docs/V8_AUDIT.md`；确认根因和页面缺口。
- **M1 本地 ASR**：compose 增加 `asr`，`/api/asr/health` 通，整段转写通。
- **M2 分块转写**：PCM/WAV chunk、队列、合并、final 校正；无 Web Speech 也能出字。
- **M3 全页面接入**：训练、话题、模拟、英语跟读统一。
- **M4 红线清理**：按 B2 表删除，桌面/手机截图。
- **M5 交互与错误**：重试、切文字、移动端首屏、加载态。
- **M6 回归/交付**：测试、Docker、文档、截图、Git 提交。

每个里程碑结束：typecheck、相关测试、截图、提交；不要最后一次性提交。

---

## 7. 交付物

- `docs/V8_AUDIT.md`：根因、页面缺口、ASR 选型、实测延迟。
- `docs/ASR.md`：本地服务启动、模型、端口、健康检查、外部 fallback、故障排查。
- `docs/V8_CHANGELOG.md`：改了什么、删了哪些文案、截图路径。
- `docker-compose.yml` +（如需要）`asr/Dockerfile`：`asr` 服务可一键起。
- `.env.example`：新增 `ASR_PROVIDER`、`WHISPER_BASE_URL`、`WHISPER_MODEL`，不写真实 key。
- 测试：ASR 无 Web Speech、ASR 故障、文案清理、移动端。
- 截图：`shots/v8/` 下桌面/手机各页，以及录音转写中/完成/失败三态。
- Git：分 M0–M6 提交，工作树干净。

---

## 8. 启动语（写完提示词后发给执行会话）

```text
请完整读取 DeepSeek_Harness_V8_语音与信息简化_提示词.md，按 §0 开始执行。
不要先问我，不要重写项目；先读代码、复现语音失败、写 docs/V8_AUDIT.md，
然后按 M0–M6 实现本地 ASR、分块转写、全页面接入和红线文案删除，
最后跑测试、Docker、截图、提交 Git。
核心验收：删除 window.SpeechRecognition 后，Chrome/Edge 录音 20 秒仍能转写并提交复盘。
```

---

## 9. 一句话总结

**不要再修“浏览器语音识别”，要修“录音之后的转写链路”：本地 faster-whisper + PCM 分块 + final 校正；同时把页面级红线条目全部删掉，只留 H1 和必要操作。**
