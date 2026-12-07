# V6 审计与验收：资料保存、设置白屏、手机首屏

> 日期：2026-12-07（Asia/Shanghai）  
> 基线：V5 完成，HEAD `7886a73`，工作树仅新增 V6 提示词  
> 约束：不重写项目，不改语音 / Agent / RAG 逻辑

## 1. 复现环境

| 项 | 值 |
|---|---|
| 运行方式 | Docker Engine 29.10.1 + Docker Desktop（Linux 容器） |
| 基线镜像 | `lunheng:v5`，容器 healthy，映射 3000 |
| Node | `C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6\node.exe` |
| 浏览器 | Playwright Chromium；手机视口 390×844、360×800、430×932 |
| 数据 | 360 概念、1 个官方 Demo（Docker 默认） |

## 2. 三个问题的复现与根因

### 2.1 个人资料保存按钮一直转

**复现**：进入 `/profile`，修改简介后保存。成功路径按钮在 900 ms 时已恢复；但代码没有失败复位路径，浏览器原生校验失败或软导航保留状态时会一直显示「保存中…」。

**根因**：

- `app/(app)/profile/page.tsx` 保存按钮在 `<form>` 之外，表单只包住右栏；
- `features/profile/save-button.tsx` 手工监听 `submit` 并 `setPending(true)`，没有 `finally` / 组件卸载复位；
- 浏览器校验失败不会触发 `submit`，按钮状态与表单错误脱节。

**修复**：

- 表单上移，包住页头、保存按钮、资料、徽章与右栏字段；
- 保存按钮改为 `useFormStatus` 驱动的 `SubmitButton`，以表单真实 pending 为准；
- 头像上传用 `form="profile-form"` 关联隐藏字段，保持合法 HTML。

### 2.2 「资料已保存」不消失

**复现**：`/profile?saved=profile` 停留超过 4 s，toast 消失后页面绿色提示仍在；刷新仍显示。

**根因**：

- profile 服务端直接读取 `searchParams.saved` 并渲染绿色条；
- `ProfileToast` 只负责弹 toast，没有清理 URL query；
- 同一状态同时由服务端条与客户端 toast 表达，刷新即复现。

**修复**：

- 删除服务端绿色/红色提示条；
- `ProfileToast` 在 2.4 s 后 `router.replace("/profile", { scroll: false })`；
- 刷新后 query 已清空，不再出现提示。

### 2.3 学习设置保存白屏

**复现**：将 Demo 的 `settingsJson` 改成 `"{bad"` 后点击保存，返回 500，浏览器落到全局错误页；服务端日志：

```text
SyntaxError: Expected property name or '}' in JSON at position 1
digest 793115905
```

**根因**：

- `features/profile/actions.ts` 直接 `JSON.parse(user.settingsJson)`，脏数据没有兜底；
- Prisma 更新没有 catch；
- `/settings` 没有自己的 `error.tsx`，只能落到全局 error；
- 两个提交按钮没有 pending 状态。

**修复**：

- 使用 `safeParseJson` 解析设置；
- 只捕获数据库/解析异常，校验失败单独返回 `?error=validation`；
- 新增 `app/(app)/settings/error.tsx` 与 `app/(app)/profile/error.tsx`，提供重试与回今日；
- 两个保存按钮改为 `SubmitButton`，显示「保存中…」。

**关键补充**：生产环境重定向到同路径 query 会复用 RSC，导致内容空白。服务端 action 改为：

```ts
redirect("/settings?error=validation", RedirectType.replace);
```

生产与开发均恢复正常，E2E 覆盖。

## 3. 手机基线（修复前）

| 页面 | 390 bodyHeight | H1 | 主 CTA |
|---|---:|---:|---|
| 今日 | 2208 | 30 | top 975 / bottom 1023（首屏外） |
| 话题 | 2551 | 34 | top 1070 / bottom 1114 |
| 词汇 | 3202 | 40 | — |
| 学习设置 | 2830（当时仍是 profile） | 42 | top 715 / bottom 759 |
| 知识库 | 74575（128 卡全渲染） | — | — |

360 宽所有页面 `scrollWidth=365 > 360`，5 px 横向溢出；6 个 tab 文案靠右换行。

## 4. 修复后的手机结果

最终使用 Docker `lunheng:v6` 实测 10 页 × 3 视口，30/30 无横向溢出、console/pageerror/404 为 0。

| 页面 | 390 高度 | 390 H1 | 390 主 CTA | 备注 |
|---|---:|---:|---|---|
| 今日 | 1545 | 26 | 580–628 | CTA 首个卡片内，不再 975 |
| 话题 | 2400 | 28 | 726–774 | 固定底栏，不被 tabbar 遮 |
| 词汇 | 2542 | 28 | 726–774 | 词表收进抽屉，三按钮固定 |
| 学习设置 | 1539 | 28 | 724–768 | 保存条固定于 tabbar 上 |
| 个人资料 | 2286 | 28 | 223–267 | 保存按钮首屏可见 |
| 知识库 | 4955 | 30 | — | 首屏 12 条 + 加载更多 |
| 模拟 | 2811 | 32 | 465–511 | 8 场横向紧凑列表 |
| 训练 | 2677 | 28 | 635–679 | 首屏 4 张深读 |
| 排行 | 1531 | 32 | — | 1 人 Demo 也不撑高 |
| 跟读 | 2032 | 28 | 728–776 | 手机录音操作条 |

- Header 60 px，tabbar 62 px，6 个 tab 等分不换行；tabbar 顶 783（390）。
- 360 宽：practice 1633、topic 2516，全部 `scrollWidth=360`。
- 430 宽：全部无溢出。

## 5. 验证

```text
pnpm typecheck        ✔
pnpm lint             ✔
pnpm test             28 passed（5 文件）
pnpm test:e2e         12 passed（34.0s，Docker 3000）
pnpm build            19/19，BUILD_ID 6rFFfOwLIRKG7PPIKqwC4
docker compose build  44.9s
docker compose up -d  healthy
GET /login            200
```

- Docker 镜像：`lunheng:v6`，ID `sha256:cf36941833679325bedb5338ad9720b8d0d03de49276813857eb5bf3f4df0110`。
- 容器内 BUILD_ID：`VAbi44Pc07Ga6eJ7CNLxEUp`。
- E2E 覆盖：演示账号全模块、未登录拦截、新用户空态、主题持久化、360 无横溢、资料/设置拆分、知识库分页、资料保存清 query、设置非法值不白屏、390 主操作首屏。

## 6. 截图

- 桌面 11 页：`shots/v6-acceptance/{practice,profile,settings,knowledge,leaderboard,simulation,training,topic,vocabulary,shadowing,report}-1440.png`
- 手机 30 张：`shots/v6-acceptance/mobile-*-{390,360,430}.png`
- 审计原始数据：`shots/v6-acceptance/audit-v6.json`
- E2E 日志：`shots/v6-acceptance/e2e-docker.log`

## 7. 边界

- 语音 / Agent / RAG 代码未改；本轮仅 UI、表单状态、设置错误处理、手机布局。
- Docker 默认只播种 1 个官方 Demo；440 演示赛季仍通过 `pnpm db:seed:demo` 开启。
- 真实 Whisper 仍需服务端 Key；未配置时按既有逻辑降级为浏览器转写/文字输入。
