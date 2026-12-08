# 论衡 · 测试计划与结果（V8）

> 原则：确定性优先；能在单测/无头浏览器锁住的行为，不靠手工截图。

## 1. 范围

| 层级 | 工具 | 覆盖 |
|---|---|---|
| 单元 | Vitest | 评测指标、RAG 切块、SM-2、跟读评分、Zod 校验、录音状态机、7 Agent、ASR 合并 |
| 回归 E2E | Playwright | 登录、六个一级页面、报告、模拟、知识库、新用户空态、主题、390/360、资料设置、加载更多 |
| ASR E2E | Playwright | 删除 SpeechRecognition 后 20s 录音转写；ASR 503 回退文字 |
| 视觉 | 截图 + 人工比对 | V8 语音三态 1440/390、V7 AI 页面、V6 手机矩阵 |
| 构建 | `next build` | 类型、静态生成、路由、自托管字体 |
| 数据 | `prisma db push` + seed | 360/60/30/8/120、52×5+50×2、slug/title/source 校验 |
| 容器 | Docker 29.10.1 | app + asr build/up/healthy、模型挂载、登录 200、20s 转写 |

## 2. 命令

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm exec playwright test -c playwright.asr.config.ts
pnpm build
pnpm db:seed
pnpm db:seed:demo
```

> pnpm 包装层可能因 `ERR_PNPM_IGNORED_BUILDS` 返回 exit 1，以实际输出为准；也可用 node 直接跑 tsc/vitest/next。

## 3. 单元测试（44 项，7 文件）

| 文件 | 数量 | 覆盖 |
|---|---:|---|
| `tests/unit/evaluation.test.ts` | 5 | 空/短文、口头禅、停顿估算、结构分、确定性 |
| `tests/unit/chunk.test.ts` | 3 | 单块、300–500 + 70 重叠、空段 |
| `tests/unit/srs.test.ts` | 5 | 升级、间隔、lapse、ease 上下限、365 天 |
| `tests/unit/shadowing.test.ts` | 4 | 准确度、缺词、时长惩罚、0–100 |
| `tests/unit/validation.test.ts` | 2 | 邮箱/密码、登录错误 |
| `tests/unit/voice.test.ts` | 9 | 录音状态机、权限/无设备/占用、无实时转写、no-speech、stop final、重录 URL、formatBytes |
| `tests/unit/agents.test.ts` | 10 | 7 Agent 配置/prompt、Zod、无 Key mock、Guardian 批准/拒绝、坏 JSON、provider 文案 |
| `tests/unit/asr.test.ts` | 6 | merge 去重、strip 尾重复、WAV 编码、限流、空文本 |

结果：**44 passed**。

## 4. 回归 E2E（12 条）

1. 演示账号：登录 → 练习 → 报告 → 模拟 → 知识库 → 排行 → 资料。
2. 未登录访问受保护页 → 登录。
3. 新用户注册 → onboarding → 练习空态。
4. 主题切换写入 html，刷新保持。
5. 390 无横向滚动。
6. 资料保存后 `?saved` 清理、刷新无残留。
7. 学习设置保存 18 分钟，练习页同步。
8. 学习设置非法值不白屏。
9. 资料/设置 tabs 与菜单 href。
10. 话题页首屏 CTA 可见。
11. 词汇/设置/跟读固定操作条不挡 tabbar。
12. 知识库首屏 12 条，加载更多 24 条。

结果：**12 passed**（Docker v8，41.8s）。

## 5. ASR E2E（2 条）

### 5.1 streaming

- 启动 Chrome：fake mic + `--use-file-for-fake-audio-capture=tests/fixtures/asr-zh-20s.wav`。
- `addInitScript` 删除 `window.SpeechRecognition` / `webkitSpeechRecognition`。
- 登录 demo → 训练概念 → 开始复述 → 麦克风 → 录音 20s。
- 断言：录音计时、第 N 段、停止后「转写完成」、字数 > 10、audio 存在、提交进入 `/sessions/**`。

结果：**1 passed / 30.8s**；转写 74 字。

### 5.2 fallback

- 拦截 `/api/asr**` 返回 503。
- 录音 4s 停止。
- 断言：状态「转写待重试」、audio 保留、重试按钮出现；切文字输入并提交成功。

结果：**1 passed / 10.5s**。

## 6. 视觉与截图

- `shots/v8-acceptance/recording-20s-1440.png`
- `shots/v8-acceptance/transcribed-20s-1440.png`
- `shots/v8-acceptance/report-20s-1440.png`
- `shots/v8-acceptance/transcribed-20s-390.png`
- `shots/v8-acceptance/report-20s-390.png`
- `shots/v7-acceptance/`：7 Agent 页面
- `shots/v6-acceptance/`：V6 手机矩阵

## 7. 构建与容器

- `next build`：19/19，`D-M3SSAvL7FsrGQcXY-8L`。
- Docker app：`lunheng:v8`，manifest `sha256:4b69fbddfc22…`，容器 BUILD_ID `NFRk2nLm_AEsH4t3Uyt7d`。
- Docker ASR：`lunheng-asr`，faster-whisper-small（约 484MB），模型挂载 `/models`。
- 两服务 healthy，`/login` 200。

## 8. 已知缺口

- faster-whisper-small 是 CPU 小模型，长句/口音准确率有限；转写文本可编辑。
- 真实手机麦克风需要 HTTPS；本机用 Chrome/Edge fake mic 验收。
- 真实手机 Safari 未覆盖。
- 外部公网部署（GitHub/VPS/Coolify）未执行；不写“已上线”。
