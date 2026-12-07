# V5 变更记录

日期：2026-12-07  
范围：今日页收敛、资料 / 设置拆分、手机端适配。语音、Agent、RAG 与训练评测逻辑未动。

## 1. 今日页

- 删除主卡头部 7 点周进度（与右栏「本周主题」重复）。
- 主卡内部由两列改为单列，删除手机不可见的 300px「TODAY'S NOTE」。
- 新增 CoachNote：3px accent 竖线、状态文案（未开始 / 进行中 / 已完成）、`<details>` 三条练习原则，手机可见。
- 手机隐藏 THEME / EXPRESSION，保留 STREAK；CTA 改为全宽竖排。
- 长书名来源在手机隐藏、桌面省略号截断。
- 390：1689px（改造前 2208px）；360：1749px；430：1620px。

文件：`app/(app)/practice/page.tsx`。

## 2. 资料 / 设置拆分

- `/profile` 只保留头像、昵称、性别年级、城市、学校专业、简介、统计、徽章。
- `/settings` 成为真实页面：每日分钟 5–120、CET4/CET6、每组词数 5–50、难度、提醒时间、四个开关、导出 / 退出。
- 新增 `AccountTabs`，两页共用；`aria-current="page"`；移动全宽 segmented。
- settings 保存：成功 `/settings?saved=1`，失败 `/settings?error=settings`；redirect 与 revalidate 已改。
- 账户菜单「学习设置」直达 `/settings`；`/profile#settings` 不再使用。
- 390：profile 2344px、settings 1511px（改造前同页 2830px）。

文件：`app/(app)/profile/page.tsx`、`app/(app)/settings/page.tsx`、`features/profile/account-tabs.tsx`、`features/profile/actions.ts`、`components/shell/app-header.tsx`。

## 3. 手机壳层

- Header 60px；移动只显示 compact logo，完整字标从 `sm` 起。
- TabBar 62px，6 个 tab 不换行；390 宽 59/54/66px；360 宽仍为 6 项。
- 360 宽横向溢出从 5px 降为 0；正文底部留白与 safe-area 保留。

文件：`components/shell/app-header.tsx`、`components/shell/logo.tsx`、`app/globals.css`。

## 4. 页面手机重排

| 页面 | 改动 | 390 高度 |
|---|---|---:|
| 知识库 | 首屏 12 条 + 「加载更多」；移动分类横滚；右侧图谱折叠在列表后 | 5021 |
| 模拟 | 8 张卡改为紧凑单列；手机隐藏 DEMO 卡；右栏下移 | 2903 |
| 训练 | 手机只显示前 4 张深读；速览区隐藏；Hero 压缩 | 2755 |
| 词汇 | 词表收进 `<details>` 抽屉；单词卡全宽；记忆 / 易错 / 词形下移 | 2522 |
| 排行 / 跟读 / 专题 | 单列、底部留白、无横向溢出 | 2319 / 2012 / 2535 |

新增 API 参数：`/knowledge?limit=12|24|...`（5–360，默认 12）。

## 5. 验证

| 项目 | 结果 |
|---|---|
| TypeScript | `tsc --noEmit` 通过 |
| ESLint | `next lint` 无警告 |
| Vitest | 5 文件 28 项通过 |
| Playwright | 8 项通过（smoke 2 + v2 3 + v5 3），16.5s |
| 手机审计 | 390/360/430 × 10 页 = 30 次，全部无横向溢出、console / pageerror / 404 = 0 |
| 构建 | `G06KrMGxB4AKGFgePOuOp`，19/19 |
| Docker | `lunheng:v5`，镜像 `8bf649659e86`，容器 healthy，`/login` 200；容器内 BUILD_ID `lAPU48WcnNmFdijJzp6Bj` |

截图：`shots/v5-acceptance/`（30 张移动端 + 11 张桌面端）。

## 6. 边界

- Docker 默认只有 1 位 demo；440 演示赛季仍需 `pnpm db:seed:demo`。
- 语音仍按 V4：浏览器 Web Speech 不可用时录音保留、自动转文字；未配置 Whisper 不发 `/api/asr`。
- 主题仍为 V4 的 10 套墨白玻璃，未改视觉 token。
