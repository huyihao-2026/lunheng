# 论衡 UI 参考图（10 张）

这 10 张图是**视觉与布局的基准**，不是要切成图片贴进页面；**信息架构、导航归属、训练时序不是权威**，以 `DeepSeek_Harness_搭建提示词.md` 的文字为准。用 HTML/CSS/Tailwind 还原布局、材质、字号和间距；不要用整页截图当背景。

## 1. 品牌与导航

- 品牌名：**论衡**；英文：**LOGIC & SPEECH**。
- 顶部导航（桌面）：悬浮圆角条，左侧品牌，中间 6 项，右侧连续天数 / 通知 / 头像。
- 导航顺序：**练习、训练、模拟、英语、知识库、排行**。
- 头像进入个人资料页。
- 激活项下方有一个小橙点；不要用大面积橙色填充整条导航。

## 2. 图片 → 路由映射

| 文件 | 路由 | 页面/状态 | 必须还原 |
|---|---|---|---|
| `01-practice-home.webp` | `/practice` | 今日练习首页 | 顶部悬浮导航、问候语、今日概念大卡、右侧本周主题/连续打卡/近 7 天表达、轨道圆环装饰；**忽略图中的 5+5+5 与“5 分钟精讲”** |
| `02-training-concept.webp` | `/training/[conceptId]` | 概念精讲（01 精讲） | 面包屑、01/02/03 步骤条、概念正文、右侧笔记/复述问题、底部“我已理解，开始复述”；**精讲计时 15 分钟** |
| `03-training-report.webp` | `/sessions/[id]` | 表达复盘 | B+ 分环、四项子分、问题清单、三项指标卡、AI 改进版逐句对照、下次只改一件事、原声回放 |
| `04-simulation-interview.jpg` | `/simulation` | 压力面/多轮面试 | 左侧面试官资料与模式、中央对话、右侧实时评分、30 秒倒计时、提示条、底部麦克风/跳过/提交；**模拟页没有随机话题 tab** |
| `05-simulation-topic.jpg` | `/training/topic` | 训练页的“随机话题”tab | 大话题卡、30 秒准备/3 分钟陈述、表达脚手架、卡住提示、AI 观察、结束评分；**不要照抄它属于模拟页的 IA** |
| `06-english-vocab.jpg` | `/english/vocab` | 词汇 | 左侧词表、中央单词卡、右侧记忆保持/易错词/词形搭配、底部记忆钩子 |
| `07-english-shadowing.jpg` | `/english/shadowing` | 跟读纠音 | 句子高亮、音素诊断条、中式表达修正、重音/连读波形、本次得分/录音/重试 |
| `08-knowledge.jpg` | `/knowledge` | 知识库 | 左侧分类、中央概念卡（掌握度%）、右侧概念图谱/待复习/最近学习 |
| `09-profile.jpg` | `/profile` | 个人资料 | 头像/等级/统计、基本信息、徽章、学习设置、隐私与数据管理 |
| `10-leaderboard.jpg` | `/leaderboard` | 排行 | “严格榜”、我的连续/21 天格、与上周对比、AI 观察、当前用户固定行 |

## 3. IA 说明（以文字需求为准）

- 图中的“**练习**”是今日首页；一次完整训练是 **15 分钟精讲 + 3–5 分钟复述 + 自动复盘**，不是图中的 5+5+5。
- “**训练**”有两个 tab：**概念训练（默认）/ 随机话题**。随机话题路由是 `/training/topic`，不是 `/simulation/topic`。
- “**模拟**”只做面试模拟，不再包含随机话题 tab。
- 报告统一走 `/sessions/[id]`；从训练进入时导航高亮“训练”。
- `/dashboard` 仅作为旧链接重定向到 `/practice`，不再作为一级导航。

**本图集有两处已确认的图面错误，必须按主提示词修正：**

1. `01-practice-home.webp`：`5+5+5` 和“5 分钟精讲”是错的；真实为 15 分钟精讲 + 3–5 分钟复述 + 自动复盘。
2. `05-simulation-topic.jpg`：随机话题画在“模拟”页是错的；它属于“训练”页第二个 tab，路由 `/training/topic`。

## 4. 设计 token（从图里提取，允许微调）

```css
:root {
  /* 背景与纸张 */
  --bg: #F2EBDD;
  --bg-deep: #E8DCCB;
  --paper: #FBF7F0;
  --card: rgba(255, 252, 246, 0.72);
  --card-solid: #FAF6EE;
  --line: rgba(74, 58, 42, 0.10);
  --line-strong: rgba(74, 58, 42, 0.18);

  /* 文字 */
  --ink: #2B2723;
  --ink-soft: #4A4239;
  --muted: #8B7D6C;
  --muted-2: #A69886;

  /* 强调 */
  --accent: #E89A4A;
  --accent-deep: #D98535;
  --accent-soft: #F4C892;
  --sage: #4F7A6A;
  --sage-soft: #DCE8DF;
  --gold: #C8A15E;
  --danger: #C4553E;
  --success: #5F8B72;
  --info: #6E8FA3;

  /* 形状 */
  --radius-card: 26px;
  --radius-inner: 18px;
  --radius-pill: 999px;
  --shadow-card: 0 24px 60px rgba(120, 92, 60, 0.12);
  --shadow-float: 0 18px 50px rgba(120, 92, 60, 0.16);
}
```

背景：

```css
background:
  radial-gradient(900px 600px at 78% 8%, rgba(255, 248, 235, 0.95), transparent 60%),
  radial-gradient(700px 500px at 18% 92%, rgba(232, 220, 203, 0.9), transparent 65%),
  linear-gradient(135deg, #F7F0E4 0%, #F1E7D8 48%, #E9DDCC 100%);
```

可加极淡的星点/噪点（CSS `radial-gradient` 或 SVG），透明度 ≤ 0.12；不要用大图。

## 5. 字体与排版

- 中文标题：`Noto Serif SC` / `Source Han Serif SC` / `Songti SC`，700–900；大标题字重高、字距紧。
- 正文：`Noto Sans SC` / `PingFang SC` / `Microsoft YaHei`，400–500。
- 英文小标签：`Inter` 或 `Manrope`，全大写，`letter-spacing: 0.12em`，10–12px，颜色 `--muted`。
- 数字/分数：`JetBrains Mono` 或 `IBM Plex Mono`，`font-variant-numeric: tabular-nums`；大分数可用 64–96px。
- 行高：正文 1.7–1.85；标题 1.15–1.25。

## 6. 布局

- 页面最大宽度 1540–1600px；左右 32–48px。
- 顶部导航高 70–76px，圆角 26–28px，悬浮在内容上方。
- 三栏：左 280–320px，中自适应，右 300–340px；间距 20–24px。
- 移动端：单列；顶部品牌 + 底部 5 个 tab；卡片圆角 22px；录音按钮 ≥ 56px。
- 卡片内边距 22–28px；卡片之间 16–20px。

## 7. 材质与装饰

- 卡片是“暖白半透明纸”：`--card` + `backdrop-filter: blur(10px)` + 1px 暖白边框 + 柔和暖阴影。
- 不要高饱和霓虹、紫色渐变、厚重玻璃、3D 球。
- 装饰母题：同心圆轨道 + 小光点 + 细星点；用 CSS/SVG 画，放在 hero/空状态/加载态。
- 按钮：橙色渐变/实色，圆角 16–18px；主按钮有轻微暖色投影；次按钮是暖白描边。
- 标签：胶囊，浅橙/浅绿/浅灰底，文字深色；不要大面积纯色块。

## 8. 不能照抄的东西

- 图中的演示数据（演示账号01、128 个概念、81.4、第 128 名等）只能作为 seed 目标，不能硬编码在组件里。
- 底部水印 `LUNHENG · UI CONCEPT · 演示数据 / DEMO DATA` 不要出现在产品里；mock 模式用统一的“演示模式”小标签。
- 图中不可读的小字、重复文案、占位英文，一律换成真实内容。
- 不要用整张截图做背景或切图；所有文字、卡片、图表都要可交互、可响应。

## 9. 给 DeepSeek Harness 的使用方式

1. 在 M0 开始前，先读本文件（尤其第 3 节的 01/05 已知错误），再 `read_image` 这 10 张图，写 `docs/UI_REFERENCE.md`：每张图对应路由、必须还原的 5 个细节、可忽略的细节、已知错误的处理。
2. 先实现设计 token、顶部导航、卡片/按钮/标签、页面壳层，再写业务页面。
3. 每完成一个页面，用 Playwright 在 1440×900 截图，和参考图并排看；修间距、字号、圆角、颜色，再 commit。
4. 390 宽手机截图也要做；参考图只有桌面，手机布局按本文件第 6 节推导。
5. 参考图与文字需求冲突时：**视觉风格/颜色/材质/布局细节以图为准；信息架构、导航归属、训练时序、功能/安全/评分以文字为准**；把差异写进 `docs/DECISIONS.md`。本图集的 01 时序与 05 tab 归属已确认以文字为准。
