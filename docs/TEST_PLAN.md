# 论衡 · 测试计划与结果

> 原则：确定性优先。凡是能被单测锁住的（评测、切块、SM-2、跟读），不依赖浏览器；页面级用 Playwright 冒烟 + 截图人工比对。

## 1. 范围

| 层级 | 工具 | 覆盖 |
|---|---|---|
| 单元 | Vitest | 评测指标/评分/改写、RAG 切块、SM-2、跟读评分、Zod 校验 |
| 端到端 | Playwright（本机 Chrome） | 登录、六个一级页面、报告、模拟、知识库、未登录拦截 |
| 视觉 | 截图 + 人工比对 | 1440/1600、1024、768、390；10 张参考图逐页 |
| 构建 | `next build` | 类型、静态生成、路由、字体自托管 |
| 数据 | `prisma db push` + seed | 128/24/30/8/100/440 计数与分类 |

## 2. 命令

```bash
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
```

当前环境注：pnpm 包装命令可能以 exit 1 结束（`ERR_PNPM_IGNORED_BUILDS` 提示），但内部命令实际通过；以输出为准。

## 3. 单元测试（19 项）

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

结果：**19 passed**。

## 4. E2E（5 条）

`tests/e2e/smoke.spec.ts`

1. **演示账号全模块**
   - `/login` → 「直接体验演示账号」→ `/practice`
   - 点击「开始这 15 分钟」→ `/training/[conceptId]`
   - 直接访问 `/sessions/s_demo_report`，断言 82/B+ 与「下次只改一件事」
   - `/simulation` → 断言场景卡 → 进入房间
   - `/knowledge` → 断言 128 个概念 → `/leaderboard` → 断言第 128 名 → `/profile` → 断言演示账号01
2. **未登录拦截**
   - 访问 `/practice` → 重定向 `/login?next=/practice`

`tests/e2e/v2.spec.ts`

3. **新用户真实空态**：注册 → onboarding → 练习「今天还没开始」、英语 CET4 0 已学、排行「未上榜」、知识库 0 项。
4. **主题持久化**：选择竹影 → html `data-theme=bamboo`/`data-tone=dark` → 刷新后保持。
5. **390 无横向滚动**：practice / vocabulary / knowledge / leaderboard 的 `scrollWidth <= clientWidth`。

结果：**5 passed (11.5s)**，无 console error。

## 5. 画面与响应式

| 宽度 | 检查 | 结果 |
|---|---|---|
| 1600×1000 | 10 张参考图逐页 | 通过；01/05 按文字修正（15 分钟、话题归训练） |
| 1440×900 | 登录/练习/报告/模拟/知识库/排行/资料/onboarding | 通过 |
| 1024×900 | 导航改底部 tab，内容单列 | 通过（修复中文导航竖排） |
| 768×1000 | 卡片完整、底部 tab | 通过 |
| 390×844 | 单列、标题/CTA 可读、知识库概念优先 | 通过 |
| 1440×900（V2） | 10 套主题 + 练习/英语/阅读/话题/模拟/知识库/排行/资料/报告 | 通过，无横向滚动 |
| 390×844（V2） | 新用户空态、主题底部 sheet、概念优先、底栏不遮挡 | 通过 |

截图在 `shots/v2/`：`final/` 为 12 页 1440/390，`theme-*` 为 10 主题，`before/` 为改版前审计，`after/` 为新用户空态。

## 6. 人工验收清单

- [x] 零 Key 全流程：注册→onboarding→练习→精讲→复述（文字）→报告→存入知识库。
- [x] 话题：30 秒准备→3 分钟→结束→报告；不计连续打卡。
- [x] 模拟：开场→回答→SSE 追问→结束→面试报告（雷达/逐轮）。
- [x] 英语：词汇三档→SM-2 回执；跟读文字输入→评分→下一句。
- [x] 知识库：导入笔记→切块→提问→引用回跳；自建概念→详情。
- [x] 排行：全部/好友/同水平；我的附近；周对比。
- [x] 资料：改昵称/目标；导出 JSON；徽章。
- [x] 报告导出 Markdown；404 兜底。
- [x] 未登录访问受保护页跳登录。
- [x] 生产 build + start；18/18 页面；字体不访问 Google。

## 7. 已知缺口

- 真实麦克风链路未在无头浏览器自动化；用手动文字输入覆盖业务闭环。录音代码路径需在有麦克风的 Chrome 手工验证。
- 真实模型调用未在 CI 覆盖（无 Key）；`provider.ts` 的 Zod 校验与回退逻辑靠代码审查。
- Docker 构建未在本机执行（Windows 无 Docker Desktop）；Dockerfile 按普通 `next build` 编写，待有 Docker 环境复验。
- 移动端只做截图验收，未做真机手势/安全区测试。
- RAG mock embedding 的语义泛化有限，长笔记召回依赖关键词。

## 8. 复验顺序

```bash
pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e
pnpm db:seed
```

若 `db:seed` 后截图，注意 demo 的今日场次/报告会回到种子状态（1 次报告、12 天连续、128 名）。
