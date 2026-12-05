# 论衡 V3 改造提示词

> 版本：V3.0  
> 适用项目：`D:\传智杯国赛项目`  
> 当前状态：V2 已可运行；本文件是第三轮改造的唯一执行依据。  
> 执行者：DeepSeek Harness（DSH）  
> 用户目标：按下面 10 条把 V2 改到可路演、可提交、可 Docker 实跑的 V3；不要重写项目。

---

## §0 执行契约（先读这一节）

### 0.1 你的角色

你是这个项目的**接手工程师**，不是重新生成项目的人。

你要在现有代码上做增量改造：

- 保留现有路由、数据模型、核心训练闭环、AI mock/真实模型双模式；
- 保留 `middleware.ts` 中已经修好的“陈旧 Cookie 不再造成登录死循环”的逻辑；
- 不删除现有页面，不换框架，不重做数据库；
- 不把“改造”做成“新建一个 parallel 项目”。

### 0.2 开工前必须读

按顺序读，不要只读本文件：

1. `AGENTS.md`（如果存在）
2. `README.md`
3. `docs/` 下已有文档
4. `DeepSeek_Harness_V2_改造提示词.md`
5. `package.json`、`prisma/schema.prisma`
6. `Dockerfile`、`docker-compose.yml`、`.dockerignore`
7. `app/layout.tsx`、`app/globals.css`、`tailwind.config.ts`
8. `lib/theme/themes.ts`、`components/theme/theme-switcher.tsx`、`components/theme/theme-provider.tsx`
9. `components/auth/auth-shell.tsx`、`app/(auth)/login/page.tsx`、`app/(auth)/register/page.tsx`
10. `app/page.tsx`
11. `components/shell/app-header.tsx`、`components/shell/nav-config.ts`
12. `app/(app)/practice/page.tsx`、`app/(app)/profile/page.tsx`、`features/profile/actions.ts`
13. `features/auth/actions.ts`、`prisma/seed.ts`
14. `refs/ui/README.md` 与 `refs/ui/` 的 10 张参考图（只作视觉参考，不照抄图面错误）

### 0.3 开工前必须跑

```powershell
cd D:\传智杯国赛项目
pnpm install
pnpm typecheck
pnpm lint
pnpm test
```

然后启动现有项目，亲自打开以下页面并截图到 `shots/v3-before/`：

- `/`
- `/login`
- `/practice`
- `/training`
- `/simulation`
- `/english/vocabulary`
- `/knowledge`
- `/leaderboard`
- `/profile`

如果 3000 端口已有旧进程：

- 先确认它是不是本项目的 `next start`；
- 是则停掉再启动，不要杀无关进程；
- 启动命令优先用 `pnpm dev` 或 `pnpm start`，以实际可用为准；
- 记录使用的命令和进程。

### 0.4 第一份产出：`docs/V2_AUDIT.md`

**在改任何代码之前**写 `docs/V2_AUDIT.md`，至少包含：

| 编号 | 问题 | 证据（文件:行/截图） | V3 目标 | 验收方式 |
|---|---|---|---|---|
| A1 | Docker 未实跑 | `docker --version` 失败；无 Docker CLI | 真实安装、构建、启动、健康检查 | `docker compose ps` + 浏览器 |
| A2 | 全站字号偏小 | 大量 `text-[9px]/[10px]/[10.5px]/[11px]` | 统一放大，中文不低于 13px | 截图 + grep |
| A3 | 登录/落地页焦点分散 | `app/page.tsx:101-153` 演示卡；`auth-shell.tsx:19-30` 大圆环 | 删除假数据卡、登录页单焦点 | 截图 |
| A4 | 深色主题背景抢戏 | `globals.css:605-633` 图片 0.94 不透明 | 压暗、加 veil、内容底板 | 深色三主题截图 |
| A5 | 演示账号不直接进入 | `app/page.tsx:90-92` 是 `<Link href="/login">` | 直接 POST demoLoginAction | 点击后到 `/practice` |
| A6 | 默认主题偏米黄 | `themes.ts:31-38` `mono` 为 `#E8E4DB` | 纯白 + 黑字 | 默认首屏截图 |
| A7 | 导航叫“练习”、有第 49 周 | `nav-config.ts:19`；`practice/page.tsx:101` | 改“今日”、删周数 | 截图 + grep |
| A8 | 头像不可自定义 | `profile/page.tsx:76-81` 静态相机 | 上传/预览/保存/移除 | 刷新后仍在 |
| A9 | 主题面板三列、无滚轮 | `theme-switcher.tsx:127-144` | 单列全宽 + 滚轮切换 | 路演操作 |
| A10 | 交互反馈弱 | 无统一 pending/toast/focus | 统一反馈系统 | 手动 + Playwright |

再补一节“新用户数据审计”，逐页记录哪些数字是**演示数据/全局内容/用户数据**，哪些必须归零。

### 0.5 不允许做的事

- 不允许问用户“要不要我继续”；直接做。
- 不允许把“未跑通”写成“已完成”。
- 不允许用 `mock` 截图冒充 Docker 实跑。
- 不允许把 440 个演示用户直接当真实排行榜数据。
- 不允许删除 `middleware.ts` 的登录死循环修复。
- 不允许把 `/practice`、`/training`、`/simulation` 等现有路由改名到不兼容。
- 不允许把核心训练流程改成另一个产品。
- 不允许在客户端暴露 `AUTH_SECRET`、模型 Key、数据库路径。
- 不允许为了“看起来高级”引入紫色渐变、霓虹、3D 球体、玻璃拟态堆叠。

### 0.6 Git 纪律

```powershell
git status
git add -A
git commit -m "chore: baseline before v3"
```

之后每个里程碑至少一次 commit；不要最后一次性提交。  
如果工作区有用户未提交改动，先保留，不要 `git reset --hard`。

---

## §1 十项任务总览

| # | 任务 | 结果 |
|---|---|---|
| 1 | Docker 实跑 | Docker Desktop 安装、镜像构建、compose 启动、健康检查、截图、文档 |
| 2 | 字号整体放大 | 建立字号 token；中文正文 ≥16px，辅助 ≥13px，标签 ≥12px |
| 3 | 登录/落地页重构 | 删除假练习卡；重写主副标题；登录页单焦点 |
| 4 | 深色主题降噪 | 图片透明度/遮罩/内容底板/对比度全部调整 |
| 5 | 演示账号直进 | 一键 POST 登录；昵称“演示账号01” |
| 6 | 默认纯白主题 | `mono` 改为纯白 + 黑字；系统浅色感 |
| 7 | 导航与今日页 | “练习”→“今日”；删除“第 49 周” |
| 8 | 个人资料完善 | 头像上传、预览、保存、移除、持久化 |
| 9 | 主题面板 | 单列全宽；滚轮切换；键盘可用；路演友好 |
| 10 | 交互反馈 | hover/press/loading/toast/skeleton/focus/reduced-motion |

---

## §2 现状与必须修的代码点

以下不是建议，是审计时至少覆盖的点。

### 2.1 视觉与字号

- `app/globals.css:24-57` 的 `mono` 仍是 `--canvas-rgb: 229 228 225`，卡片、边框、accent 都偏米黄。
- `app/globals.css:605-633`：
  - `.theme-photo { opacity: 0.94; }`
  - 亮色 `.theme-veil` 为 0.48/0.28/0.56；
  - 暗色 `.theme-veil` 为 0.64/0.48/0.72；
  - 深色底图仍然清楚，文字区没有足够底板。
- 全站大量 `text-[9px]`、`text-[10px]`、`text-[10.5px]`、`text-[11px]`，特别是：
  - `components/auth/auth-shell.tsx`
  - `components/theme/theme-switcher.tsx`
  - `app/page.tsx`
  - `app/(app)/practice/page.tsx`
  - `app/(app)/leaderboard/page.tsx`
  - `app/(app)/knowledge/page.tsx`

### 2.2 落地页与登录页

- `app/page.tsx:101-153` 右侧是“TODAY'S PRACTICE / 今天 / 第 12 次 / 程序正义 / 82 分”的假练习卡；`:149-152` 还有“NEXT / 下次只改一件事”浮层。用户明确要求删除这个板块。
- `app/page.tsx:90-92` 的“进入演示账号”是 `<Link href="/login">`，点击只会去登录页，不会进入 Demo。
- `components/auth/auth-shell.tsx:19-30` 左侧有三个大圆环/光斑；`:62-67` 底部还有“演示数据 DEMO DATA”；`:83` 文案“演示账号「陈屿」已练 12 天、128 个概念”。
- `app/(auth)/login/page.tsx:14-18` 标题“继续把话说清楚。”副标题“今天只练 15 分钟。读一个概念，合上笔记，用自己的话讲一遍。”——文案本身不差，但没有说明“论衡是什么、登录后做什么”，且与左侧大装饰抢焦点。

### 2.3 主题

- `lib/theme/themes.ts:29-136` 有 10 套主题：
  - `mono` 名“墨白”，默认，`#E8E4DB` / `#26231F`；
  - `warm` 暖砂；
  - `cool` 冷月；
  - `bamboo` 竹影（dark）；
  - `mist` 疏雨；
  - `cinnabar` 朱砂；
  - `forest` 空山（dark）；
  - `mountain` 远山（dark）；
  - `blossom` 花窗；
  - `clear` 素玻（upload）。
- `components/theme/theme-switcher.tsx:127-144` 基础主题和底图都用 `grid grid-cols-3`；`:211-233` 的 `ThemeCard` 是小卡片，没有完整描述，也没有滚轮。
- 主题切换在 `components/shell/app-header.tsx:56-66`，紧跟连续天数 pill，位置正确，不要移走。

### 2.4 导航与今日页

- `components/shell/nav-config.ts:19` 第一项 label 是“练习”，href 是 `/practice`。
- `app/(app)/practice/page.tsx:100-102` 顶部输出：
  `WEEKDAYS[now.getDay()] · MM/DD · 第 {isoWeek(now)} 周`
  需要删掉“第 49 周”，保留“星期 · 月/日”。

### 2.5 演示账号

- `features/auth/actions.ts:57-86` 的 `demoLoginAction` 已能创建/登录 Demo 并 redirect `/practice`；
- 问题在入口：落地页用了 `/login` 链接；
- `prisma/seed.ts` 与 `features/auth/actions.ts:63` 的 Demo 名称是“陈屿”；
- 演示账号数据：streak 12、longestStreak 21、weeklyScore 812、level 7；这些数据只属于 Demo，不能出现在普通新用户页面。

### 2.6 个人资料

- `app/(app)/profile/page.tsx:76-81` 只有装饰相机图标；
- `features/profile/actions.ts:9-17` 的 `profileSchema` 没有头像字段；
- `components/ui/avatar.tsx` 支持 `src`，但没有上传链路；
- 基础资料/学习设置表单已有，不要推倒重来，补头像与反馈即可。

### 2.7 Docker

- `Dockerfile` 存在：node:22-bookworm-slim，多阶段，`pnpm install --frozen-lockfile`、`prisma generate`、`next build`、runner `prisma db push` + `pnpm start`。
- `docker-compose.yml` 存在：端口 3000、`env_file: .env`、`DATABASE_URL=file:/app/data/app.db`、volume `lunheng-data:/app/data`、healthcheck `/login`。
- `.dockerignore` 存在。
- 但本机 `docker` 命令不存在；Docker Desktop 只下载了安装程序，未安装；项目从未实跑过容器。
- 不要假设 `docker compose` 可用；必须完成安装/启动/验证。

---

## §3 V3 视觉系统：Skeuomorphic Glass

### 3.1 设计方向

不是“把卡片换成毛玻璃”这么简单。V3 的视觉是：

> **安静的物理材料 + 真实的光线 + 克制的层级。**

关键词：

- 玻璃有厚度：内高光、外阴影、细边框；
- 背景有空间：轻微渐变、柔和光斑、极细颗粒；
- 内容有层级：标题、正文、辅助信息三层，不靠颜色堆叠；
- 动效有重量：按压下沉、面板浮起、切换交叉淡入；
- 默认是纯白系统浅色，不是米黄复古纸。

禁止：

- 紫色/蓝紫渐变；
- 霓虹发光；
- 大球体、大圆环、无意义 3D；
- 每张卡都强模糊 + 强阴影；
- 低对比灰字；
- 用装饰遮住内容。

### 3.2 默认主题“纯白”

保留主题 id `mono`（避免旧 Cookie 失效），但显示名改为：

- 中文：**纯白**
- 英文：**PURE WHITE**
- note：默认。纯白底、黑字，接近系统浅色外观。

`mono` 的 token 改为：

```css
html[data-theme="mono"] {
  --canvas-rgb: 255 255 255;
  --canvas-deep-rgb: 250 250 249;
  --surface-rgb: 255 255 255;
  --surface-strong-rgb: 255 255 255;
  --ink-rgb: 17 17 17;
  --ink-soft-rgb: 48 48 48;
  --muted-rgb: 104 104 104;
  --muted-2-rgb: 142 142 142;
  --line-rgb: 226 226 223;
  --accent-rgb: 34 34 34;
  --accent-deep-rgb: 0 0 0;
  --sage-rgb: 64 110 92;
  --danger-rgb: 176 66 52;
  --action-rgb: 17 17 17;
  --action-text-rgb: 255 255 255;
  --on-accent-rgb: 255 255 255;
  --glass-border-rgb: 255 255 255;
  --glass-border-alpha: 0.72;
  --glass-highlight-rgb: 255 255 255;
  --glass-highlight-alpha: 0.9;
  --surface-a1: 0.78;
  --surface-a2: 0.56;
  --glass-blur: 20px;
  --shadow-rgb: 0 0 0;
  --shadow-alpha: 0.08;
  --track-rgb: 235 235 232;
  --radius-card: 28px;
  --radius-inner: 18px;
}
```

同时：

- `app/layout.tsx` 的 `themeColor` 改 `#FFFFFF`；
- `themes.ts` 的 `mono` 改 `name: "纯白"`、`en: "PURE WHITE"`、`accent: "#222222"`、`swatch: ["#FFFFFF", "#111111"]`、`note: "默认。纯白底、黑字，接近系统浅色外观。"`；
- 默认仍是 `DEFAULT_THEME = "mono"`；
- 老用户 Cookie 里 `mono` 保持有效，不做迁移；
- 页面背景不要再用 `#F2EBDD` 之类的米黄作为默认。

### 3.3 玻璃材质 token

在 `globals.css` 里补一组通用变量，供卡片/面板/按钮共用：

```css
--glass-bg: 255 255 255;
--glass-bg-alpha: 0.62;
--glass-border-alpha: 0.72;
--glass-blur: 20px;
--glass-sheen: 255 255 255;
--glass-shadow: 0 1px 0 rgb(255 255 255 / 0.9) inset,
                0 18px 50px rgb(0 0 0 / 0.08);
```

卡片规则：

- 背景：`linear-gradient(145deg, rgb(var(--surface-rgb) / 0.82), rgb(var(--surface-rgb) / 0.58))`；
- `backdrop-filter: blur(var(--glass-blur)) saturate(1.05)`；
- 边框：`1px solid rgb(255 255 255 / 0.7)`；
- 内高光：`box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.85)`；
- 外阴影：`0 18px 50px rgb(0 0 0 / 0.08)`；
- 圆角：外层 28px，内层 18px；
- 纯白主题下不要用“几乎看不见的白卡”；靠边框和阴影分层，背景可用 `#FAFAF9` 的极浅灰。

按钮：

- 主按钮：黑底白字，`rounded-pill`，高度 44–48；
- 次按钮：白底/玻璃，细边框；
- hover：`translateY(-1px)` + 阴影加深；
- active：`scale(.985)` + 阴影收敛；
- focus-visible：2px 黑色/白色外环，不能只靠颜色。

### 3.4 字号系统（重点）

用户明确说“所有文字放大一些，很多副标题、引导语非常小”。

在 `tailwind.config.ts` 增加字号 token（名字可调整，但必须落地）：

```ts
fontSize: {
  "display": ["clamp(2.75rem, 5vw, 4.5rem)", { lineHeight: "1.06", letterSpacing: "-0.02em" }],
  "h1": ["clamp(2rem, 3.4vw, 3rem)", { lineHeight: "1.18", letterSpacing: "-0.01em" }],
  "h2": ["clamp(1.5rem, 2vw, 2rem)", { lineHeight: "1.3" }],
  "h3": ["1.25rem", { lineHeight: "1.45" }],
  "body": ["1.0625rem", { lineHeight: "1.75" }],
  "body-sm": ["0.9375rem", { lineHeight: "1.7" }],
  "caption": ["0.8125rem", { lineHeight: "1.6" }],
  "label": ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.14em" }],
}
```

硬性下限：

| 用途 | 桌面 | 移动 |
|---|---|---|
| 中文正文 | ≥16px | ≥15px |
| 中文辅助/说明 | ≥14px | ≥13px |
| 按钮文字 | ≥14px | ≥14px |
| 导航 | ≥14px | ≥13px |
| 英文大写小标签 | ≥11px | ≥11px |
| 数字/统计 | ≥13px | ≥12px |

要求：

- 全站搜索 `text-[9px]`、`text-[10px]`、`text-[10.5px]`、`text-[11px]`，逐个替换为 token 或至少 12–13px；
- 中文辅助文案不得低于 13px；
- 标题不要靠“字号巨大”制造层级，靠字重、留白、行高；
- 正文行高 1.7–1.8；段落最大宽度 66–72ch；
- 卡片内说明文字与标题至少差 4px；
- 移动端不出现文字溢出、按钮换行挤压、标签竖排。

### 3.5 页面级视觉

- 顶栏保留悬浮玻璃条，但高度 64–72；
- 主内容最大宽度 1440–1520，左右留白足够；
- 卡片间距 16–24，不要密密麻麻；
- 练习首页的主卡与侧栏比例保持，但侧栏文字放大；
- 报告页、模拟页的三栏可以保留；本次只要求“模拟”和“知识库”的主内容卡片改单列（见 §5.4）；
- 空状态、错误状态、加载状态都要有明确视觉，不要只留白。

---

## §4 主题系统 V3

### 4.1 主题清单与命名

10 套主题，顺序固定：

| id | 名称 | 英文 | tone | 说明 |
|---|---|---|---|---|
| `mono` | 纯白 | PURE WHITE | light | 默认，纯白 + 黑字 |
| `warm` | 暖砂 | WARM SAND | light | 陶土暖砂，低饱和 |
| `cool` | 冷月 | COOL MOON | light | 青灰月光，冷静 |
| `bamboo` | 竹影 | BAMBOO SHADE | dark | 深青竹影，金色微光 |
| `mist` | 疏雨 | SPARSE RAIN | light | 雨后白花，浅青留白 |
| `cinnabar` | 朱砂 | CINNABAR | light | 水墨灰墙，一点朱砂 |
| `forest` | 空山 | EMPTY MOUNTAIN | dark | 夜雨空山，白花微亮 |
| `mountain` | 远山 | DISTANT RIDGE | dark | 青绿山峦，金蝶远行 |
| `blossom` | 花窗 | BLOSSOM WINDOW | light | 窗外粉樱，青瓷一盏 |
| `clear` | 素玻 | CLEAR GLASS | light | 百搭玻璃，可上传底图 |

不要在 UI 里出现 `mono`、`bamboo` 这类 id；显示中文名 + 英文小标签。

### 4.2 深色主题降噪（竹影/空山/远山）

深色底图必须“退到环境层”，不能和内容抢：

- `.theme-photo` 的 `opacity` 从统一 0.94 改为按主题变量：
  - 亮色底图：`0.62–0.72`；
  - 深色底图：`0.30–0.38`；
- 深色底图加 `filter: saturate(0.78) brightness(0.68) contrast(0.96)`；
- `.theme-veil` 深色遮罩改为：
  - 顶部 `rgb(var(--canvas-rgb) / 0.76)`
  - 中部 `rgb(var(--canvas-rgb) / 0.62)`
  - 底部 `rgb(var(--canvas-rgb) / 0.86)`
- 再叠一层从左上到右下的暗角：
  `radial-gradient(1200px 700px at 70% 20%, transparent, rgb(0 0 0 / 0.25))`；
- 深色主题内容卡：
  - 背景 `rgb(255 255 255 / 0.08)` 到 `0.12`；
  - 边框 `rgb(255 255 255 / 0.14)`；
  - 文字主色 `#F4F1EA`，辅助 `#C9C4BA`；
  - 不要用纯黑卡片；
- 暗色主题下，正文区域必须有“内容底板”（可以是整页半透明面板或每段卡片），不能直接压在花枝/竹叶上；
- 三个深色主题分别截图（1440×900 + 390×844），必须能一眼读清标题/正文/按钮。

### 4.3 主题面板改为单列全宽

修改 `components/theme/theme-switcher.tsx`：

- 面板宽度 420–460；
- 基础主题和底图主题不再 `grid-cols-3`；
- 每一项是**整行按钮**：

```
[48×48 色板/缩略图] 名称（15px）         [✓]
                    一句说明（13px）
```

- 分组：
  - 基础：纯白 / 暖砂 / 冷月
  - 底图：竹影 / 疏雨 / 朱砂 / 空山 / 远山 / 花窗
  - 自定义：素玻 + 上传底图
- 当前项：左侧 2px 黑/白指示条 + 浅色底 + 勾选；
- hover：整行轻微上浮/背景变亮；
- 行高 56–64，面板最大高度 `min(78dvh, 760px)`；
- 面板内部可滚动，但 10 项在 900px 高度下应尽量一屏放下；
- 关闭方式：X、Esc、点击外部；
- 选择主题后**面板保持打开**（方便路演连续切换），底部提供“完成”按钮；
- 面板打开时焦点进入第一项，Esc 关闭后焦点回到触发按钮。

### 4.4 鼠标滚轮切换

用户明确要求“鼠标滚轮可以滑动切换，方便路演视频展示”。

实现要求：

- 面板打开时，在面板区域监听 `wheel`，`{ passive: false }`；
- `deltaY > 0` 下一套，`deltaY < 0` 上一套；
- 260–300ms 节流，避免一次滚动跳多套；
- 循环切换（最后一套继续向下回到第一套）；
- 切换时立即应用主题（live preview），不关闭面板；
- 在面板底部显示提示：“滚轮切换 · ↑↓ 键选择 · Esc 关闭”；
- 键盘 `ArrowDown/ArrowUp` 同样循环，`Enter` 选中；
- 如果面板内容需要滚动（小屏），不要拦截滚轮，先保证可滚动；仅在“内容已完整展示”时接管滚轮；
- 移动端不启用滚轮，保留点击；
- 切换时 `aria-live="polite"` 播报“已切换到 竹影”，不要只靠视觉；
- 不要在输入框、上传控件上触发主题切换。

### 4.5 跟随时间与随机

保留 V2 已有逻辑：

- `autoThemeForHour`：05–11 疏雨、11–17 纯白、17–21 暖砂、21–05 竹影；
- `random`：每次刷新随机，不写回偏好；
- 必须避免 hydration mismatch：随机只在客户端挂载后执行，服务端首屏用固定主题；
- 模式切换后要有 toast/状态提示，不要静默。

### 4.6 上传底图

- 保留现有 `uploadBackground` 的 IndexedDB 本机存储；
- 限制：JPG/PNG/WebP，≤8MB，长边压到 2560；
- 上传后自动切到 `clear`；
- 提供“更换底图”“清除底图”；
- 预览缩略图；
- 错误文案清晰（格式不支持、太大、读取失败）；
- 不上传服务器、不入库、不写日志；
- 面板里说明“只存在本机，不上传”。

---

## §5 登录页与落地页重构

### 5.1 落地页 `/`：删除假练习卡

删除：

- `app/page.tsx:101-153` 的整个 “TODAY'S PRACTICE” 卡；
- `:149-152` 的 “NEXT / 下次只改一件事” 浮层；
- 与之配套的无意义大圆环/光斑（`:102-104`）如果只服务这张卡，也删掉或降为极淡背景。

不要用另一张假数据卡替代。  
右侧可以改为“读 → 讲 → 复盘”的三层玻璃步骤卡，但不能出现“第 12 次 / 82 分 / 陈屿 / 128 个概念已学”等用户数据。

### 5.2 落地页文案（必须让人一眼知道产品）

推荐直接采用：

- Eyebrow：`AI 逻辑表达训练场`
- H1：`每天 15 分钟，练会把话说清楚。`
- 副标题：`读一个严谨概念，合上笔记，用自己的话讲 3–5 分钟。论衡用 AI 逐句指出停顿、口头禅和逻辑漏洞，再给你一版更清楚的表达。`
- 主 CTA：`开始今天的 15 分钟` → `/register`
- 次 CTA：`直接体验演示账号` → 直接提交 `demoLoginAction`
- 信任行：`无需信用卡 · 录音默认不落盘 · 零密钥也能完整演示`

如果保留“不是多练，而是练对。”，只能作为 H1 上方的短句，不能替代“产品是什么”的主标题；主标题必须出现“15 分钟 / 说清楚 / 表达训练”中的至少两个信息。

页面结构建议：

1. 顶栏：Logo、`怎么练`、`四种练法`、`为什么是论衡`、`登录`、`免费开始`
2. Hero：左文案 + 右“读/讲/复盘”三层玻璃步骤（无假分数）
3. 内容库数据条：128 概念 / 24 精讲 / 8 场景 / 100 词，标注“官方内容库”，不要暗示是用户成绩；移到 Hero 下方，不要抢首屏
4. 怎么练：三步
5. 四种练法
6. 为什么是论衡 / 零密钥演示
7. Footer

### 5.3 登录页 `/login`：单焦点

删除：

- `components/auth/auth-shell.tsx:19-30` 的大圆环、光斑、玻璃球；
- 左侧整块营销 aside（桌面端也不要）；
- 底部“演示数据 DEMO DATA”；
- “陈屿已练 12 天、128 个概念”的演示文案；
- 任何与登录无关的装饰性数据。

改为：

- 全屏主题背景 + 一层可读遮罩；
- 页面中央一张 420–460px 的玻璃卡；
- 卡内从上到下：Logo → 标题 → 副标题 → 表单 → 主按钮 → 次要入口 → 演示账号；
- 页面其他位置只保留“回到首页”和必要的隐私说明；
- 移动端卡片接近全宽，上下留白；
- 背景图不能压过表单；深色主题下表单卡必须有足够不透明度和边框。

文案：

- 标题：`登录论衡`
- 副标题：`继续你的表达训练。每天 15 分钟，读一个概念，脱稿讲 3–5 分钟。`
- 主按钮：`登录`
- 底部：`还没有账号？免费开始`
- 演示区：`没有账号？直接体验演示账号` + `演示账号01 已准备完整训练数据，可浏览全部页面。`

注册页同理：

- 标题：`开始第一次训练`
- 副标题：`先定一个目标。论衡每天只让你练一件事：读一个概念，把它讲清楚。`
- 不要放大段营销文案。

### 5.4 模拟与知识库主内容改单列

用户明确要求“主内容区的卡片改为横向一条一条的上下纵向排布（单列全宽布局）”。

#### 模拟页 `/simulation`

- `app/(app)/simulation/page.tsx:54` 的 `md:grid-cols-2` 改为单列；
- 每个场景卡整行全宽，内部重排：
  - 左侧：序号 + 场景名 + 面试官/岗位/难度；
  - 中间：一句场景描述 + 3 个问题 chips；
  - 右侧：题数/压力标签 + “以这个场景开始”按钮；
- 卡片高度 150–190，不要做成两列小卡；
- 右侧“怎么练/最近一次”可以保留为辅助栏，但在 1280 以下移到主内容下方；
- 单列后减少视觉噪音，不能只是把两列拉宽。

#### 知识库 `/knowledge`

- `app/(app)/knowledge/page.tsx:165` 的 `md:grid-cols-2` 改为单列；
- 每个概念是一行：
  - 左：分类标签 + 掌握度；
  - 中：概念名（20–22px）+ 一句定义（15px，2 行截断）；
  - 右：进度条/百分比 + 箭头；
- 行高 92–112；
- 左侧分类栏、右侧图谱/待复习保留为辅助栏；
- 128 是“官方概念库”总量，不是新用户已学数量；新用户显示“已内化 0 / 待复习 0”，不要显示“本周新增 9”。

### 5.5 登录/落地页验收

- 1440×900 首屏只有一个主 CTA、一个次 CTA；
- 没有“TODAY'S PRACTICE”假卡；
- 没有“82 分 / 第 12 次 / 陈屿 / 已练 12 天”；
- 首屏文案能回答“这是什么、怎么练、多久”；
- 登录页表单是视觉中心，背景不抢；
- 390×844 不溢出、不遮挡。

---

## §6 演示账号：直接进入 + 改名

### 6.1 入口修复

新增一个客户端组件（例如 `components/auth/demo-login-button.tsx`）：

- 使用 `<form action={demoLoginAction}>`；
- 使用 `useFormStatus()` 显示 pending；
- 按钮文案：“直接体验演示账号” / pending 时“正在进入演示…";
- 失败时 toast.error，不要静默跳登录；
- 不嵌套在登录表单里，避免表单嵌套。

替换：

- `app/page.tsx:90-92` 的 `<Link href="/login">` → 该组件；
- `components/auth/auth-shell.tsx:95-102` 保留/复用同一组件；
- 任何其他“演示账号”入口都检查，不允许再指向 `/login`。

### 6.2 改名

全站把 Demo 用户显示名从“陈屿”改为“演示账号01”：

- `prisma/seed.ts` Demo 数据；
- `features/auth/actions.ts:63` 创建 Demo 时的 `name`；
- `components/auth/auth-shell.tsx:83` 文案；
- 落地页/个人资料/排行榜/任何出现“陈屿”的地方；
- 邮箱仍用 `demo@lunheng.app`，密码仍用 `Lunheng2026!`，不要改登录凭据。

`demoLoginAction` 对已存在 Demo 做一次更新：

```ts
if (user.name !== "演示账号01") {
  user = await prisma.user.update({
    where: { id: user.id },
    data: { name: "演示账号01", isDemo: true },
  });
}
```

注意：普通新用户不能因为登录 Demo 而被改名；只改 `isDemo` 用户。

### 6.3 验收

- 未登录点击“直接体验演示账号” → 直接 `/practice`，不经过 `/login`；
- 登录页点击演示按钮 → 直接 `/practice`；
- 顶栏/个人资料显示“演示账号01”；
- Demo 数据仍是 12 天/812 分/128 概念（仅 Demo）；
- 普通注册用户看不到 Demo 数据；
- 网络慢时按钮有 pending，不重复提交。

---

## §7 导航“今日”与练习页顶部

### 7.1 导航

`components/shell/nav-config.ts:19`：

```ts
{ href: "/practice", label: "今日", icon: Compass, desc: "今天只练 15 分钟" }
```

- 路由仍是 `/practice`，不要改；
- 所有出现“练习”作为导航名的地方同步；
- 页面内标题可以保留“今日练习”/“今天这一次”，不要和导航冲突；
- 移动端 tab 同样显示“今日”。

### 7.2 删除“第 49 周”

`app/(app)/practice/page.tsx:100-102` 改为：

```tsx
<p className="label-caps">
  {WEEKDAYS[now.getDay()]} · {String(now.getMonth() + 1).padStart(2, "0")}/{String(now.getDate()).padStart(2, "0")}
</p>
```

- 不显示 ISO 周数；
- 不再引入 `isoWeek`（如果只此处使用，删 import）；
- 保留问候语“下午好，演示账号01。今天只练这 15 分钟。”；
- 顶部右侧“今日 15 分钟 / 连续 X 天”保留。

---

## §8 个人资料与自定义头像

### 8.1 数据模型

`prisma/schema.prisma` 的 `User` 增加：

```prisma
avatarUrl String?
```

- 不删除现有 `avatarSeed`；
- 使用 `prisma db push` 同步 SQLite（当前项目使用 db push，不强行引入迁移历史）；
- 头像用 **base64 data URL** 存 DB，避免 Docker 文件系统/volume 额外依赖；
- 限制：`data:image/(jpeg|png|webp);base64,`，解码后 ≤ 120KB；客户端先压到 320×320，JPEG/WebP 质量 0.82；
- 不要存外部 URL，不要存 SVG（XSS 风险）。

### 8.2 上传交互

`app/(app)/profile/page.tsx`：

- 头像区域可点击；
- 相机按钮打开文件选择；
- 选择后本地预览（object URL），显示“保存后生效”；
- 支持“移除头像”；
- 保存时和基础资料一起提交；
- 提交中禁用按钮，显示 spinner；
- 成功 toast“资料已保存”，失败 toast“头像格式不支持/文件过大”；
- 刷新后头像仍在；
- 键盘可操作，`aria-label="更换头像"`；
- 头像裁剪：居中方形裁切，不拉伸。

### 8.3 Action

`features/profile/actions.ts`：

- `profileSchema` 增加 `avatarUrl` 可选字段；
- 校验 data URL 前缀和长度；
- `updateProfileAction` 更新 `avatarUrl`；
- 空字符串表示移除 → 存 `null`；
- `revalidatePath("/profile")` 和必要页面；
- 不要在这里处理文件系统。

### 8.4 Avatar 组件

`components/ui/avatar.tsx`：

- 有 `src` 时渲染图片；
- 无 `src` 时用姓名首字 + 稳定渐变；
- 删除“陈屿”专属配色分支；
- 图片加载失败回退首字；
- 尺寸变体不破坏现有调用。

### 8.5 基础功能

用户说“一些基础功能未完善”，至少检查：

- 昵称、性别/年级、城市、学校/专业、简介可编辑；
- 保存后有明确成功/失败反馈；
- 表单校验错误显示在字段旁，不只 redirect；
- 每日目标/提醒时间已有自定义（V2 已做），确认可用；
- 隐私开关、导出、注销入口不误导；
- 没有“演示账号”文案出现在普通用户资料页。

---

## §9 交互反馈系统

参考大厂（Linear / Notion / Vercel / Arc）的克制反馈，不要花哨。

### 9.1 全局

- `sonner` 已安装，`app/layout.tsx` 已挂 `<Toaster />`；统一用它；
- 成功：短句 + 可选 action；错误：说明原因 + 下一步；
- 不要 `alert()`；
- 所有异步按钮：pending + disabled + spinner + aria-busy；
- 所有表单：字段级错误 + 顶部错误摘要；
- 所有可点击卡片：hover 抬升 1px、active 下沉、focus-visible 外环；
- 页面切换：150–220ms 淡入/位移，不要全屏旋转；
- 骨架屏：练习首页、知识库、排行榜、英语词表首次加载；
- 空状态：一句解释 + 一个明确 CTA；
- 错误边界：`error.tsx` 友好文案 + 重试；
- 404：返回今日/首页；
- `prefers-reduced-motion: reduce` 时关闭位移动画，只保留透明度。

### 9.2 关键场景

- 演示登录：pending“正在进入演示…”，成功进 `/practice`，失败 toast；
- 主题切换：150ms 交叉淡入，不闪白；切换后 toast/aria-live；
- 上传底图：处理中进度/禁用，成功预览，失败说明；
- 保存资料：pending，成功 toast，失败字段提示；
- 头像上传：预览、移除、保存；
- 删除/清除：二次确认（Dialog），确认按钮红色/危险色；
- 排行榜空数据：不要假 AI 观察，显示“完成第一次训练后生成”；
- 知识库空数据：显示“官方概念库 128，已内化 0”，不要假进度；
- 英语无录音：音素/得分显示“—”，不要预置分数；
- 报告页：生成中 skeleton，失败重试，不空白。

### 9.3 可访问性

- 所有 icon-only 按钮有 `aria-label`；
- 对话框焦点陷阱 + Esc；
- 颜色对比：正文 ≥4.5:1，辅助 ≥3:1；
- 键盘可完成主题切换、登录、上传、保存；
- 不用颜色单独表达状态；
- 动态状态 `aria-live="polite"`。

---

## §10 Docker 实跑（必须真实执行）

### 10.1 先判断现状

```powershell
where.exe docker
docker --version
docker info
wsl -l -v
```

当前已知：`docker` 命令不存在，Docker Desktop 未安装，项目从未容器化运行。  
不要在未安装时直接写“Docker 已支持”。

### 10.2 安装 Docker Desktop

先找安装程序：

```powershell
$candidates = @(
  "$env:USERPROFILE\Downloads",
  "$env:USERPROFILE\Desktop",
  "C:\Users\hyh\Downloads",
  "C:\Users\hyh\Desktop"
)
Get-ChildItem -Path $candidates -Filter "Docker Desktop Installer.exe" -Recurse -ErrorAction SilentlyContinue |
  Select-Object FullName, Length, LastWriteTime
```

如果找到：

```powershell
$installer = "<上一步的 FullName>"
Start-Process -FilePath $installer -ArgumentList "install","--quiet","--accept-license" -Verb RunAs -Wait
```

如果未找到：

```powershell
winget install --id Docker.DockerDesktop -e --accept-package-agreements --accept-source-agreements
```

安装后：

```powershell
& "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

等待 60–180 秒，循环检查：

```powershell
docker version
docker info
```

如果提示 WSL2 未安装/虚拟化未开启：

```powershell
wsl --status
wsl --install
```

需要重启时，不要假装成功；记录“需要重启”并先完成所有非 Docker 改造，最后再尝试。

### 10.3 如果 Windows 管理员/UAC 无法完成

用户已离开电脑，UAC 可能无人点击。按顺序尝试：

1. 以当前用户运行安装器（可能仍弹 UAC）：记录结果；
2. 如果 WSL2 已存在，改用 WSL 内的 Docker Engine：
   ```powershell
   wsl -l -v
   wsl -d Ubuntu -u root -- bash -lc "apt-get update && apt-get install -y docker.io docker-compose-v2 && service docker start"
   wsl -d Ubuntu -- bash -lc "docker version && docker compose version"
   ```
3. 在 WSL 内构建/启动：
   ```powershell
   wsl -d Ubuntu -- bash -lc "cd '/mnt/d/传智杯国赛项目' && docker compose up -d --build"
   ```
4. 浏览器访问 `http://localhost:3000` 验证。

无论用哪条路径，必须是真实 Docker 引擎，不是本地 `next start` 冒充。  
如果 UAC 和 WSL 都不可用，明确记录阻塞原因，不要写“已完成”。

### 10.4 构建与启动

```powershell
cd D:\传智杯国赛项目
docker compose build --progress=plain
docker compose up -d
docker compose ps
docker compose logs --tail=120
```

要求：

- `docker compose ps` 的 app 为 `healthy`；
- `http://localhost:3000/login` 200；
- Demo 登录后 `/practice` 200；
- 容器内数据库在 `/app/data/app.db`，volume `lunheng-data` 持久化；
- `docker compose restart` 后数据还在；
- 删除容器但保留 volume 再起，数据还在；
- 不依赖宿主机的 `node_modules`/`.next`；
- 关闭宿主 `next start` 后，容器仍可访问。

### 10.5 Dockerfile / compose 必要修正

按实际错误修，不要预判性大改。重点检查：

- `Dockerfile` 是否复制了 `next.config.*`（`next start` 可能需要）；
- `runner` 是否有 `prisma` CLI（`pnpm exec prisma db push` 需要）；
- `prisma db push` 在空 volume 上能否创建库；
- 空库首次启动是否有 Demo 数据；如果没有，增加幂等 seed：
  - 只在用户数为 0 时执行 `pnpm exec prisma db seed`；
  - 或让 `demoLoginAction` 自动创建 Demo（已有逻辑），确保至少能进；
- `Dockerfile` 的 `COPY --from=builder /app/lib ./lib`、`prisma`、`scripts` 是否足够；
- `.dockerignore` 是否排除 `.env`、`data`、`node_modules`、`.next`、`shots`、`主题背景图`；
- compose 的 healthcheck 是否使用容器内 `node fetch`；
- 端口冲突：如果宿主 3000 被占用，先停旧进程，不要改 compose 端口逃避。

### 10.6 Docker 验收文档

新增 `docs/DOCKER.md`，写：

- 实际安装路径/版本；
- `docker version` 输出摘要；
- 构建命令与耗时；
- `docker compose ps` 截图/文本；
- 健康检查结果；
- 浏览器访问截图；
- volume 持久化验证；
- 遇到的错误与修复；
- 如果使用 WSL 引擎，写清与 Docker Desktop 的差异。

截图：

- `shots/v3-docker-ps.png`
- `shots/v3-docker-login.png`
- `shots/v3-docker-practice.png`

---

## §11 数据、种子与迁移

### 11.1 必须改

- `User.avatarUrl String?`；
- Demo 名称“演示账号01”；
- `mono` 主题 token/名称；
- 如有旧 `陈屿` 文案，全部替换；
- 不新增 440 个真实用户；演示数据继续 `isDemo` 隔离。

### 11.2 不允许改

- 不删除 `ConceptProgress`、`WordProgress`、`Review` 等核心表；
- 不把 SQLite 换成 Postgres；
- 不引入外部对象存储；
- 不把头像存到 `public/`（Docker 容器重建会丢）；
- 不把 128 个概念删除；它们是官方内容库；
- 不把 `middleware.ts` 改回“token 有效就跳 `/practice`”。

### 11.3 新用户数据审计（V3 必须再验一遍）

注册一个全新账号，逐页检查：

| 页面 | 新用户应显示 | 不允许出现 |
|---|---|---|
| `/practice` | 0 天、0 次、无趋势、第 0/7 或空状态 | +8%、第 12 次、第 1/7、Demo 分数 |
| `/leaderboard` | 未上榜/空榜说明 | 440 假用户、假 AI 观察、第 441 名 |
| `/knowledge` | 官方概念库 128、已内化 0、待复习 0 | 本周新增 9、已掌握 86%、程序正义图谱假数据 |
| `/english/vocabulary` | 0/组、retention 归零/—、无假柱状图 | 连续 12 天、+6%、3 个连续错 2 次、79 |
| `/english/shadowing` | 音素/得分 — | 预置 41/62/88、84/78/82 |
| `/profile` | 0 概念、0 平均分、0 徽章、头像可上传 | 128、81.4、12 天、7/24 |
| `/` | 产品介绍 + 官方内容库数字 | 陈屿/第 12 次/82 分 |
| `/login` | 登录表单 + 演示入口 | 已练 12 天/128 概念 |

Demo 账号可以保留完整数据，但必须只在 Demo 登录后出现；普通新用户不能看到。

### 11.4 排行榜 440 假用户

V2 已决定：演示数据隔离，不进入真实榜。V3 保持：

- 默认真实榜只显示真实用户；
- Demo 榜单独标注“演示数据”；
- 新用户空榜显示“完成第一次训练后上榜”；
- 不伪造“AI 观察”；
- 如果为了路演需要满榜，必须在页面显著标注“演示数据”，不能伪装真实用户；
- 不要简单把 440 删成 0 导致排行榜空白无说明。

---

## §12 组件与文件级改造清单

### 12.1 主题

- `lib/theme/themes.ts`：`mono` 改名/改色；深色主题 note 可保留；`RANDOM_POOL` 与 `DARK_THEMES` 核对。
- `app/globals.css`：`mono` token、玻璃 token、`theme-photo` / `theme-veil` 按 tone 分支、字号基础。
- `tailwind.config.ts`：字号 token、颜色变量不硬编码。
- `app/layout.tsx`：`themeColor` 纯白；Toaster 确认。
- `components/theme/theme-switcher.tsx`：单列、滚轮、键盘、分组、完成按钮。
- `components/theme/theme-provider.tsx`：随机 hydration、主题持久化、错误提示；不要破坏现有逻辑。

### 12.2 登录/落地

- `app/page.tsx`：删假卡、重写文案、演示按钮直连、数据条下移。
- `components/auth/auth-shell.tsx`：删大装饰、单卡、去 Demo 统计、改演示文案。
- `app/(auth)/login/page.tsx`、`app/(auth)/register/page.tsx`：文案。
- `features/auth/actions.ts`：Demo 名称更新；保持 redirect。
- 新增 `components/auth/demo-login-button.tsx`。

### 12.3 导航/今日

- `components/shell/nav-config.ts`：label “今日”。
- `app/(app)/practice/page.tsx`：删周数、字号。
- `components/shell/app-header.tsx`：不动主题按钮位置；字号/反馈。

### 12.4 个人资料

- `prisma/schema.prisma`：`avatarUrl`。
- `features/profile/actions.ts`：schema/更新。
- `app/(app)/profile/page.tsx`：头像上传/预览/移除/保存。
- `components/ui/avatar.tsx`：src/fallback。
- 可能新增 `features/profile/avatar-upload.tsx`（客户端）。

### 12.5 模拟/知识库

- `app/(app)/simulation/page.tsx`：单列 + 卡内重排。
- `app/(app)/knowledge/page.tsx`：单列 + 卡内重排；修“本周新增 9”。
- `features/knowledge/concept-graph.tsx`：无数据时显示空状态，不硬编码“程序正义”中心；如果保留图谱，按用户进度生成。

### 12.6 交互

- `app/layout.tsx` Toaster；
- 各表单 pending/toast；
- `app/(app)/error.tsx`、`not-found.tsx`；
- 骨架屏组件；
- 统一 `Button` loading 变体（如果已有，扩展）。

---

## §13 里程碑 M0–M6

### M0 审计与基线（0.5 天）

- 读代码、跑项目、截图 `shots/v3-before/`；
- 写 `docs/V2_AUDIT.md`；
- Git baseline commit；
- 确认 3000 端口/旧进程；
- 不修改功能。

验收：审计表覆盖 10 项 + 新用户数据；项目可运行。

### M1 视觉地基（1 天）

- 纯白 `mono`；
- 字号 token 与全站替换；
- 玻璃 token/卡片/按钮/输入；
- 深色主题 veil/photo/contrast；
- `themeColor`。

验收：默认首屏纯白；中文辅助 ≥13px；深色三主题可读；无布局溢出。

### M2 登录/落地/演示（1 天）

- 删假卡；
- 重写文案；
- 登录页单焦点；
- Demo 直连 + 改名；
- 落地页数据条下移。

验收：点击演示直接 `/practice`；首屏文案清楚；无陈屿/82 分/第 12 次。

### M3 导航/个人资料（0.5 天）

- “今日”label；
- 删“第 49 周”；
- 头像 schema/action/UI/预览/移除；
- 资料保存反馈。

验收：头像刷新后仍在；导航显示今日；无周数。

### M4 主题面板与交互（1 天）

- 单列全宽；
- 滚轮/键盘；
- 面板保持打开 + 完成；
- toast/pending/skeleton/focus/reduced motion；
- 模拟/知识库单列。

验收：滚轮连续切换 10 套；键盘可用；模拟/知识库单列；移动端不溢出。

### M5 Docker 实跑（1 天，可能需要重启/排错）

- 安装/启动 Docker；
- 构建/启动/健康检查；
- 空 volume seed；
- 持久化；
- 文档/截图。

验收：`docker compose ps` healthy；浏览器可访问；重启数据在；不依赖宿主进程。

### M6 QA 与交付（0.5 天）

- `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build`；
- Playwright 关键路径；
- 新用户全页审计；
- 深色/亮色/移动截图；
- README/CHANGELOG/DOCKER/UI 文档；
- Git 分里程碑提交。

验收：全部命令通过；截图齐全；无 TODO/占位；最终演示路径可走通。

---

## §14 验收命令与清单

### 14.1 代码

```powershell
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

要求：0 error；warning 记录但不阻塞（除非是 hydration/accessibility）。

### 14.2 字号

```powershell
rg "text-\[(9|10|10\.5|11)px\]" app components features
```

目标：不再有中文正文/辅助信息使用这些字号；英文装饰标签最多保留 11px，并确认不是关键信息。

### 14.3 关键路径

- `/` → 主 CTA → `/register`；
- `/` → 演示按钮 → `/practice`（不经过 `/login`）；
- `/login` → 演示按钮 → `/practice`；
- `/practice` → 训练 → 报告；
- `/simulation` 单列 → 开始面试；
- `/knowledge` 单列 → 概念详情；
- `/english/vocabulary` → 新用户 0 数据；
- `/profile` → 上传头像 → 保存 → 刷新仍在；
- 主题面板 → 滚轮 10 套 → 深色可读；
- Docker → 重启 → 数据仍在。

### 14.4 截图

至少：

- `shots/v3-landing-desktop.png`
- `shots/v3-landing-mobile.png`
- `shots/v3-login-desktop.png`
- `shots/v3-practice-desktop.png`
- `shots/v3-theme-panel.png`
- `shots/v3-theme-dark-bamboo.png`
- `shots/v3-theme-dark-forest.png`
- `shots/v3-theme-dark-mountain.png`
- `shots/v3-knowledge-list.png`
- `shots/v3-simulation-list.png`
- `shots/v3-profile-avatar.png`
- `shots/v3-docker-ps.png`
- `shots/v3-docker-login.png`

### 14.5 新用户验收

注册新账号，逐页确认 §11.3 的表；Demo 账号另开无痕窗口验证，确保两者数据隔离。

### 14.6 Docker 验收

```powershell
docker compose ps
docker compose logs --tail=80
docker volume ls | findstr lunheng
```

- app healthy；
- `/login` 200；
- Demo 登录 `/practice` 200；
- `docker compose restart` 后数据仍在；
- 关闭宿主 `next start` 后容器仍可访问；
- 截图和日志真实。

---

## §15 交付物

必须新增/更新：

- `docs/V2_AUDIT.md`（开工前）
- `docs/V3_CHANGELOG.md`（改了什么、为什么、截图索引）
- `docs/DOCKER.md`（实际命令/日志/结果）
- `docs/UI_V3.md`（视觉 token、字号、主题、组件规范）
- `README.md`（启动、Docker、Demo 账号、环境变量、测试）
- `shots/v3-*` 截图
- `prisma/schema.prisma`、`prisma/seed.ts`、相关 actions
- Git 提交记录（至少 M0–M6 各一次）

最终回复用户时，必须包含：

1. 实际完成的 10 项；
2. Docker 是否真实跑通（命令/截图证据）；
3. 新用户数据审计结论；
4. 仍存在的风险/未完成项（不能隐藏）；
5. 如何本地启动、如何 Docker 启动、Demo 账号。

---

## §16 DSH 工作规则（最后强调）

- 不要先问用户；直接读、跑、改、测。
- 不要重写项目；增量改造。
- 不要伪造任何“已通过”。
- 不要删除核心路由/数据/训练闭环。
- 不要破坏 `middleware.ts` 的登录死循环修复。
- 不要把所有页面改成同一种玻璃卡；层级要有差异。
- 不要把主题切换做成“换色但不换对比度”；深色必须可读。
- 不要用 440 个假用户冒充真实排行榜；Demo 必须隔离并标注。
- 不要忘记移动端 390px。
- 不要忘记 `prefers-reduced-motion`。
- 不要忘记 Git 分阶段提交。
- 遇到 UAC/重启/Docker 阻塞：记录真实原因，先完成其余工作，最后明确报告；不要假装完成。

**开始执行。**
