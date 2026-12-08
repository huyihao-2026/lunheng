# 论衡 · 进度与验收状态

> 更新时间：2026-12-08（Asia/Shanghai）  
> 当前：V9 静音幻听修复 / 麦克风自检 / VAD / 分块门控完成，Docker v9 与 ASR 双服务 healthy。V8 本地 ASR、V7 外部部署等待 GitHub/VPS/Coolify 输入；V1–V6 保留为历史阶段。

## 1. 里程碑

| 阶段 | 内容 | 状态 | 证据 |
|---|---|---|---|
| V1 M0–M6 | Next.js 工程、设计系统、练习闭环、模拟/话题、RAG 知识库、英语、排行/资料、文档 | ✅ | `docs/ARCHITECTURE.md`、`shots/` |
| V2 M1–M6 | 墨白玻璃、10 主题、CET4/6、演示赛季、真实空态 | ✅ | `docs/V2_AUDIT.md`、`shots/v2/` |
| V3 M1–M6 | 纯白主题、全站字号、主题面板、隐藏路由、Docker v3 | ✅ | `docs/V3_CHANGELOG.md`、`shots/v3/` |
| V4 M0–M6 | 语音状态机/ASR 降级、16px、10 主题一屏、360 概念、Docker v4 | ✅ | `docs/V4_AUDIT.md`、`shots/v4-acceptance/` |
| V5 M0–M6 | 今日页收敛、资料/设置拆分、手机 30 次审计、Docker v5 | ✅ | `docs/V5_AUDIT.md`、`shots/v5-acceptance/` |
| V6 M0 | 复现保存转圈/提示残留/设置白屏、手机基线 | ✅ | `docs/V6_AUDIT.md` |
| V6 M1 | 资料保存表单与 pending 修复 | ✅ | `features/profile/*` |
| V6 M2 | 设置保存错误处理、专属 error、toast 清理 | ✅ | `features/profile/actions.ts`、`app/(app)/settings/*` |
| V6 M3 | 手机壳层、tabbar、Header、固定操作条 | ✅ | `docs/UI_V6.md` |
| V6 M4 | 今日/话题/词汇/设置/知识库手机首屏 | ✅ | `shots/v6-acceptance/` |
| V6 M5 | 12 条 E2E、Docker v6、30 次手机审计 | ✅ | `shots/v6-acceptance/audit-v6.json`、`e2e-docker.log` |
| V6 M6 | 文档、README、截图、Git | ✅ | `docs/V6_CHANGELOG.md` |
| V7 M0–M4 | 7 Agent 真实接入、Guardian、UI 标识、失败回退、38 单测 | ✅ | `docs/V7_AUDIT.md`、`shots/v7-acceptance/` |
| V7 M5 | Docker v7 build/up、容器内真实 AI | ✅（本地） | `docs/DEPLOYMENT.md` |
| V7 M6 | 文档、安全扫描、Git（本地完成） | ✅ | `docs/V7_CHANGELOG.md`、`V7_SECURITY.md` |
| V7 外部部署 | GitHub 新仓库、VPS、Coolify、HTTPS、自动部署 | ⏸ 待输入 | 无 gh/remote、无 VPS/域名 |
| V8 M0 | 语音失败复现、ASR 架构审计 | ✅ | `docs/V8_AUDIT.md` |
| V8 M1 | 本地 faster-whisper 服务、模型挂载、ASR API | ✅ | `docs/ASR.md`、`docker-compose.yml` |
| V8 M2 | AudioWorklet 2.5s 分块、合并、final 校正 | ✅ | `public/worklets/`、`lib/voice/` |
| V8 M3 | 训练/话题/模拟/跟读统一接入 | ✅ | `features/training/use-recorder.ts` |
| V8 M4 | 删除演示/重复说明等干扰文案 | ✅ | `docs/V8_CHANGELOG.md` |
| V8 M5 | 删除 SpeechRecognition 后 20s 录音转写、ASR 回退测试 | ✅ | `shots/v8-acceptance/` |
| V8 M6 | Docker v8 + asr、文档、截图、Git | ✅ | `docs/V8_CHANGELOG.md` |
| V9 M0 | 复现 11s 静音幻听“我只想要你和我一起去” | ✅ | `docs/V9_ASR_AUDIT.md` |
| V9 M1 | 麦克风设备/试音、VAD、自适应噪声底、静音门控 | ✅ | `features/training/use-recorder.ts` |
| V9 M2 | 幻听/重复拦截、分块合并去重、422 回退 | ✅ | `lib/voice/guard.ts` |
| V9 M3 | 真实录音状态 UI、no-speech、检查麦克风 | ✅ | `shots/v9-asr/` |
| V9 M4 | 11s 静音 + 20s 语音 + 503 回退验收、Docker v9 | ✅ | `tests/asr/`、`docs/V9_CHANGELOG.md` |

## 2. 关键数字

- 概念：360（7 类 52/52/52/52/52/50/50，60 deep + 300 brief）
- 精讲：60 篇深度；话题 30；面试场景 8；词书 120（CET4 60 / CET6 60）
- 用户：官方 Demo 1 个；`db:seed:demo` 额外 440 位演示学员
- 桌面：11 页 ×1440×900
- 手机：10 页 ×390/360/430，30/30 无横溢、console 0
- 构建：19/19，`ICE9IdxN9kQpRCLwC73vN`
- 测试：Vitest 49，Playwright 12 条回归 + 3 条 ASR
- Agent：7 个真实入口，DeepSeek `deepseek-chat`；Guardian 全程审查；失败 `mock-fallback`
- 语音：faster-whisper-small（本地 CPU）+ 2.5s 分块 + VAD 门控 + 幻听拦截；11s 静音 0 字，20s 正常语音可提交
- Docker：`lunheng:v9` + `lunheng-asr`，镜像 `sha256:c731b5f038b9…`，容器 `2DcInf5Xc8MpJewZqfIcQ`；双服务 healthy，`/login` 200
- 外部部署：未执行（无 gh/remote、VPS、域名、Coolify）

## 3. 手机最终高度（390）

| 页面 | 高度 | 主 CTA |
|---|---:|---|
| 今日 | 1545 | 580–628 |
| 话题 | 2400 | 726–774 |
| 词汇 | 2542 | 726–774 |
| 设置 | 1539 | 724–768 |
| 资料 | 2286 | 223–267 |
| 知识库 | 4955 | — |
| 模拟 | 2811 | 465–511 |
| 训练 | 2677 | 635–679 |
| 排行 | 1531（1 人 Demo） | — |
| 跟读 | 2032 | 728–776 |

## 4. 已知边界

- Docker 默认只播种 1 个官方 Demo；440 演示赛季需 `pnpm db:seed:demo`。
- 口语评分是「转写文本 + 时长 + 规则」的演示实现，不是声学发音评测。
- 真实 Whisper 需要服务端 Key；未配置时按既有逻辑降级为浏览器转写/文字输入。
- 演示数据中的用户、分数、排行榜均为合成数据。
- 概念精讲为编辑性转述，引用标注作者/作品，不伪造原文。

## 5. 主要文档

- [V6_AUDIT.md](V6_AUDIT.md) / [V6_CHANGELOG.md](V6_CHANGELOG.md) / [UI_V6.md](UI_V6.md)
- [V5_AUDIT.md](V5_AUDIT.md) / [V5_CHANGELOG.md](V5_CHANGELOG.md)
- [ARCHITECTURE.md](ARCHITECTURE.md) / [AI_DESIGN.md](AI_DESIGN.md) / [API.md](API.md)
- [TEST_PLAN.md](TEST_PLAN.md) / [DOCKER.md](DOCKER.md) / [DATA.md](DATA.md)
