# V12 审计：词汇保存、语音健康与演示排行

日期：2026-12-13
范围：只修三处真实问题，不改选题、视觉主题与既有训练流程。

## 1. 复现

### 1.1 词汇「认识/模糊/不认识」

| 场景 | 结果 |
|---|---|
| 本地 v11，同一个词连续点「认识」3 次 | 页面未崩，但 `reviewWord` 先 `upsert` 再 `create` 不在事务里；`create` 失败时已写进度会被回滚重试覆盖 |
| 本地 10 次连续点击 | 词条前进，console 0；未复现整页崩溃 |
| Cloudflare 线上，评价一次 | 页面曾显示「这一页没能加载出来」；之后复现为偶发 |
| 断网/请求失败 | 没有页面级 error boundary，Server Action 只抛错；无法保证用户看到可恢复提示 |

根因：`reviewWord` 的两个写操作不原子，客户端 `handleReview` 无 `try/catch`，路由段无 `error.tsx`/`loading.tsx`。线上偶发空页与本地未复现并不矛盾，属于同一失败面。

### 1.2 ASR 健康与「只显示 whisper」

- 本地 `.env` 无 `ASR_*`，但 Docker compose 注入 `ASR_PROVIDER=whisper`；`lib/asr/config.ts` 固定 `model: "whisper-1"`，忽略 `ASR_MODEL`。
- `/api/asr/health` 只返回 `{ provider, model, ok, latencyMs }`，无 `error` / `simulated`，前端无法知道是真实 Whisper、Workers AI 还是模拟。
- 模拟室输入默认「麦克风」，状态行只写 `ASR`，没有 provider/model/latency；用户以为语音已就绪。
- Cloudflare Workers 的 `WORKERS_AI` binding 在生产不可用，返回超时；不能把该入口标成「真实语音上线」。

### 1.3 演示排行

| 指标 | 修复前 |
|---|---|
| 演示人数 | 440 |
| 演示分数 | 86–124（旧赛季权重） |
| 演示账号 | 812 分，但和真实用户混在同一列表 |
| 徽章 | 无「演示」标识 |
| 新用户 | 空榜正常 |

## 2. 修复

1. **词汇保存原子化**：`reviewWord` 改为顺序 `upsert` → `create`，`revalidatePath` 单独兜底；`reviewVocabulary` 在任何写失败时返回可读错误，不回滚已成功的复习。
2. **客户端防连点与回滚提示**：`handleReview` 捕获异常，显示「网络连接中断，进度已回滚，请重试」；`pendingRef` 保证连续点击只发一个请求。
3. **页面级兜底**：新增 `app/(app)/english/vocabulary/loading.tsx` 骨架与 `error.tsx`（重试/回词汇）；错误页不泄露堆栈，只显示 message + digest。
4. **ASR 健康可解释**：`config.model` 读取 `ASR_MODEL || WHISPER_MODEL`；health 返回 `provider/model/ok/latencyMs/error/simulated`；Workers AI 未配置返回 `503 WORKERS_AI_UNAVAILABLE`，模拟 provider 明示 `simulated:true`。
5. **模拟室真实状态**：输入区显示 provider · model · latency 与麦克风状态；默认仍是文字输入，录音按钮明确「麦克风」；无 Key/无绑定时不谎报语音就绪。
6. **演示排行隔离**：种子改为 20 人演示赛季，最高 920、最低 480、演示账号 812 第 6；列表行显示「演示」徽章与虚线，页头横幅「以下 20 位均为演示学员」，新用户空榜。

## 3. 验收

| 项 | 结果 |
|---|---|
| Vitest | 9 文件 / 66 项全过 |
| Playwright | 16/16（含 V12 4 条） |
| typecheck / lint | 均 0 |
| `next build` | 20/20，宿主 `BUILD_ID = DYseh8vlygOe2ea2J8s9a`；Docker `EX5rGACy67tQBWECsizbSSun` |
| 词汇 10 连点 | 11 个不同词，10 POST，console 0 |
| 词汇 5 连点 | 仅 1 POST，无崩溃 |
| 失败注入 | toast 出现，词条前进，可继续 |
| 错误页注入 | 「这一页没能加载出来」+ 重试/回词汇，截图 `shots/v12/vocab-error-page-1440.png` |
| 模拟 390 | 输入 300px，提交可见，页面 960，ASR 状态真实，console 0（网络中断探针除外） |
| 演示排行 | 20 人、812 分第 6、920 最高、演示徽章、`shots/v12/leaderboard-demo-1440.png` |
| 新用户排行 | 未上榜，空态，`shots/v12/leaderboard-new-1440.png` |
| Docker v12 | `lunheng:v12` 镜像 `4d472e746df8` + `lunheng-asr` healthy（3000，TZ Asia/Shanghai），Docker 内 16/16 全过；登录 200 |

## 4. 真实 ASR（本机 faster-whisper）

| 用例 | 结果 |
|---|---|
| 正常 10 秒（SAPI 生成中文） | 200，74 字，8.9s |
| 11 秒静音（playwright fake mic） | 422 `ASR_HALLUCINATION`，161ms，0 字 |
| 1 秒空音频 | 422 `ASR_EMPTY_AUDIO`，124ms |
| 26MB 超限 | 413 `ASR_AUDIO_TOO_LARGE`，91ms |
| 浏览器 webm 20 秒 | 200，73 字，提交报告；`shots/v12/webm-recording-1440.png` |

## 5. Cloudflare Pages 的真实状态

- Pages 入口 `https://lunheng-gateway.pages.dev` 可打开，但 AI 健康接口为 **503 `WORKERS_AI_UNAVAILABLE`**（Workers AI binding 超时/不可用）。
- 线上偶发词汇页错误已由本地 error boundary 兜底，但 Pages 的 ASR 不能作为「真实语音」对外宣传。
- 因此 V12 只声明「本地 Docker + faster-whisper 可验收」；Pages 仅预览，正式语音入口仍阻塞在 VPS/域名/HTTPS。

## 6. 剩余风险

1. 浏览器录音在无真实麦克风的 CI 环境用 fake device；真实手机需 HTTPS 与用户授权后才能最终验收。
2. 20 人排行分值是演示数据，真实账号仍从 0 开始；不在 UI 中混排。
3. Docker v12 已完成 build/up 与 Docker 内 16/16 验收；正式 VPS/域名/HTTPS 仍缺用户输入，V12 不声称公网语音已上线。
