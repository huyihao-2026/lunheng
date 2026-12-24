# 论衡 V12：面试语音、词汇卡崩、演示数据可信度修复提示词

## 0. 执行契约

你在 `D:\传智杯国赛项目` 工作。这是参赛演示项目，当前版本 V11，线上地址：

- Worker：`https://lunheng.lunheng.workers.dev`
- 本地：`http://localhost:3000`
- 技术栈：Next.js 15.5.29 + Prisma 6.19.3 + SQLite（本地）/ D1（Cloudflare）+ Workers AI。
- 演示账号：`demo@lunheng.app` / `Lunheng2026!`。

本轮只修下面三个问题，不要重做 UI、不要换框架、不要改 15 分钟训练闭环、不要动 Docker/VPS 方案。

必须遵守：

1. 先复现、再修；不能只读代码猜。
2. 每个修复都要有“本地 + Cloudflare 生产”的证据；生产不可达时，至少用 Docker 容器或 `wrangler dev` 等价验证，并如实标注。
3. 不伪造截图、不伪造转写、不把 mock 文本当真实语音识别。
4. 修完一个就回归一个：登录、演示账号直进、今日练习、训练、模拟、英语、知识库、排行、个人资料/学习设置。
5. 不把任何 Key、Cookie、Token 写入代码或日志。

---

## 1. 问题一：模拟面试的语音转文字仍然出不来

### 1.1 现象

- 在“模拟 → 面试房间”点麦克风，允许权限后说话，停止录音，输入框没有文字或只显示错误。
- 用户感觉“没有录到音”。
- 当前线上是 Cloudflare Worker；本机 `.env` 与 `wrangler.jsonc` 的 ASR 配置不一致，这是第一优先级排查点。

### 1.2 当前代码事实

- 录音/转写：`features/training/use-recorder.ts`
  - `MediaRecorder` 录 `audio/webm`，停止后 `transcribeBlob(blob)` 请求 `/api/asr`。
  - 失败时只写 `transcriptMessage`，没有在面试输入区持续展示 provider/HTTP 状态。
  - `start()` 失败会 `setInputMode("text")`，但模拟页没有明显的“已降级为文字”提示。
- 面试：`features/simulation/simulation-room.tsx`
  - `inputMode` 默认 `"text"`；点麦克风才 `recorder.start()`。
  - `recorder.transcript` 通过 `useEffect` 写入 `answer`。
  - `recorder.error` / `inputStatus` 在输入框下方，移动端可能被遮挡。
- API：`app/api/asr/route.ts`
  - `runtime = "nodejs"`，`maxDuration = 60`。
  - 只接受 `audio/webm,wav,mpeg,mp4,ogg`；限制 25MB/8MB。
- 配置：`lib/asr/config.ts`
  - `ASR_PROVIDER` 默认 `browser`。
  - `workers-ai` 时 `configured=true`，但 `model` 读取的是 `WHISPER_MODEL`，**忽略 `wrangler.jsonc` 里的 `ASR_MODEL`**。
- 健康检查：`lib/asr/transcribe.ts` 的 `checkAsrHealth()`：
  - `if (!config.configured || config.provider !== "whisper") return ok:false`。
  - 因此 `workers-ai` 永远报不健康，面试页也没有接入这个检查。
- 环境不一致：
  - 本地 `.env`：`ASR_PROVIDER="whisper"`，`WHISPER_BASE_URL="http://localhost:8000/v1"`。
  - Cloudflare `wrangler.jsonc`：`ASR_PROVIDER="workers-ai"`，`ASR_MODEL="@cf/openai/whisper-large-v3-turbo"`，`ai.binding="AI"`。
  - 两套 provider 的录音格式、模型名、错误码不同；不能假设本地通过线上就通过。

### 1.3 修复要求

#### A. 统一配置，不允许两套环境“看起来都对”

1. `lib/asr/config.ts` 读取顺序：
   - `ASR_MODEL` 优先；
   - 其次 `WHISPER_MODEL`；
   - 最后按 provider 给默认值。
2. `wrangler.jsonc`、`.env.example`、`docs/CLOUDFLARE_DEPLOY.md` 的变量名统一。
3. 不允许在代码里私自把 `workers-ai` 降级成 `mock`；mock 必须显式 `AI_MOCK=1` 或 `ASR_PROVIDER=mock`。

#### B. 让健康检查真的能用

`GET /api/asr/health` 必须支持三种结果：

```json
{ "provider": "workers-ai", "model": "@cf/openai/whisper-large-v3-turbo", "ok": true, "latencyMs": 812 }
```

- `workers-ai`：检查 `getCfEnv()` + `hasWorkersAi()`，不要只判断 `provider === "whisper"`。
- `whisper`：请求 `WHISPER_BASE_URL/health`。
- `mock`：明确返回 `ok:true, simulated:true`，UI 标“演示转写”。
- 未配置：`ok:false` + 可读错误码。

#### C. 用真实音频验证，不用 mock 代替

1. 生成/准备 3 段真实中文语音（2–8 秒，含正常停顿），格式分别为 `webm/opus` 和 `wav`。
2. 用登录后的 Cookie 调用：
   - `POST /api/asr`（整段）
   - `POST /api/asr?mode=chunk&sessionId=...&seq=0`（分块）
3. 断言：
   - 200 且 `text` 非空；
   - `provider` 正确；
   - 空音频返回 422/400，不是 200 空文本；
   - 超过 25MB 返回 413。
4. 如果 Workers AI 对 `webm` 不支持：
   - 在 `use-recorder` 停止时用 `encodeWav` 生成 16kHz 单声道 WAV 作为整段上传；
   - 或明确转换后再上传；
   - 不要把 `webm` 失败误判成“用户没说话”。

#### D. 面试页必须有可见的语音状态和文字兜底

在 `simulation-room.tsx` 输入区增加一个**始终可见**的状态条：

- `未开始` / `正在录音 00:08` / `正在转写` / `转写完成 32 字` / `转写失败：ASR_FAILED`。
- 失败时显示三个动作：
  1. `重试转写`
  2. `改用文字输入`（自动聚焦 textarea）
  3. `检查麦克风`（复用现有 `testMicrophone`）
- 录音结束但转写失败时：
  - **不要清空 answer**；
  - 保留可播放的 `audioUrl`；
  - 允许用户直接键入并提交；
  - 提交按钮只按文字长度判断，不依赖 `recorder.transcriptState`。
- 移动端状态条不能被底部导航/固定操作条遮住。

#### E. 部署后验证

1. `wrangler deploy` 后确认 Worker 版本包含最新代码。
2. 在无痕窗口用演示账号进入一场“压力面”，真实说 3 句话，停止，确认：
   - 输入框出现文字；
   - 状态条显示 provider（`workers-ai` 或实际值）；
   - 失败时出现可读错误，而不是空白。
3. 保存截图到 `shots/v12/voice-interview.png`，不要用 mock 截图冒充。

### 1.4 验收标准

- 本地和 Cloudflare 各完成一次真实录音转写；至少一端成功，另一端失败时必须显示明确错误与文字兜底。
- 不允许再出现“点麦克风后无声、无提示、无法提交”的死状态。
- `/api/asr/health` 在 `workers-ai` 下返回 `ok:true`，或返回可解释的 `ok:false` + 原因。

---

## 2. 问题二：英语词汇点“认识/不认识/模糊”后页面卡崩

### 2.1 现象

- 在 `/english/vocabulary` 任意点一个复习按钮，页面卡住/崩溃/白屏。
- 用户还提到“想回复这个单词”时也会出现，说明不只是单个按钮。

### 2.2 当前代码事实

- `features/english/vocabulary-workspace.tsx`
  - `handleReview()`：
    ```ts
    startTransition(async () => {
      const res = await reviewWord({ wordId: word.id, quality });
      if (res.ok) { ... }
    });
    if (index + 1 < words.length) setIndex(index + 1);
    else setIndex(0);
    ```
  - **没有 try/catch/finally**；server action 抛错时是未处理的 Promise rejection。
  - 桌面按钮和移动端固定条是两套按钮，可能同时触发。
- `features/english/actions.ts`
  - `reviewWord()` 内 `prisma.$transaction([...])`（upsert + review.create）。
  - 之后 `revalidatePath("/english/vocabulary")`。
  - 没有 try/catch；任何 D1/事务/约束错误都会直接抛给客户端。
- Cloudflare 使用 `scripts/cf/db.d1.ts.template` 的 `PrismaD1` 适配器；本地 SQLite 与 D1 的事务/错误行为不同。**本地一次点击未必复现，必须查生产。**

### 2.3 修复要求

#### A. 服务端：把失败变成可返回的结果

`reviewWord()` 必须：

1. 用 `try/catch` 包住数据库写入；
2. 捕获后 `console.error`（只记录 `wordId/quality/code`，不记录用户隐私）；
3. 返回 `{ ok:false, error:"复习记录保存失败，请重试" }`，**绝不向客户端抛裸异常**；
4. `revalidatePath` 放在写入成功之后，并单独 try/catch；它失败不应让整个 action 失败；
5. 如果 D1 适配器不支持当前 `$transaction` 形式：
   - 改为顺序 `upsert` + `create`；
   - 或使用 D1 `batch`；
   - 但必须保证重复点击不会产生重复复习记录（至少加幂等键/去重窗口）。

#### B. 客户端：乐观更新 + 回滚 + 明确反馈

1. `handleReview` 用 `try/catch/finally` 包住 action。
2. 先记录 `prevStatus/prevIndex`：
   - 成功：保留新状态，前移；
   - 失败：恢复状态、恢复 index、显示 toast/内联错误“保存失败，已回到当前词”。
3. `pending` 期间禁用桌面 + 移动端**所有**复习按钮；不要只禁用其中一套。
4. 连续快速点击不能并发发出多个 action。
5. 加 `app/(app)/english/vocabulary/error.tsx` 和 `loading.tsx`：
   - 页面级错误显示“这一页没能加载出来 / 重试 / 回词汇”；
   - 不能白屏。
6. 如果使用 `startTransition`，不要在里面放未捕获的 async 副作用；改用 `useTransition` + 显式 async 函数 + catch。

#### C. 必测矩阵

在本地 SQLite 和 Cloudflare D1 各跑：

| 场景 | 期望 |
|---|---|
| 认识 / 模糊 / 不认识 各 10 次 | 无白屏、无未处理 rejection |
| 快速连点 5 次 | 只产生 1 条进度更新 |
| 断网/接口 500 | 回到当前词，显示错误，可重试 |
| 移动端 390×844 固定按钮 | 不遮挡、不重复触发 |
| 刷新页面 | 进度仍正确，不重复 |

浏览器 console 必须无 `Uncaught` / `Error: ...`；服务端日志不得出现未捕获堆栈。

### 2.4 验收标准

- 三个按钮在桌面和手机各点 10 次，页面不崩、不卡死。
- 失败时用户能看到错误并继续操作，而不是白屏。
- 本地和 D1 至少各完成一次成功复习。

---

## 3. 问题三：演示账号的数据太虚，排行榜 1000+ 会伤比赛

### 3.1 当前代码事实

- `prisma/seed.ts`
  - `includeDemoPopulation = process.env.SEED_DEMO === "1"`；开启时 `totalUsers = 440`。
  - `TOP8` 的 `weeklyScore`：1284、1196、1142、1038、986、942、908、874。
  - 其余用户分数按 862→831、829、809 递减；全部 `isDemo:true`。
  - 演示账号 `u_demo`：`weeklyScore=812`、`streak=12`、`xp=4680`。
- `lib/queries/leaderboard.ts`
  - 真实用户查询 `isDemo:false`；演示账号 `includeDemo=true`，会看到 440 个演示用户。
  - `LeaderRow` 类型**没有 `isDemo` 字段**，`toRow()` 也没有返回；页面只能在顶部显示一条总横幅，无法给每行打“演示”标。
- `app/(app)/leaderboard/page.tsx`
  - 横幅：`演示赛季 · 以下 {data.total} 位为演示学员...`。
  - 行内只显示“本周 {weeklyScore} 分”，没有“演示”徽章。
  - 用户看到的 1284/1000+ 很像真实阅读时长，评委容易质疑。

### 3.2 修复目标

不是简单删掉演示数据，而是让“演示”与“真实”在视觉和数据上都不可混淆：

1. **每一行演示用户都有 `演示` 徽章**，不能只靠顶部横幅。
2. **演示榜单不再用 440 人、1000+ 分**，改成小规模、可信、明确标注的演示赛季。
3. **真实用户榜单永远不出现演示数据**（现有过滤保留）。
4. 所有“时长/积分/阅读”单位写清楚，禁止把积分显示成小时。

### 3.3 具体实现

#### A. 数据层

1. `LeaderRow` 增加 `isDemo: boolean`；`toRow`、`meRow` 都要填。
2. `getLeaderboard` 返回 `demoCount`（可选），用于文案。
3. 演示账号的 `includeDemo` 保持，但:
   - 将 `SEED_DEMO=1` 的演示人口从 440 降到 **12–24 人**；
   - `TOP8` 的 `weeklyScore` 控制在 **480–920**，不得出现 1000+；
   - `u_demo` 的 812 分对应一个合理名次（如 6/20），不要伪造“第 128 名/超过 71%”；
   - `streak`/`longestStreak` 不超过 60 天；
   - `xp`、`todayMinutes`、`studySec` 与分数保持同一量级。
4. 如果不想改 440 人种子，至少：
   - 演示账号排行榜只展示 `top 8 + 自己`，不展示 440 行；
   - 所有分数上限 920；
   - 页面写“演示赛季 · 8 位演示学员”，不写 440。

推荐做前者：**12–24 人、每人有 `isDemo`、总分 480–920**。

#### B. 页面层

1. `Row` 中：
   - 名字后加 `<span>演示</span>` 徽章；
   - 分数后加单位“分”，不要只给数字；
   - 如果 `row.isDemo`，整行加浅色斜纹/虚线边框，视觉上区分。
2. 顶部横幅固定文案：
   - “演示赛季 · 以下均为演示学员，数据用于功能展示，不构成真实排名。”
3. 侧栏“AI 观察”：
   - 如果 `me.isDemo`，文案前加“演示观察”；
   - 不要用“你的表达已经能站住”这种像真实评价的句子。
4. 新增“数据说明”折叠块：
   - 演示数据来源、更新方式、如何切换真实账号。
5. 真实用户（`isDemo=false`）：
   - 排行榜为空时显示“还没有真实学习者，完成一次训练后进入榜单”；
   - 不显示演示赛季横幅。

#### C. 全站演示数据审计

至少检查：

- `/leaderboard`：440、1284、1000+、排名/百分比；
- `/profile`：128/360 概念、Lv.7、加入 86 天、平均分 80.3；
- `/knowledge`：已练 36/360、掌握 65%、本周新增 4；
- `/practice`：已连续 13 天、本周 6/7、结构分 84；
- `/english`：今日已学 1、连续 13 天；
- `/sessions`：演示会话时长/分数。

要求：

- 所有演示值有 `演示` 标识；
- 不出现“1000+ 小时/1000+ 分”这种夸张值；
- 真实新用户仍是全 0；
- 演示账号切换真实账号后不串数据。

### 3.4 验收标准

- 演示账号 `/leaderboard`：不超过 24 行，所有行有“演示”徽章，最高分 ≤ 920。
- 真实新用户 `/leaderboard`：`未上榜` / `共 0 位真实学习者`，没有演示行。
- 截图：`shots/v12/leaderboard-demo.png`、`shots/v12/leaderboard-new-user.png`。
- 评委能在 3 秒内看出“这是演示数据”，但页面仍然完整可演示。

---

## 4. 统一回归与交付

### 4.1 必须跑的检查

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm test
pnpm build
```

以及：

- 浏览器 console 无未捕获错误；
- `/api/asr/health` 返回可解释 JSON；
- 演示账号 / 新注册账号各走一遍六页；
- 移动端 390×844：面试输入区、词汇固定按钮、排行榜行不重叠。

### 4.2 交付物

- 代码修复；
- `docs/V12_AUDIT.md`：三个问题的复现、根因、修复、证据、未解决风险；
- `shots/v12/`：语音成功/失败、词汇操作、演示/真实排行榜截图；
- 更新 `README.md` 的“演示数据说明”和“语音输入配置”。

### 4.3 禁止

- 禁止用 `mock` 文本冒充真实语音识别；
- 禁止把 440 个演示用户继续当真实榜单；
- 禁止只改文案不改数据；
- 禁止把“保存失败”吞掉不提示；
- 禁止为了通过测试删除错误处理。

## 5. 建议执行顺序

1. 先修词汇卡崩（用户最容易被阻断）；
2. 再修面试语音（先让失败可见，再修 provider）；
3. 最后改演示数据与排行榜；
4. 全量回归、部署、截图。

完成后给出一句话结论：三个问题分别是否解决、哪些还需要线上环境验证。
