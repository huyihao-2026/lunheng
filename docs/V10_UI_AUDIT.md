# V10 UI 信息简化审计

审计时间：2026-12-09（Asia/Shanghai）
验证地址：`http://localhost:3100`（Next dev）、`http://localhost:3001`（Docker `lunheng:v10`）
截图目录：`shots/v10/ui/`、`shots/v10/mic-*.png`
脚本：`scripts/v10-ui-shots.mjs`（登录演示账号后逐页截图并测量主操作位置）

## 0. 简化原则（逐页执行）

1. 一个页面只保留**一个 H1**、**一句副标题**、**一个主操作**、**一个状态**、**一个主内容区**。
2. 英文 eyebrow 与中文标签二选一，不再「`TODAY'S PRACTICE / 今天这一次`」叠加。
3. 同一信息只出现一次：15 分钟说明、词数统计、复盘规则、账号姓名。
4. 次要内容进 `<details>`、抽屉或弹层：麦克风诊断、本周打卡/表达趋势、面试流程、练习原则、评分规则。
5. **手机与桌面共用同一份内容**，不用 `hidden md:block` 藏掉关键操作；手机端主操作必须在首屏。
6. 不改数据、不改评分、不改语音安全逻辑。

## 1. 逐页改动

### 1.1 今日 · `app/(app)/practice/page.tsx`（重写）

| 维度 | 简化前 | 简化后 |
| --- | --- | --- |
| 标题 | `{问候}，{name}。今天只练这 15 分钟。`（22 字） | `{问候}，{name}。` + 副标题 `12月9日星期二 · 今天只练一个概念：读 15 分钟，复述 3–5 分钟，结束自动复盘。` |
| 状态 | 右上两个 pill（今日目标 / 连续天数）与卡内状态 pill 并存 | 卡片右上**一个**状态：`今天还没开始 / 进行中 / 今天已完成` |
| 英文标签 | `TODAY'S PRACTICE / 今天这一次` + `ONE SESSION / 15 分钟怎么用` | 全部删除，仅留 `今天的概念` 小标签 |
| 15 分钟说明 | hero、CTA、底部三列重复 3 次 | 副标题一句 + 卡内 `约 15 分钟` pill，不再重复 |
| 侧栏 | THEME / STREAK / EXPRESSION 三张卡常驻，桌面可见 | 合并进一个 `<details>`「本周主题 · 打卡与表达（点开看细节）」，手机端同样可点开 |
| 主操作 | `开始这 15 分钟` | 保留唯一主按钮，另加次级 `先看提纲`、`回看今天的复盘`（有报告时） |

已删除字符串（全仓 0 命中）：`TODAY'S PRACTICE`、`ONE SESSION`、`规则选题`、`演示模式`、`本周 0/7`。

### 1.2 训练 · `app/(app)/training/page.tsx`

- 删除 `ONE SESSION / 15 分钟` eyebrow 与 `Clock3` 那一行说明。
- 正文由「先读一篇 1200 字的精讲，合上笔记用自己的话复述 3–5 分钟。系统只看停顿、口头禅与结构，不评表演。」精简为一句，去掉了与下面步骤重复的时长描述。
- 三个步骤胶囊 `01 精讲 · 15 分钟 / 02 复述 · 3–5 分钟 / 03 自动复盘` 合并为**一个** `15 分钟 · 精讲 → 复述 → 自动复盘`。
- 深度精讲区标题 `这 24 个，值得读满 15 分钟` → `值得读满 15 分钟的深度精讲`（去掉与页头重复的「24 个/15 分钟」双重口号）。
- 概念卡、速览表、侧栏进度与待复习**结构不变**（属于主内容区），只压缩间距。

### 1.3 复述 · `features/training/training-workspace.tsx` + `app/(app)/training/[conceptId]/page.tsx`

- 手机端隐藏面包屑 `练习 › 概念精讲 › 程序正义`（`hidden md:flex`），h1 26px、英文副题仅桌面显示，首屏少 2 行。
- 复述卡改为紧凑结构：56px 圆按钮 + `00:00` + 一行状态 + `峰值 X% · 人声 X.Xs`；音量条 16 → 12 根。
- **删除「已跳过静音 N 段」**（内部实现细节，用户无法行动）。
- 麦克风诊断整体折叠为 `<details>`「系统默认输入 · 待检测」：展开后有真实设备名、ID 后四位、采样率/声道、设备下拉 +「用默认」、`检查麦克风 3 秒`、3 秒测试回放、本次录音回放、四步检查。
- 转写区：状态胶囊新增「麦克风没有输入信号」；问题卡用 `MIC_ISSUE_COPY` 三段式（标题/原因/动作）+ 三个动作链接。
- `JUDGE / 复盘会看什么` 由三行常驻改为 `<details>` 折叠。
- **只保留一个「重录」**（原来转写区与提交区各一个）。
- 底部提示 `提交后会给出四维评分、问题清单和逐句改写。` 删除，改为 `提交后生成复盘：评分、逐句改写与下一次的动作。`（紧跟按钮解释，不重复标题）。
- 手机端：主按钮在左列麦克风面板下方再出现一次（`md:hidden`），底部原按钮 `hidden md:block`，保证首屏可见（见 §2）。

### 1.4 精讲（复述前一步）

- 顶部 `01 精讲 / 02 复述 / 03 复盘` 进度与剩余时间保留（用户需要知道进度），不做额外堆叠。
- 定义、为什么、例子/反例、常见误解、相关概念保持原结构；侧栏 `NOTES / COACH / PROMPTS` 三块在桌面并排、手机顺序堆叠，未隐藏内容。

### 1.5 模拟 · `app/(app)/simulation/page.tsx`

| 简化前 | 简化后 |
| --- | --- |
| H1 32px/52px + 两个 pill `15 分钟 · 6–8 轮`、`结束自动出报告` | H1 30px/44px + 一句副标题 `15 分钟 · 6–8 轮追问，结束自动出报告。` |
| `HOW IT WORKS / 怎么练` 三步常驻侧栏 | `<details>` 折叠，摘要「怎么练 · 3 步」 |
| 安全管理提示 14px 常驻 | 13px 保留在折叠面板内 |

场景卡保留：序号、模式 Badge、标题、面试官、persona、三个问题 chip、题量/施压次数、「开始这场」。

### 1.6 英语词汇 · `app/(app)/english/vocabulary/page.tsx`

- 删除 `换词书`（目标词书切换已由 CET4/CET6 段控承担）与 `本组 {targetLabel} · {bookTotal} 词` 重复 pill。
- 头部从两行三个 pill 收敛为：H1 `第 N 组 · 四级核心` + 副标题 `英语词汇 · 本组 X 词 / 全书 Y 词 · 今日已学 Z`。
- 右侧只留 `CET4 / CET6` 段控与 `开始测试`；分组翻页与「每组 N 词 应用」保留在第二行。

### 1.7 知识库 · `app/(app)/knowledge/page.tsx`

- 本页信息密度合理，只做一处：`本周新增 / 待复习` 去掉 `hidden md:inline`，手机也能看到（14px）。
- 搜索、导入、新建、分类、概念网格、图谱与提问保持原结构。

### 1.8 排行 · `app/(app)/leaderboard/page.tsx`

- `LEADERBOARD / 排行榜` eyebrow → `排行榜`（页面已有 H1 与段控，不再重复英文）。
- 名次、统计副文、scope 段控、演示赛季提示条、双栏榜单结构不变。

### 1.9 资料 · `app/(app)/profile/page.tsx`

- 删除 `ACCOUNT / 个人资料` eyebrow（与导航一致，无信息量）。
- 左侧头像卡删除重复的姓名 H2（右侧表单已有姓名），学校行 13px → 14px。
- 徽章、表单、账号 Tab 不变。

### 1.10 概念导览与落地页

- `app/(app)/training/topic/page.tsx`：`ONE SESSION / 这一段怎么用` → `这一段怎么用`。
- `app/page.tsx`：`ONE SESSION / 一次训练长什么样` → `一次训练长什么样`。

## 2. 手机端实测（真实测量）

| 页面 | 视口 | 主操作位置 | 结论 |
| --- | --- | --- | --- |
| 复述 | 1440×900 | 麦克风按钮 y=339，提交 y=631 | 首屏可见 |
| 复述 | 390×844 | 麦克风按钮 y=380，提交 y=570 | **首屏可见**（改造前提交在 y=1028） |
| 今日 / 训练 / 模拟 / 英语 / 知识库 / 排行 / 资料 | 390×844 | — | 单列，无横向滚动 |
| 今日 | 360×844、430×932 | `scrollWidth - clientWidth = 0` | 无横向溢出 |
| 全站 7 页 | 390×844 | `overflow = 0` | 无横向溢出 |

底部 TabBar 高 60px，内容区有 `pb-24` 让位；复述页手机端提交按钮位于 TabBar 之上。

## 3. 残留检查（真实 grep）

范围：`app/**/*.tsx|ts`、`features/**`、`components/**`、`lib/**`

| 关键词 | 命中 |
| --- | --- |
| `规则选题` | 0 |
| `演示模式` | 0 |
| `本周 0/7` | 0 |
| `已跳过静音` | 0 |
| `TODAY'S PRACTICE` | 0 |
| `ONE SESSION` | 0 |
| `提交后会给出四维` | 0 |

E2E 断言同步更新：`tests/e2e/smoke.spec.ts`（`/演示账号/`、`今天的概念`）、`tests/e2e/v6.spec.ts`（同上），避免断言旧文案导致误红。

## 4. 截图清单（`shots/v10/ui/`）

| 页面 | 桌面 | 手机 |
| --- | --- | --- |
| 今日 | `desktop-practice.png` | `mobile-practice.png` |
| 训练 | `desktop-training.png` | `mobile-training.png` |
| 复述 | `desktop-retell.png` | `mobile-retell.png` |
| 模拟 | `desktop-simulation.png` | `mobile-simulation.png` |
| 英语词汇 | `desktop-english.png` | `mobile-english.png` |
| 知识库 | `desktop-knowledge.png` | `mobile-knowledge.png` |
| 排行 | `desktop-leaderboard.png` | `mobile-leaderboard.png` |
| 资料 | `desktop-profile.png` | `mobile-profile.png` |

附加：`mobile-360-practice.png`、`mobile-430-practice.png`（窄/宽手机）；麦克风证据 `shots/v10/mic-before-*.png`、`mic-after-*.png`。

复跑：

```powershell
$env:BASE_URL="http://localhost:3100"; node scripts/v10-ui-shots.mjs
```

## 5. 未做与风险

1. **未用真实手机**：390/360/430 为 Chromium 视口模拟，未测 iOS Safari 的动态地址栏与安全区，`pb-24` 可能需要按 `env(safe-area-inset-bottom)` 微调。
2. 知识库三栏在 1024–1280 之间仍是两栏 + 侧栏下移，未做平板专项截图。
3. Next dev 左下角偶发「1 Issue」浮标（dev-only，页面 console 无 error），生产构建不包含。
4. 简化只动信息架构与排版，**没有改任何数据查询、评分、权限与语音链路**；`docs/V10_AUDIT.md` 记录语音侧验证。
