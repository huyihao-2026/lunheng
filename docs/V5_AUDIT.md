# V5 审计（M0）

日期：2026-12-07  
范围：今日页收敛、资料/设置拆分、手机端适配。语音 / Agent / RAG 逻辑不动。

## 1. 环境与现状

| 项目 | 结果 |
|---|---|
| 工作目录 | `D:\传智杯国赛项目` |
| Git HEAD（开工） | `e10920b` |
| 未跟踪 | `DeepSeek_Harness_V5_改造提示词.md`、本轮新增脚本/截图 |
| V4 是否执行 | 是。V4 的 360 概念、语音兜底、16px 字号、主题一屏、Docker 实跑均已在仓库 |
| Node | `C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6\node.exe` |
| 站点 | 本地 dev `http://localhost:3001`；Docker `lunheng` v5 在 3000 |
| Docker | 开工时 Desktop 未启动；启动后 `lunheng` healthy |

## 2. 三个问题的复现与根因

### 2.1 今日页冗余

| 位置 | 问题 |
|---|---|
| `app/(app)/practice/page.tsx:120-132` | 主卡头部 7 点周进度，与右栏「THEME / 本周主题」重复 |
| `practice/page.tsx:135` | 主卡内部再分两列，右侧 300px 只放「TODAY'S NOTE」，手机上整块消失 |
| `practice/page.tsx:175-191` | 提醒卡仅桌面可见，手机没有任何当日提醒 |
| `practice/page.tsx:194-218` | 底部 15 分钟结构重复右上角说明 |
| 结果 | 390 宽 bodyHeight 2208，首屏被标题/装饰占满 |

### 2.2 资料与设置同页

| 位置 | 问题 |
|---|---|
| `app/(app)/profile/page.tsx:142-180` | BASIC 资料表单 |
| `profile/page.tsx:182-294` | LEARNING 设置表单，与资料抢同一页 |
| `app/(app)/settings/page.tsx` | 只有 5 行 redirect 到 `/profile#settings` |
| `features/profile/actions.ts` | 设置保存后 redirect `/profile?saved=settings` |
| 结果 | 390 宽 bodyHeight 2830；菜单「学习设置」不能直达独立页面 |

### 2.3 手机适配

| 页面 | 390 基线 bodyHeight | 说明 |
|---|---:|---|
| practice | 2208 | 主卡两列 + 三张右栏卡 |
| profile | 2830 | 资料+设置同页 |
| knowledge | 74575 | 128/360 张卡全部渲染 |
| leaderboard | 1589 | 尚可 |
| simulation | 5197 | 8 张卡 + 3 张右栏卡 |
| training | 4044 | 8 深读 + 8 速览 + 右栏 |
| topic | 2551 | 尚可 |
| vocabulary | 3202 | 词表 + 单词卡 + 三张右栏 |
| shadowing | 2028 | 尚可 |

360 宽所有页面 `scrollWidth=365 > clientWidth=360`，横向溢出 5px；根因是顶栏移动端仍渲染文字 logo 与右侧三枚 40px 控件，宽度超出。

## 3. 目标值

| 页面 | 目标 |
|---|---|
| practice | ≤1800 |
| knowledge | ≤6000（首屏 12 条 + 加载更多） |
| simulation | ≤3000 |
| training | ≤3000 |
| vocabulary | ≤2600 |
| 全部 | 390/360/430 无横向溢出；console/pageerror/404 = 0 |

## 4. 改造方案

1. M1：删除周进度块；主卡单列；新增状态化 CoachNote；删除右栏 NOTE；手机隐藏重复的 THEME/EXPRESSION，仅保留 STREAK。
2. M2：`/profile` 只资料，`/settings` 真设置页；新增 `AccountTabs`；settings action redirect `/settings`。
3. M3：顶栏 60px、移动 compact logo、tabbar 62px、6 tab 不换行、safe-area。
4. M4：知识库 12 条分页 + 加载更多；模拟卡手机压缩；训练只渲染 4 张深读 + 隐藏速览；词汇词表折叠抽屉。
5. M5：内容溢出、点击区、sticky 保存、空态、主题面板手机。
6. M6：390/360/430 截图、单测/E2E/build、Docker 重建、文档与 Git。

## 5. 审计脚本

- `scripts/v5-audit.mjs`：Chrome（`BROWSER=edge` 可切 Edge）登录 demo，10 页 ×390/360/430，记录 bodyHeight、scrollWidth、header/tabbar 高度、6 tab 宽度、console error，并截 `before-*`。
- `scripts/v5-header-probe.mjs`：单独量 header/tabbar 与 360 横向溢出。
- 截图目录：`shots/v5-acceptance/`。

## 6. 最终复核（M6）

390 / 360 / 430 三档全部 `scrollWidth = clientWidth`，console / pageerror / 404 = 0；header 60px、tabbar 62px、6 个 tab 宽度 59/54/66px，不换行。

| 页面 | 390×844 | 360×800 | 430×932 | 目标 |
|---|---:|---:|---:|---|
| practice | 1689 | 1749 | 1620 | ≤1800 ✅ |
| profile | 2344 | 2308 | 2404 | — |
| settings | 1511 | 1511 | 1463 | — |
| knowledge（12/页） | 5021 | 5024 | 4997 | ≤6000 ✅ |
| leaderboard | 2319 | 2339 | 2263 | — |
| simulation | 2903 | 2973 | 2807 | ≤3000 ✅ |
| training | 2755 | 2857 | 2689 | ≤3000 ✅ |
| topic | 2535 | 2745 | 2491 | — |
| vocabulary | 2522 | 2598 | 2428 | ≤2600 ✅ |
| shadowing | 2012 | 2156 | 1852 | — |

三项验收：
- 今日页红圈周进度与右侧 300px NOTE 已删除；CoachNote 在手机可见，三状态文案正确。
- `/profile` 与 `/settings` 分离；菜单 href、保存后 `/settings?saved=1`、重新读 `/practice` 显示「今日目标 18 分钟」均实测通过。
- 360 宽旧 5px 横向溢出已由 compact logo 修复；主题面板 464×640、10 主题一屏。

## 7. 结论

M0 审计完成。M1–M6 全部完成：

- 今日页：390 1689 / 360 1749 / 430 1620，全部 ≤1800；CoachNote 三态可见，红圈与右侧 NOTE 为 0。
- 资料/设置：`/profile` 与 `/settings` 分离；菜单 href、保存 `/settings?saved=1`、练习页读取自定义 18 分钟均实测通过。
- 手机：390/360/430 × 10 页 = 30 次审计，`scrollWidth=clientWidth`，console/pageerror/404 = 0；6 tab 不换行。
- 构建：`Sq6APsGJZT35tf9O_VzC7`（M6 首轮）→ 加载更多 `<a>` 修复后 `G06KrMGxB4AKGFgePOuOp`，19/19。
- 测试：`tsc --noEmit` / `next lint` / `vitest 28` / `Playwright 8` 全通过（E2E 16.5s）。
- Docker：`lunheng:v5`，镜像 `8bf649659e86`，build 38.6s，容器 healthy，`/login` 200；容器内 BUILD_ID `lAPU48WcnNmFdijJzp6Bj`。
- 截图：`shots/v5-acceptance/` 下 30 张移动端（390/360/430）与 11 张桌面 1440 截图。

边界：Docker 默认只有 1 位 demo；440 演示赛季仍需 `pnpm db:seed:demo`。V5 不改语音 / Agent / RAG 逻辑。

## 8. 验证命令

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/next/dist/bin/next lint
node node_modules/vitest/vitest.mjs run
BASE_URL=http://localhost:3001 node node_modules/@playwright/test/cli.js test
BASE_URL=http://localhost:3001 AUDIT_PREFIX=final node scripts/v5-audit.mjs
docker compose build && docker compose up -d
```

