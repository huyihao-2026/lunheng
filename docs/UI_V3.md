# 论衡 UI V3 · 设计规范与页面说明

V3 的视觉目标只有一句话：**像一张安静、讲究的纸，而不是一个会发光的仪表盘。**
本文件记录落地后的 token、组件与页面级约束，供后续迭代与评审对照。

## 1. 主题与色彩

- 默认主题：`mono`「纯白 / PURE WHITE」——`#FFFFFF` 底、`#111111` 字，`themeColor = #FFFFFF`。
- 10 套主题：纯白、暖砂、冷月（纯色）+ 竹影、疏雨、朱砂、空山、远山、花窗（底图）+ 素玻（自定义上传）。
- 深色主题仅三套：竹影 / 空山 / 远山；`data-tone="dark"` 驱动全部深色覆盖。
- 深色降噪规则：
  - 底图 `opacity: .34` + `filter: saturate(.78) brightness(.68) contrast(.96)`；
  - 遮罩 `linear-gradient` 三档（.76/.62/.86）+ 右上暗角，正文区域对比度 ≥ 4.5:1；
  - 卡片为白色 7%–12% 渐变 + 白色 14% 边框，**不使用纯黑卡片**；
  - 正文 `#F4F1EA`，辅助文字 `#C9C4BA`。
- 所有颜色走 CSS 变量（`app/globals.css` `:root` 与 `[data-theme]`），Tailwind 只映射变量名，不写死色值。

## 2. 字体与字号

| token | 值 | 用途 |
| --- | --- | --- |
| `text-display` | `clamp(2.75rem, 5vw, 4.5rem)/1.06` | 落地页 H1 |
| `text-h1` | `clamp(2rem, 3.4vw, 3rem)/1.18` | 页面主标题 |
| `text-h2` | `clamp(1.5rem, 2vw, 2rem)/1.3` | 区块标题 |
| `text-h3` | `1.25rem/1.45` | 卡片标题 |
| `text-body` | `1.0625rem(17px)/1.75` | 正文 |
| `text-body-sm` | `.9375rem(15px)/1.7` | 次要正文 |
| `text-caption` | `.8125rem(13px)/1.6` | 辅助说明 |
| `text-label` | `.75rem(12px)/1.4 + .14em` | 英文大写标签 |

硬性下限（V3 验收口径）：中文正文桌面 ≥16px、移动 ≥15px；辅助 ≥14/13px；按钮 ≥14px；
导航 15px（移动 13px）；英文大写标签 ≥11px；数字 ≥13px。

## 3. 表面与玻璃

- 卡片：`linear-gradient(145deg, surface .82, surface .58)` + 1px 白 70% 边框 +
  `inset 0 1px 0 rgba(255,255,255,.85)` + `0 18px 50px rgba(0,0,0,.08)`，圆角 28（大卡）/18（内层）。
- 玻璃：`--glass-bg 255 / .62`、`--glass-blur 20px`、`--glass-sheen .9`；头部与主题面板共用。
- 按钮：主按钮黑底白字 `rounded-pill` 高 44–48；hover `translateY(-1px)` + 阴影增强；active `scale(.985)`；
  `focus-visible` 2px 外环（accent 72%）。

## 4. 布局

- 内容最大宽 1560px；页面左右 padding 16/24px；页面切换动画 190ms（`page-enter`）。
- 练习页：主卡 + 320px 右栏（本周主题 / 连续打卡 / 近 7 天表达）。
- 知识库：三栏 `248px | 1fr | 300px`，概念行单列整行（左分类+掌握度 / 中标题 21px+两行定义 / 右来源+进度+箭头），行高 ≥104px。
- 模拟：场景卡整行（左序号+模式 / 中标题+面试官+描述+3 个问题 chip / 右题数+开始），卡高 ≥172px；右栏 330px，1280px 以下下沉。
- 个人资料：左 头像+徽章，右 基本信息 + 学习设置；头像为 320×320 方形裁切。

## 5. 主题面板（V3 重做）

- 宽 440px、最大高 `min(760px, 78dvh)`；单列行高 56–64，48×48 缩略图，名称 15px + 说明 13px + 勾选。
- 交互：打开后焦点进第一项；选择后**面板不关闭**；滚轮切换（280ms 节流）、↑↓ 循环、Enter 选中、Esc 关闭并回焦触发按钮。
- 状态播报：`aria-live="polite"`「已切换到 竹影」；当前项左侧 2px accent 指示条 + 浅底。
- 移动端（<1280px）改为贴底抽屉（左右 8px、最大高 82dvh），不启用滚轮切换。
- 清除自定义底图需在面板内二次确认。

## 6. 交互反馈

- 提交态：`SubmitButton` / `ProfileSaveButton`（`useFormStatus`）→ disabled + `aria-busy` + spinner + 进行中文案。
- 结果反馈：sonner toast（资料已保存 / 学习设置已保存 / 头像错误），页面内另有 `role="status"` 提示条。
- 骨架屏：`app/(app)/loading.tsx` 与 practice / knowledge / leaderboard / vocabulary 各自 `loading.tsx`，扫光 1.5s。
- 错误与空态：`app/(app)/error.tsx`（重试 / 回到今日）、`app/not-found.tsx`（404 回今日或首页）、各页空态一句解释 + CTA。
- 动效：只做 150–220ms 位移/透明度；`prefers-reduced-motion` 下关闭位移，仅保留透明度。

## 7. 页面清单（18 条路由）

`/`、`/login`、`/register`、`/practice`、`/training`、`/training/[conceptId]`、`/training/topic`、
`/simulation`、`/simulation/[sessionId]`、`/english`、`/english/vocabulary`、`/english/shadowing`、
`/knowledge`、`/knowledge/[slug]`、`/knowledge/new`、`/knowledge/import`、`/knowledge/notes/[id]`、
`/leaderboard`、`/profile`、`/onboarding`、`/sessions/[id]`、`/dashboard`（旧入口）、404。

## 8. 不要做的事

- 不用装饰性大球、大圆环、霓虹发光、紫渐变（V3 已从落地页与练习页移除）。
- 不在 UI 里出现「陈屿」「第 49 周」「第 12 次」这类写死的演示数字。
- 不把 440 位演示学员混进真实排行榜；演示数据必须显式标注。
- 不在客户端代码里出现 `AUTH_SECRET`、AI Key、数据库路径。
