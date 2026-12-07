# 论衡 V5 改造提示词

> 给 DeepSeek Harness 的第五版执行提示词。  
> 工作目录：`D:\传智杯国赛项目`。  
> 目标：在现有 V3/V4 代码上只做三件事——今日页主卡收敛、个人资料/学习设置拆分、手机端适配。  
> 不要重做项目，不要动语音、Agent、RAG、评测、Docker 的既有逻辑。

---

## 0. 执行契约

1. **先读代码，再动手。** 先读本文件 §1 的事实，再读对应文件；不要凭截图猜实现。
2. **不要先问用户。** 能自己判断的直接做；做完给结论，不要停在“要不要”。
3. **不要重写项目。** 保留现有信息架构、七 Agent、mock-first、Docker、40+ 页面/组件。
4. **不要伪造结果。** 没跑通的测试、没截到的图、没量到的移动端数据，必须写“未完成/原因”。
5. **先审计再改。** 新建 `docs/V5_AUDIT.md`，记录：
   - `git status`、`git log -5`；
   - 当前 V4 是否已执行（有 `docs/V4_AUDIT.md` 就保留其语音/字号/主题改动）；
   - 三个问题的复现步骤、根因、涉及文件:line；
   - 390×844 下各页实际 `scrollWidth/bodyHeight`。
6. **每完成一个里程碑**：`pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build` 跑受影响部分；提交 Git，commit 用 `M0:`–`M6:`。
7. **视觉验收**：每个改动页 1440×900 + 390×844 截图，存 `shots/v5-acceptance/`；同时记录 console error / pageerror / 404 为 0。
8. **移动端不是“缩小桌面”。** 手机端要按 §4 的页面矩阵重新排版，而不是只加 `md:` 断点。
9. **当前运行环境**：
   - Docker 容器 `lunheng` 已在 `http://localhost:3000` 运行，`docker compose ps` 为 healthy；
   - 镜像 `lunheng:v3`，数据卷 `lunheng_lunheng-data`；
   - Docker CLI 不在当前 shell PATH，完整路径 `C:\Program Files\Docker\Docker\resources\bin\docker.exe`；
   - 本地 Node：`C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6\node.exe`（旧 22.22.2 已不存在）；
   - Playwright 的 Chromium 可能未下载，优先用系统 Edge：`chromium.launch({ channel: 'msedge' })`。

---

## 1. 当前事实（审计结论，先看）

### 1.1 今日页：红圈和蓝圈

`app/(app)/practice/page.tsx`：

- `:111` 主卡外层是 `grid xl:grid-cols-[minmax(0,1fr)_356px]`。
- `:112` 主卡 `min-h-[640px]`，桌面撑得很高。
- `:120-132` 红圈内容：`本周 + 七个圆点 + weekDone/7`，外层 `hidden sm:flex`。它是**周进度**，和右侧“本周主题 / 已完成 0 个”重复；新用户显示 0/7，在空卡上很突兀。
- `:135` 主卡内部又是两列 `lg:grid-cols-[minmax(0,1fr)_300px]`。
- `:175-191` 蓝圈内容：`TODAY'S NOTE / 今日提醒`，右侧 `hidden lg:flex`，垂直居中。桌面看起来像一张孤零零的小卡；手机端直接消失。三条提示是静态的，不随“未开始/进行中/已完成”变化。
- `:194-218` 底部 `ONE SESSION / 15 分钟怎么用` 已经承担了训练结构说明；蓝圈内容和它功能重叠。

### 1.2 个人资料 / 学习设置

- `app/(app)/profile/page.tsx:142-180` 是 `updateProfileAction` 的基本信息表单。
- `app/(app)/profile/page.tsx:182-294` 是 `updateSettingsAction` 的学习设置表单，和基本资料在**同一个页面**。
- `app/(app)/profile/page.tsx:75` 页面是 `xl:grid-cols-[336px_minmax(0,1fr)]`，左边头像/徽章，右边两个表单纵向堆叠。
- `components/shell/app-header.tsx:118-127` 下拉菜单：
  - “个人资料” → `/profile`
  - “学习设置” → `/profile#settings`
- `app/(app)/settings/page.tsx:1-5` 目前只有 `redirect("/profile#settings")`，没有独立页面。
- `features/profile/actions.ts:74-100` 的 `updateSettingsAction` 保存后 `redirect("/profile?saved=settings")`；错误也回 `/profile`。
- 结果：两个 tab 是同一个页面 + 锚点，不是两个页面；移动端长页面 2830px，设置藏在最底部。

### 1.3 手机端现状（390×844 实测）

用 Playwright + Edge 登录 Demo 后逐页量：

| 页面 | bodyHeight | 问题 |
| --- | ---: | --- |
| `/practice` | 2208 | 主卡 `min-h-[640px]`；右侧提醒在手机隐藏 |
| `/profile` | 2830 | 资料 + 设置挤一页 |
| `/knowledge` | **74575** | 128 张卡一次性渲染，约 88 屏 |
| `/leaderboard` | 1589 | 可接受，但侧栏顺序需调 |
| `/simulation` | 5197 | 8 张桌面卡直接堆叠 |
| `/training` | 4044 | 首屏 + 8 深读 + 8 速览 |
| `/training/topic` | 2551 | 可接受，但计时区需 sticky |
| `/english/vocabulary` | 3202 | 三栏直接堆叠 |
| `/english/shadowing` | 2028 | 可接受，但波形/按钮需重排 |

共同数据：

- 所有页 `scrollWidth = 390`，当前无横向溢出（这是唯一的好消息，改造后必须保持）。
- `header` 高 **76px**；底部 `MobileTabBar` 高 **76px**；6 个 tab，每个 **59×58px**。
- 6 个 tab 文案 16px；390 下能放下，但 360 下会接近临界，必须验证。
- `MobileTabBar` 是 `fixed inset-x-3 bottom-3`，没有 `safe-bottom`；iPhone home indicator 会压住。
- `app/(app)/knowledge/page.tsx:168-215` 直接 `data.concepts.map` 渲染全部；没有分页/虚拟列表。
- `app/(app)/simulation/page.tsx:48-98` 8 张场景卡；桌面 `md:grid-cols-[56px_minmax(0,1fr)_250px]`，手机全部纵向堆叠。
- `app/(app)/training/page.tsx:117-144` 深读只取 8 张，`:153-161` 速览只取 8 张，但首屏 hero + 筛选 + 两个列表仍到 4044px。

---

## 2. 任务 A：今日页主卡收敛

### A1. 删除红圈“本周 ×/7”

- 删除 `app/(app)/practice/page.tsx:120-132` 整块。
- 不是 `hidden`，是从 DOM 删除；不要留下空 `div` 或 `justify-between` 占位。
- 保留右侧 `THEME / 本周主题` 的“已完成 X 个”和 7 段进度条；周进度只保留这一处。
- 保留顶部“今日 15 分钟 / 连续 N 天”两个 pill；它们不是红圈内容。

### A2. 蓝圈“今日提醒”重构

**不要**继续放在右侧 300px 里，也**不要**简单删掉。改成主阅读流里的一条“教练提示”。

布局：

1. `app/(app)/practice/page.tsx:135` 的两列改成单列；主卡内部只保留一条纵向阅读流。
2. 删除 `:175-191` 整个右侧 `aria-hidden` 容器。
3. 在“今天要回答”之后、主 CTA 之前，插入 `CoachNote`：
   - 左侧 3px accent 竖线，不要套第二层 card；
   - 标签 `COACH'S NOTE / 今日提醒`（小号大写）；
   - 正文只显示**一句**与当前状态相关的提示：
     - 无 session：`先读一遍，合上笔记再讲；卡住时先给结论，再补理由。`
     - 进行中：`先给判断，再补理由；不需要逐字背定义。`
     - 已完成：`下次只改一件事：先给结论，再举一个具体例子。`
   - 下面一个 `<details>`：“训练时注意什么”，展开后是原来三条：
     - 读的时候不跳读，遇到不熟的例子先停一下。
     - 讲的时候不写稿，卡住的地方就是下次要补的地方。
     - 复盘只改一件事，改完再练一遍。
   - 手机端**必须显示**这句话，`<details>` 默认收起；桌面端也保持收起，避免又变成三行静态说教。
4. 把主内容最大宽度从 560px 放宽到 680–720px；卡片高度用内容撑开，手机端去掉 `min-h-[640px]`（桌面可保留 `lg:min-h-[600px]`）。
5. 底部 `ONE SESSION / 15 分钟怎么用` 保留，不要和 CoachNote 重复三条全文；CoachNote 是“此刻一句”，底部是“全程结构”。

视觉要求：

- CoachNote 与标题、定义、问题同属一条阅读流，左侧对齐；
- 不要做成悬浮卡、不要右对齐、不要用大圆角白卡套在白卡里；
- 桌面主卡右侧不再有孤立内容；如果觉得空，用留白和更大的标题呼吸感解决，不要加装饰性插画。

验收：

- 1440×900 下，红圈区域不存在；主卡没有右侧 300px 空列；
- 390×844 下，CoachNote 可见，页面 bodyHeight 比 2208 明显下降；
- 三种状态（无 session/进行中/已完成）文案正确；
- `TODAY'S NOTE` 不再作为独立右侧卡出现。

---

## 3. 任务 B：个人资料 / 学习设置拆成两个页面

### B1. 路由与导航

- `/profile`：只放个人资料（头像、昵称、性别/年级、城市、学校/专业、简介、统计、徽章）。
- `/settings`：只放学习设置（目标、英语级别、词书组词数、概念难度、提醒、开关、隐私、导出、退出）。
- `app/(app)/settings/page.tsx`：删除 `redirect`，改成真正的页面；`metadata.title = "学习设置"`。
- `components/shell/app-header.tsx`：
  - “个人资料” → `/profile`；
  - “学习设置” → `/settings`；
  - 删除 `/profile#settings`；
- 新增共享 `AccountTabs`（服务端或客户端均可）：
  - 两个 tab：“个人资料” `/profile`、“学习设置” `/settings`；
  - 当前路由高亮，`aria-current="page"`；
  - 放在两页标题下方，移动端全宽 segmented control；
  - 不要用页内锚点模拟 tab。

### B2. 页面拆分

`app/(app)/profile/page.tsx`：

- 保留 `updateProfileAction`、`AvatarUpload`、`ProfileSaveButton`、徽章、统计；
- 删除 `updateSettingsAction` import、`settings` 解析、`:182-294` 整个学习设置 `<form>`；
- 删除底部“学习设置”相关内容；保留“导出学习记录”可以放设置页，个人资料页不要重复；
- 保存成功仍回 `/profile?saved=profile`；
- 增加 `AccountTabs`。

新建 `app/(app)/settings/page.tsx`：

- `requireUser()` 取 user；
- 顶部标题“学习设置”，副标题一句“这些设置会影响每天的任务难度和提醒。”；
- `AccountTabs`；
- 表单 `action={updateSettingsAction}`，字段沿用现有：
  - 每日目标时长（5–120 分钟）；
  - 英语目标级别（CET4/CET6）；
  - 词书每组词数（5–50）；
  - 概念难度（入门/严肃/学术）；
  - 提醒时间 `<input type="time">`；
  - 每日提醒、复盘自动生成、排行榜公开、录音留存（禁用，说明默认关闭）；
  - 导出学习记录、退出登录；
- 保存按钮在桌面右对齐，移动端 sticky 底部（在 tab bar 上方，留 safe area）；
- 成功/错误用 `?saved=1` / `?error=...` 显示 toast 或 inline status；
- `metadata.title = "学习设置"`。

### B3. Server Action

`features/profile/actions.ts`：

- `updateSettingsAction` 成功后 `redirect("/settings?saved=1")`；
- 失败 `redirect("/settings?error=settings")`；
- `revalidatePath("/settings")`、`/profile`、`/practice`、`/english/vocabulary`；
- `updateProfileAction` 不变，仍回 `/profile`；
- 不要修改 schema、不要新增字段。

### B4. 清理与测试

全局搜索并清掉：

- `/profile#settings`
- `settings` 页的 `redirect`
- “学习设置”在个人资料页的重复表单
- 旧测试里对 `/profile#settings` 的断言

新增/更新测试：

- `/profile` 200，包含头像/基本信息，不包含“每日目标时长”表单；
- `/settings` 200，包含“学习设置”和“每日目标时长”；
- 保存设置后 URL `/settings?saved=1`，数据库字段更新；
- 顶部菜单两个 href 分别为 `/profile`、`/settings`；
- 两个 tab 的 `aria-current` 正确。

验收：

- 两个 tab 是两个独立 URL，不是同一页锚点；
- 刷新 `/settings` 不会跳回 `/profile`；
- 手机端设置页不再排在资料页 2000px 之后。

---

## 4. 任务 C：手机端版本

### C1. 断点与壳层

- 手机 `< 768px`；平板 `768–1279px`；桌面 `≥1280px`。
- `AppHeader`：
  - 手机高度 `60px`（当前 76px），`px-3`；
  - Logo 缩小，保留“论衡”字标但字号降一级；
  - 主题切换只显示图标，不显示“纯白/冷月”文字；
  - 通知、头像 36–40px；连续天数 pill 在 `<sm` 继续隐藏；
  - 顶栏不换行、不出现第二个滚动条。
- `MobileTabBar`：
  - 保留 6 个一级入口：今日/训练/模拟/英语/知识库/排行；
  - 高度 60px，图标 20px，文字 15–16px，最小点击区 44px；
  - `bottom: 0`，加 `padding-bottom: env(safe-area-inset-bottom)`；
  - 当前项用 accent 图标 + 2px 顶部指示条，不要只靠颜色；
  - 6 个 tab 在 360px 下必须不换行、不截断；如果任一标签换行，自动降级为 5 tab + “更多” sheet（更多含知识库/排行/个人资料/学习设置）。
- `main`：
  - 手机 `px-4 pt-3`，底部 padding `calc(84px + env(safe-area-inset-bottom))`；
  - 不要让底部导航遮住最后一个按钮/表单。
- 所有页面 `overflow-x: hidden` 只能兜底，不能靠它掩盖布局；`scrollWidth` 必须等于视口宽度。

### C2. 今日页 `/practice`

- 主卡 `p-4`，去掉手机 `min-h-[640px]`；
- 标题 `text-[34px]`（不要 46/62 直接压到手机）；
- 标签行允许换行；CTA 两个按钮在 390 下各占一行或 50/50，高度 ≥48；
- 底部三段 `grid-cols-3` 保留，但描述在 `<md` 隐藏，数字/标题 15–16px；
- 右侧栏（本周主题/连续打卡/表达趋势）在主卡之后，单列；
- 页面 bodyHeight 目标 `≤1800px`（390×844）。

### C3. 知识库 `/knowledge`

这是手机端最严重的问题（74,575px）：

- **必须分页/加载更多**：首屏 12 条，底部“加载更多（还剩 N 个）”；URL 用 `?page=` 或 `?limit=`，刷新可复现；
- 128 个概念的数据不能删，只控制渲染数量；
- 左侧分类在手机变横向 chip 滚动（`overflow-x-auto no-scrollbar`），不要保留 220px 侧栏；
- 概念卡手机单列，压缩为：
  - 第一行：分类 + 掌握度；
  - 第二行：标题 + 一句定义（2 行截断）；
  - 第三行：来源 + 练过次数 + 箭头；
  - 触控整行 ≥64px；
- 右侧图谱在 `<lg` 隐藏或折叠成“查看概念图谱”按钮；不要让 SVG 挤压列表；
- “最近学习/问资料”移到列表之后，不要插在 128 条中间；
- 目标：首屏 12 条时 bodyHeight `≤6000px`，不能再次出现 7 万像素。

### C4. 模拟 `/simulation`

- 8 张场景卡改紧凑列表：
  - 序号 + 模式 badge + 标题；
  - 面试官/场景一行；
  - 2 个问题 chips（最多 2 个，手机不换行太多）；
  - 题数/施压次数 + “开始这场”全宽按钮；
- 右侧“怎么练/最近一次/演示模式”移到列表下方；
- 目标 bodyHeight `≤3000px`；
- 面试房间 `simulation-room` 的三栏在手机改为：
  - 顶部面试官条（可折叠）；
  - 中间对话全宽；
  - 底部录音/提交固定操作条（safe area）；
  - 实时评分改为可展开的 bottom sheet，不要挤在右侧。

### C5. 训练 `/training` 与 `/training/topic`

- Hero 压缩为标题 + 一行说明 + CTA，右侧圆环在手机隐藏；
- 筛选 chips 横向滚动；
- 深读卡手机单列，去掉 `sm:grid-cols-2` 的双列；
- 速览列表保留单行，但隐藏 `oneLiner`，标题不截断；
- 随机话题页：计时/录音区 `sticky top-[60px]`，表达脚手架在手机折叠；
- 目标 bodyHeight `≤3000px`。

### C6. 英语 `/english/vocabulary`、`/english/shadowing`

- 词汇页三栏改单列：
  - 顶部词书/级别/组词数；
  - 单词卡全宽；
  - 词表改为“本组词表”抽屉/折叠，不要常驻左栏；
  - 记忆保持/易错词/词形搭配移到单词卡下方；
- 单词卡按钮“不认识/模糊/认识”在手机竖排或 3 等分，高度 ≥48；
- “自动进入下一个词”说明放在三个按钮**之后**、自动进入逻辑之前（这是上一版遗留的层级问题）；
- 跟读页：原句、音素诊断、波形单列；录音按钮 sticky 底部；音素条不横向溢出；
- 目标 bodyHeight `≤2600px`。

### C7. 排行 `/leaderboard`

- 手机只保留：我的排名卡、前 3 名、当前用户附近 3 名；
- “全部/好友/同水平”变横向 segmented；
- 右侧 21 天格/周对比移到下方，不要固定 330px；
- 表格式行改 `grid-cols-[40px_minmax(0,1fr)_auto]`，不要横向滚动；
- 新用户“未上榜”状态必须仍然正确。

### C8. 个人资料 / 学习设置

- 两页共用 `AccountTabs`，手机全宽；
- 资料页左栏头像/徽章在上，表单在下；表单单列；
- 设置页每个分组一张卡，字段单列；数字输入 `inputMode="numeric"`；
- 保存按钮 sticky 在 tab bar 上方，`bottom: calc(72px + env(safe-area-inset-bottom))`；
- 所有输入 `font-size: 16px`，避免 iOS 自动放大；
- 退出登录/导出放在设置页底部，离保存按钮至少 24px。

### C9. 弹层、主题面板、Toast

- 主题面板手机全屏 bottom sheet，`max-height: 92dvh`，10 个主题一屏或内部滚动；不要出现侧边滑轨；
- 所有 Dialog/Dropdown 在手机改为 bottom sheet 或全宽；
- Toast 固定在底部导航上方，`safe-area`；
- 禁止 hover-only 信息；`@media (hover:hover)` 才启用 hover 位移；
- 支持 `prefers-reduced-motion`。

### C10. 移动端验收矩阵

至少测：

- 390×844（iPhone 14/15）
- 360×800（Android 小屏）
- 430×932（iPhone Pro Max）

每页检查：

- `scrollWidth === clientWidth`；
- 底部导航不遮挡最后内容；
- 所有可点元素 ≥44×44；
- 文字不重叠、不截断、不出现横向滚动；
- 6 个 tab 文字不换行；
- 表单键盘弹起后保存按钮仍可达（至少 390 宽）；
- 截图存 `shots/v5-acceptance/mobile-*.png`。

---

## 5. 设计约束

- 保持 V3 的暖白/玻璃质感；手机端不要变成另一套视觉。
- 主色/圆角/阴影沿用现有 token；新增间距用 4 的倍数。
- 正文不小于 16px；辅助说明不小于 15px；不要用 13/14px 硬编码。
- 卡片圆角手机 20–22px，桌面 26px；内边距手机 16–20px。
- 页面只允许一个主 CTA；次 CTA 用 ghost/outline。
- 不要加新的装饰性大圆环、3D、紫色渐变。
- 所有空态保留；不要为了“好看”塞演示数据。

---

## 6. 测试与验收命令

```bash
# 类型 / lint / 单测
pnpm typecheck
pnpm lint
pnpm test

# 构建
pnpm build
```

Playwright：

```bash
pnpm exec playwright test
```

如果没有 Chromium，使用系统 Edge：

```js
const { chromium } = require('@playwright/test');
const browser = await chromium.launch({ channel: 'msedge' });
```

新增测试至少覆盖：

1. `/profile` 不含学习设置表单，`/settings` 含；
2. 顶部菜单两个 href 正确；
3. `/settings` 保存后 URL 与 DB 更新；
4. 今日页不存在“本周 0/7”圆点块；
5. 今日页 `CoachNote` 在 390 下可见；
6. 知识库首屏只渲染 12 条，点击“加载更多”后增加；
7. 390/360/430 下无横向溢出；
8. 底部导航 6 个 tab 均可见且不换行。

验收门槛：

- `tsc --noEmit` 0；
- `next lint` 0 warning；
- `vitest` 全绿；
- `next build` 0；
- 关键页面 console/pageerror 0；
- 截图 1440 + 390 齐全；
- Docker 重新 build/up 后仍 healthy（如果改了影响运行时代码）。

---

## 7. 里程碑

- **M0 审计**：`docs/V5_AUDIT.md`，量当前 390 数据，确认 V4 状态，截图 before。
- **M1 今日页**：删红圈、CoachNote 内联、单列重排；桌面/手机截图。
- **M2 资料/设置拆分**：`/settings` 真页面、AccountTabs、菜单、action、测试。
- **M3 移动壳层**：header 60、底部 6 tab + safe area、main padding、无横向溢出。
- **M4 移动页面**：知识库分页优先，其次模拟/训练/英语/排行/资料。
- **M5 体验打磨**：sticky 保存、bottom sheet、toast、touch/focus/reduced motion。
- **M6 验收交付**：全量测试、build、Docker 复跑、截图、文档、Git 提交。

每个里程碑结束必须提交 Git；不要把所有改动堆到最后一次提交。

---

## 8. 交付物

- `docs/V5_AUDIT.md`：现状、根因、390 数据、改动清单；
- `docs/V5_CHANGELOG.md`：三项改动、文件、测试、截图、剩余风险；
- `shots/v5-acceptance/`：桌面 1440、手机 390/360/430；
- 更新 `README.md`、`docs/UI_V3.md`（或新增 `docs/UI_V5.md`）中的导航/移动端说明；
- 不删除 `DeepSeek_Harness_V4_改造提示词.md`，V4 的语音/字号/主题成果要保留。

---

## 9. 启动语

把下面这段发给执行会话：

```text
请完整读取 DeepSeek_Harness_V5_改造提示词.md，按 §0 开始执行。
不要先问我，不要重写项目；先读代码、跑现有项目、写 docs/V5_AUDIT.md，
然后按 M0–M6 完成今日页收敛、资料/设置拆分、手机端适配，
每一步真实测试、截图、提交 Git。不要动语音/Agent/RAG 的既有逻辑。
```
