# 论衡 · 测试计划与结果（V6）

> 原则：确定性优先。凡是能被单测锁住的（评测、切块、SM-2、跟读、录音状态机），不依赖浏览器；页面级用 Playwright 冒烟 + 截图人工比对。

## 1. 范围

| 层级 | 工具 | 覆盖 |
|---|---|---|
| 单元 | Vitest | 评测指标/评分/改写、RAG 切块、SM-2、跟读评分、Zod 校验、录音状态机 |
| 端到端 | Playwright（本机 Chrome） | 登录、六个一级页面、报告、模拟、知识库、新用户空态、主题、390/360 滚动、资料设置、12 条加载更多 |
| 视觉 | 截图 + 人工比对 | V6 11 页 ×1440、10 页 ×390/360/430、主题面板、固定操作条、Docker 页面 |
| 构建 | `next build` | 类型、静态生成、路由、字体自托管 |
| 数据 | `prisma db push` + seed | 360/60/30/8/120、7 类 52×5+50×2、slug/title/source 校验 |
| 容器 | Docker 29.10.1 | build、up、healthy、播种、登录 200、restart 持久化 |

## 2. 命令

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
pnpm db:seed
pnpm db:seed:demo
```

当前环境注：pnpm 包装命令可能以 exit 1 结束（`ERR_PNPM_IGNORED_BUILDS` 提示），但内部命令实际通过；以输出为准。

## 3. 单元测试（38 项，6 文件）

`tests/unit/evaluation.test.ts`（5）

1. 空/短文本仍返回合法结构与 0–100 分数。
2. 口头禅「就是」被计数并进入问题清单。
3. 长停顿进入 high issue；无 pauses 时按标点估算并标 `pauseEstimated`。
4. 结构标记/结论先行提高结构分。
5. 同一输入两次评分完全一致（确定性）。

`tests/unit/chunk.test.ts`（3）

1. 短文本单块。
2. 长文本切块 ≤500 字且块间有 70 字重叠。
3. 空行/超长段不产生空块。

`tests/unit/srs.test.ts`（5）

1. quality 5 连续三次 → mastered 判定输入。
2. quality 3 间隔递增。
3. quality 0 重置 reps、lapses++、ease 下降但不低于 1.3。
4. ease 上限 3.0。
5. 间隔不超过 365 天。

`tests/unit/shadowing.test.ts` + `validation.test.ts`（6）

1. 完整句子 → 高准确度。
2. 缺词/多词 → 准确度下降。
3. 时长过短 → 流利度惩罚。
4. 评分落在 0–100。
5. 注册邮箱/密码 Zod 规则。
6. 登录错误密码拒绝。

`tests/unit/voice.test.ts`（9）

1. idle → requesting → recording → stopping → recorded。
2. 权限拒绝 → error/permission + 可重试。
3. 无设备 / 设备占用分类。
4. 浏览器无实时转写 → unsupported，不阻塞录音。
5. no-speech 不是 fatal。
6. not-allowed / network 是 fatal，但录音继续。
7. 停止会先 finalize 再 final。
8. 重录保留新 blob、释放旧 URL。
9. formatBytes 0 / 63KB / 2.5MB。

`tests/unit/agents.test.ts`（10）

1. 7 Agent 配置完整、model/provider 正确。
2. 7 个 system prompt 非空且含关键边界。
3. Curator/Coach/Interviewer/Judge/Tutor/Librarian/Guardian 输出 Zod 通过/拒绝。
4. 无 Key → `mock`，不请求网络。
5. 模型成功 → `openai`。
6. Guardian 批准 → 保留结果。
7. Guardian 拒绝 → `mock-fallback`。
8. 非 JSON / Zod 失败 → `mock-fallback`。
9. `providerLabel` / `providerNotice` 文案。
10. Key 不出现在返回值/日志。

结果：**38 passed**。

## 4. E2E（12 条）

`tests/e2e/smoke.spec.ts`

1. **演示账号全模块**
   - `/login` → 「直接体验演示账号」→ `/practice`
   - 点击「开始这 15 分钟」→ `/training/[conceptId]`
   - 直接访问 `/sessions/s_demo_report`，断言 82/B+ 与「下次只改一件事」
   - `/simulation` → 断言场景卡 → 进入房间
   - `/knowledge` → 断言 **360 个概念** → `/leaderboard` → 断言第 128 名 → `/profile` → 断言演示账号01
2. **未登录拦截**
   - 访问 `/practice` → 重定向 `/login?next=/practice`

`tests/e2e/v2.spec.ts`

3. **新用户真实空态**：注册 → onboarding → 练习「今天还没开始」、英语 CET4 0 已学、排行「未上榜」、知识库 0 项。
4. **主题持久化**：选择竹影 → html `data-theme=bamboo`/`data-tone=dark` → 刷新后保持。
5. **390 无横向滚动**：practice / vocabulary / knowledge / leaderboard 的 `scrollWidth <= clientWidth`。
6. **资料/设置拆分**：profile 不含每日目标，settings 保存后 practice 读取 18 分钟。
7. **知识库 12 条**：首屏 12，加载更多后 24。
8. **360 宽空态**：无横向滚动，CoachNote 可见。

`tests/e2e/v6.spec.ts`

9. **资料保存提示自动消失**：保存后 URL 在 4s 内回到 `/profile`，刷新不再出现提示。
10. **资料表单与保存按钮同属一个 form**：保证 `useFormStatus` 可感知提交。
11. **设置非法值不白屏**：移除 max 后填 999，跳 `?error=validation`，页面仍可编辑、无 pageerror。
12. **390 主操作首屏**：今日 CTA、话题/词汇/设置固定条位于 tabbar 上方且可见。

结果：**12 passed (34.0s)**，无 console error。日志 `shots/v6-acceptance/e2e-docker.log`。

## 5. 画面与响应式

| 宽度 | 检查 | 结果 |
|---|---|---|
| 1600×1000 | 10 张参考图逐页 | 通过；01/05 按文字修正（15 分钟、话题归训练） |
| 1440×900 | 登录/练习/训练/精讲/话题/模拟/词汇/跟读/知识库/排行/资料/报告 | 通过 |
| 1024×900 | 导航改底部 tab，内容单列 | 通过（修复中文导航竖排） |
| 768×1000 | 卡片完整、底部 tab | 通过 |
| V6 390/360/430 | 10 页 ×3；`scrollWidth = clientWidth`、console 0、固定操作条不被 tabbar 遮挡 | 通过（30/30） |
| V6 1440 | 11 页；`scrollWidth <= innerWidth`、console 0 | 通过 |
| 主题面板 | 桌面 464×640 十行一屏；移动 390×676 sheet | 通过 |
| 语音 | fake mic 录音 4s、63KB、回放 blob、文字提交报告 | 通过（V4，V6 未改） |
| Docker | `lunheng:v6` healthy、登录 200、360 概念 | 通过 |

截图：
- `shots/v6-acceptance/`：V6 30 张移动端 + 11 张桌面端、`audit-v6.json`、E2E 日志。
- `shots/v5-acceptance/`：V5 30 张移动端 + 11 张桌面端。
- `shots/v4-acceptance/`：V4 11 页 1440/390、主题面板、语音、Docker。
- `shots/v2/final/`：V2 12 页 1440/390、10 主题。
- `shots/v2/before/`：V2 改版前审计。

## 6. 人工验收清单

- [x] 零 Key 全流程：注册→onboarding→练习→精讲→复述（文字）→报告→存入知识库。
- [x] 话题：30 秒准备→3 分钟→结束→报告；不计连续打卡。
- [x] 模拟：开场→回答→SSE 追问→结束→面试报告（雷达/逐轮）。
- [x] 英语：CET4/CET6、组号/组大小、SM-2 回执；跟读默认第 1 句、未录音显示「待录音」。
- [x] 知识库：360 概念、导入笔记→切块→提问→引用回跳；自建概念→详情。
- [x] 排行：全部/好友/同水平；demo 演示赛季 banner；新用户未上榜。
- [x] 资料：改昵称/目标级别/每日分钟/提醒/每组词数；导出 JSON；徽章。
- [x] 报告导出 Markdown；404 兜底；`/settings` 307。
- [x] 未登录访问受保护页跳登录。
- [x] 生产 build + start；19/19 页面；字体不访问 Google。
- [x] 语音：权限拒绝/不支持提示、录音计时/大小/回放、停止后转文字、ASR 401/未配置降级。
- [x] Docker：build、up、healthy、播种、登录 200、restart 数据保留。

## 7. 已知缺口

- 真实麦克风链路用 Chrome fake device 自动化；未在多种真机浏览器逐一验证 Web Speech 可用性。无 Web Speech 时按设计降级为「录音 + 手动文字」。
- 真实 Whisper 调用未在 CI 覆盖（无 Key）；`/api/asr` 的 401、未配置、mock provider 路径已覆盖。
- 真实模型调用未在 CI 覆盖（无 Key）；`provider.ts` 的 Zod 校验与回退逻辑靠代码审查。
- 移动端做截图验收，未做真机手势/安全区全矩阵测试。
- RAG mock embedding 的语义泛化有限，长笔记召回依赖关键词。
- Docker 镜像 1.83GB，未做多阶段瘦身。

## 8. 复验顺序

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm test:e2e
docker compose build && docker compose up -d
pnpm db:seed
pnpm db:seed:demo
```

若 `db:seed` 后截图，注意 demo 回到种子状态（11 次报告、12 天连续、128 名）。
