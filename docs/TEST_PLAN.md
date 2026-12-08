# 论衡 · 测试计划与结果（V9）

> 原则：确定性优先；能在单测/无头浏览器锁住的行为，不靠手工截图。  
> 重点：先证明麦克风真的收到人声，再相信 ASR；静音必须返回空文本。

## 1. 范围

| 层级 | 工具 | 覆盖 |
|---|---|---|
| 单元 | Vitest | 评测指标、RAG 切块、SM-2、跟读评分、Zod、录音状态机、7 Agent、ASR 合并/guard |
| 回归 E2E | Playwright | 登录、六个一级页、报告、模拟、知识库、新用户空态、主题、手机、资料设置、加载更多 |
| ASR E2E | Playwright | 20s 正常语音；11s 静音；ASR 503 回退 |
| 视觉 | 截图 + 人工比对 | V9 静音 1440/390、V8 语音、V7 AI、V6 手机矩阵 |
| 构建 | `next build` | 类型、静态生成、路由、自托管字体 |
| 数据 | seed | 360/60/30/8/120、52×5+50×2 |
| 容器 | Docker 29.10.1 | app + asr build/up/healthy、模型挂载、登录 200、静音/正常语音 |

## 2. 命令

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/next/dist/bin/next lint
node node_modules/vitest/vitest.mjs run
BASE_URL=http://localhost:3002 npx playwright test -c playwright.prod.config.ts
BASE_URL=http://localhost:3002 npx playwright test -c playwright.asr.config.ts
node node_modules/next/dist/bin/next build
pnpm db:seed
pnpm db:seed:demo
```

> pnpm 包装层可能因 ignored builds 返回 exit 1；以实际输出为准。生产 E2E 使用独立 `.next`，不能与 dev 共用。

## 3. 单元测试（49 项，7 文件）

| 文件 | 数量 | 覆盖 |
|---|---:|---|
| `tests/unit/evaluation.test.ts` | 5 | 空/短文、口头禅、停顿估算、结构分、确定性 |
| `tests/unit/chunk.test.ts` | 3 | 单块、300–500 + 70 重叠、空段 |
| `tests/unit/srs.test.ts` | 5 | 升级、间隔、lapse、ease 上下限、365 天 |
| `tests/unit/shadowing.test.ts` | 4 | 准确度、缺词、时长惩罚、0–100 |
| `tests/unit/validation.test.ts` | 2 | 邮箱/密码、登录错误 |
| `tests/unit/voice.test.ts` | 9 | 录音状态机、权限/无设备/占用、no-speech、stop final、重录 URL、formatBytes |
| `tests/unit/agents.test.ts` | 10 | 7 Agent 配置/prompt、Zod、无 Key mock、Guardian 批准/拒绝、坏 JSON |
| `tests/unit/asr.test.ts` | 11 | merge 去重、strip 尾重复、WAV、限流、空文本、guard 幻听/重复 |

结果：**49 passed**。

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

结果：**12 passed**（Docker v8 基线；V9 变更后 ASR 单独验，回归在 3001 上通过）。

## 5. ASR E2E（3 条）

### 5.1 streaming（20s 正常）

- Chrome fake mic + `tests/fixtures/asr-zh-20s.wav`。
- 删除 `window.SpeechRecognition` / `webkitSpeechRecognition`。
- 训练 → 复述 → 麦克风 → 20s → 停止。
- 断言：计时、`no-speech` 的反面、转写 > 10 字、audio、提交报告。

结果：**1 passed / 26.8s**；73 字，无尾重复。

### 5.2 silence（11s 静音）

- fake mic 使用 `shots/asr-silence-11s.wav`。
- 录音 12s，停止。
- 断言：`已录 > 0`、`人声 0.0s`、`输入峰值 0%`、`已跳过静音`、textarea 0 字、无「我只想要你和我一起去」、无「转写完成」、提交 disabled；切文字输入可提交。

结果：**1 passed / 18.9s**。

### 5.3 fallback（ASR 503）

- 拦截 `/api/asr**` 返回 503。
- 录音 4s 停止。
- 断言：状态「转写待重试」、audio 保留、重试/改文字；文字提交成功。

结果：**1 passed / 14.9s**。

## 6. 视觉与截图

- `shots/v9-asr/silence-recording-1440.png`
- `shots/v9-asr/silence-blocked-1440.png`
- `shots/v9-asr/silence-text-fallback-1440.png`
- `shots/v9-asr/silence-blocked-390.png`
- `shots/v9-asr/silence-text-fallback-390.png`
- `shots/v8-acceptance/`：20s 正常语音、报告
- `shots/v7-acceptance/`：7 Agent 页面
- `shots/v6-acceptance/`：手机矩阵

## 7. 构建与容器

- `next build`：19/19，`ICE9IdxN9kQpRCLwC73vN`。
- Docker app：`lunheng:v9`，manifest `sha256:c731b5f038b9…`，容器 BUILD_ID `2DcInf5Xc8MpJewZqfIcQ`。
- Docker ASR：`lunheng-asr`，faster-whisper-small（约 484MB），模型挂载 `/models`。
- 两服务 healthy，`/login` 200。

## 8. 已知缺口

- faster-whisper-small 是 CPU 小模型，长句/口音准确率有限；转写文本可编辑。
- 静音幻听从模型层无法 100% 根除；本版用 VAD 门控 + guard 双重拦截，并如实显示“没有检测到人声”。
- 真实手机麦克风需要 HTTPS；本机用 Chrome fake mic 验收。
- 真实手机 Safari 未覆盖。
- 外部公网部署（GitHub/VPS/Coolify）未执行；不写“已上线”。
