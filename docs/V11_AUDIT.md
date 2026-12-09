# V11 审计：国内可访问与手机端

日期：2026-12-10
范围：只读审计 + 复现，不改选题、七 Agent、演示数据、评分算法。

## 1. 线上与部署现状

| 项 | 现状 |
|---|---|
| 当前线上 | `https://lunheng.lunheng.workers.dev`（Cloudflare Workers + D1） |
| 国内访问 | 用户实测部分运营商需要代理；`workers.dev` 不能作为参赛主地址 |
| `pages.dev` | 省赛站 `https://heartlandzjh.pages.dev/` 可直连；本项目已部署反代 `https://lunheng-gateway.pages.dev`（登录/Action/Cookie/SSE 通过，国内 4G 未全量实测） |
| 香港 VPS | 无服务器、无域名、无 SSH 凭据 |
| 结论 | 先尝试 Pages 反代；无 VPS/域名时 M4 进入 `BLOCKED_DEPLOY`，不伪造上线地址 |

## 2. `/simulation/[id]` 手机端复现

视口 390×844，Demo 账号进入压力面第 1 题：

| 指标 | 修复前 |
|---|---|
| 页面总高 | 2547px |
| 聊天起点 | 约 1050px（面试官 aside 全量先渲染） |
| textarea | 100×48px |
| 提交按钮 | top 1012px，首屏不可见 |
| 横向溢出 | 0 |
| console error | 0 |

根因：
1. 三栏 `xl:grid-cols-[280px_minmax(0,1fr)_304px]` 在手机按 DOM 顺序堆叠，`aside` 在聊天之前。
2. 聊天卡只设 `min-h-[620px]`，没有手机固定高度；消息区没有 `min-h-0`。
3. 输入区是单行 `flex items-end`，麦克风、textarea、提交并排，390 宽把 textarea 挤成 100px。
4. LIVE SCORE 三卡跟在聊天后，把页面拉到 2547px。

修复目标：390 下 textarea ≥220px、提交完整可见且不被 tabbar 遮挡；360/430 无横向滚动。

## 3. `/training` 复现

| 指标 | 修复前 |
|---|---|
| 390 页面总高 | 2475px |
| 首屏内容 | 今日练习 + 4 张深读卡，可进入 |
| 查询 | `prisma.concept.findMany()` 一次拉 360 条，包含 `contentJson`；另 `conceptProgress.findMany()` include concept |
| loading | 无 `app/(app)/training/loading.tsx` |
| error boundary | 无页面级 `error.tsx`；DB 异常会冒泡到全局 |
| console error | 本次冷启动 0；接口失败时风险为整页白屏 |

根因：查询过重、无局部兜底；服务端日志中 `3620129045` 类错误无法在训练页定位。

## 4. 壳层

- `app/layout.tsx` viewport 缺少 `viewportFit: "cover"`。
- `MobileTabBar` 已是固定 60px + `env(safe-area-inset-bottom)`，但 `aria-label` 原为“移动端导航”。
- `(app)` main 已 `pb-[calc(92px+env(safe-area-inset-bottom))]`，≥76px 要求满足。
- 模拟/词汇/话题/设置是固定底栏页面，需各自留出底部空间。

## 5. M1/M2 复测结果

| 项目 | 修复后 |
|---|---|
| simulation 390 页面高 | 960px |
| simulation 390 textarea | 300×56px；提交 top 701，完整可见 |
| simulation 360/430 | textarea 270/340px；无横向滚动 |
| simulation console | 0 |
| training 查询 | `select` + `take 60`，不取 contentJson；progress 只查已练概念 |
| training loading/error | 已新增；10 次刷新 0.07–0.40s，全部 200，0 报错 |
| 壳层 | `viewportFit: "cover"`；tabbar 高 60px + safe-area |

## 6. Pages 反代

- `https://lunheng-gateway.pages.dev` 已部署 `_worker.js`，代理 `lunheng.lunheng.workers.dev`。
- `/login` 200；demo 登录、`/practice`、`/settings` Server Action、`/settings?saved=1` 通过；cookie 落在 pages.dev。
- SSE 返回 `text/event-stream`，8 events；但 done.provider 为 `mock-fallback`，不能宣传“Pages 上真实 AI 已通过”。
- 国内 4G 未全量实测，因此不作为正式参赛地址。

## 7. 计划

1. M1：已完成，见 §5 与 `shots/v11/`。
2. M2：已完成，见 §5。
3. M3：部署包已写；Pages 反代已上线验证。
4. M4：无香港 VPS/域名 → `BLOCKED_DEPLOY`，不伪造地址。
5. M5：typecheck/lint/test/build、截图、changelog、Git。
