# 论衡 · 测试计划与结果（当前版 V18）

> 同步日期：2026-12-26。旧 V9（49 单测 / 12 E2E）、V13（66 单测）、V16（72 单测 / 10 文件）数字已作废；当前以本文与根目录 README 为准。

## 1. 当前基线

| 层级 | 当前结果 | 说明 |
|---|---|---|
| 单元测试 | **75 passed / 11 files** | Vitest；确定性评测、RAG 切块、SM-2、跟读、录音状态机、ASR 合并/guard/后处理、标准答案、7 Agent、ASR 健康检查、口播稿编辑 |
| 回归 E2E | **16 passed / 5 specs** | Playwright（`playwright.prod.config.ts`）；今日/训练/模拟/报告/英语/知识库/排行/新用户/主题/移动端/设置 |
| ASR 真实录音 | **3 条 spec + 真实音频验收** | `tests/asr/`：fallback / silence / streaming；线上直传 `/api/asr` 20 秒中文音频 200，简体带标点，无提示词泄漏 |
| 构建 | `next build` 通过（20 routes） | 类型、静态生成、路由、字体 |
| 生产环境 | 香港 VPS 原生 `lunheng-app` + `lunheng-asr` active；主站 `/login` 200 | 2026-12-26 复核 |
| 文档版式 | 技术文档 PDF 22 页（≤30） | 已抽查封面、摘要、表格、图片、附录 |

## 2. 单元测试文件

- `tests/unit/evaluation.test.ts`：评测指标与确定性
- `tests/unit/chunk.test.ts`：RAG 切块与重叠
- `tests/unit/srs.test.ts`：SM-2 间隔与边界
- `tests/unit/shadowing.test.ts`：跟读评分
- `tests/unit/voice.test.ts`：录音状态机与设备错误
- `tests/unit/agents.test.ts`：7 Agent、Zod、mock、Guardian
- `tests/unit/asr.test.ts`：ASR 合并、去重、静音/幻听 guard
- `tests/unit/asr-health.test.ts`：ASR 健康与配置
- `tests/unit/recorder-issue.test.ts`：录音问题回归
- `tests/unit/standard-answer.test.ts`：标准答案生成与边界

## 3. 回归 E2E 文件

- `tests/e2e/smoke.spec.ts`：登录、六个一级页面、核心路径
- `tests/e2e/v2.spec.ts`：概念/报告/学习闭环
- `tests/e2e/v5.spec.ts`：主题、移动端、资料设置
- `tests/e2e/v6.spec.ts`：保存反馈、错误态与布局回归
- `tests/e2e/v12.spec.ts`：ASR/面试/排行等后续回归

ASR 真实录音验收：

- `tests/asr/fallback.spec.ts`：ASR 不可用保留录音并允许文字提交
- `tests/asr/silence.spec.ts`：静音不返回幻听、不自动提交
- `tests/asr/streaming.spec.ts`：无 SpeechRecognition 时录音 20 秒并提交复盘

## 4. 命令

```bash
pnpm exec tsc --noEmit
pnpm lint
pnpm test
BASE_URL=http://localhost:3000 pnpm exec playwright test -c playwright.prod.config.ts
BASE_URL=http://localhost:3000 pnpm exec playwright test tests/asr -c playwright.prod.config.ts
pnpm build
```

- 生产 E2E 使用独立构建与独立端口，不与 dev server 共用。
- ASR 真实转写另用本地音频/真实麦克风与 `/api/asr/health` 验证；线上 VPS 使用原生 faster-whisper，单元测试与 ASR spec 不替代真实设备验收。
- 若 pnpm 包装层因 ignored builds 返回非零，以实际测试输出与退出码为准；不要只看包装提示。

## 5. 本轮已覆盖的关键行为

- 新用户注册后：概念/会话/进度/排行/英语/知识库均为 0；演示账号数据不泄漏到真实榜。
- 今日概念：计时从 `startedAt` 恢复；切页/刷新不重置；只读不打卡；完成 15 分钟 + ≥3 分钟复述才计有效。
- ASR：静音不返回幻听、不自动提交；转写为简体中文并带标点；失败时给出设备/文字输入回退。
- 模拟面试：8 场景、候选人档案（优势/短板）、4 轮追问后自动收尾、报告可查看。
- 英语：CET4/CET6、组大小 5–50 自定义、SM-2 一次评分事务、空数据从 0 开始。
- 移动端：390px 无横向滚动；首屏主操作可达；底部保存条/导航不遮挡输入。
- 主题：默认纯白；10 套主题单列全宽、滚轮切换；自定义底图与本地存储隔离。
- 资料/设置：保存按钮 pending 结束、toast 自动消失、非法设置不白屏。

## 6. 已知缺口

- 真实手机 Safari 与部分运营商网络仍需手工复测。
- 本地 faster-whisper 是 CPU 小模型，长句/口音准确率有限；结果可编辑。
- 静音幻听由 VAD 门控 + guard 双重拦截，不能承诺 100%。
- 没有 MCP/Function Calling、视觉多模态；RAG 为轻量哈希向量 + 关键词混合，不夸大为训练型语义检索。
- 在线演示运行在单台香港 VPS（Node + faster-whisper + Caddy），不再依赖本机 Docker/隧道；保留本机 Docker/隧道作为应急回滚，详见 `VPS_NATIVE_DEPLOY.md`。
