# 论衡 V2 · Skeuomorphic Glass 改造提示词

> 给 DeepSeek Harness 的执行指令。不是设计说明，不是建议清单。
> 在现有项目上直接改，不要重写，不要先问我，不要只交方案。
> 完成后必须运行、截图、自测、提交 Git。

---

## 0. 任务、边界与完成定义

### 0.1 任务

把现有「论衡 / LOGIC & SPEECH」从极简扁平米黄风，改造成 **Skeuomorphic Glass（拟物化玻璃 / 高级毛玻璃）**：

1. 默认主题改为**偏黑白、非纯黑白**的「墨白」。
2. 在顶栏「连续天数」旁加**主题切换器**：暖色、冷色、6 张可商用底图主题、跟随时间、每次刷新随机、透明百搭主题 + 本地上传底图。
3. 入学引导和个人资料里的「当前水平」改为「目标级别」，选项改为**四级 / 六级**。
4. 每日目标、提醒时间都支持**自定义**。
5. 「模拟」「知识库」主内容卡片改为**单列全宽纵向列表**，并重排卡片内部。
6. 英语词书改为**四级 / 六级**；新用户数据归零；每组词数可自定义、组数自动计算；把「标注」说明移到三个按钮与「自动进入下一个词」之间。
7. 排行榜 440 条虚拟数据改为**演示模式隔离**，不再让新用户看到假排名。
8. 全面审计并修正「新用户不该出现的数据」。

### 0.2 不要做

- 不要另起项目，不要换框架，不要重写已有 AI Agent、评测协议、训练/SRS 逻辑。
- 不要新增 UI 组件库、主题库、动画库；用现有 Tailwind、lucide、framer-motion。
- 不要用紫色渐变、霓虹光、廉价 3D、玻璃拟态模板的蓝紫大渐变。
- 不要纯 `#000` / `#fff`；默认主题必须是暖灰墨白。
- 不要为了「好看」继续造假数据；不要把演示数据混进真实用户视图。
- 不要把用户上传的底图发到服务器、写进数据库或日志。
- 不要问我「要不要保留某功能」；按本提示词执行，遇到冲突在 `docs/V2_DECISIONS.md` 记录你的选择。
- 不要伪造测试通过、截图或构建结果。

### 0.3 完成定义

以下全部满足才算完成：

- `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm build` 全部通过。
- 默认新用户从注册到 `/practice` 全链路无 440、无 79%、无 +6%、无 12 天、无第 5 组、无假观察。
- 10 个主题可切换；刷新不闪烁；上传底图只存在浏览器本地。
- 模拟、知识库主内容为单列纵向列表；1440 宽和 390 宽都不横向挤压。
- 英语新用户显示第 1 组、0 已学、0 记忆保持、空易错词、真实空柱状图。
- 排行榜普通新用户显示「未上榜」，不显示 440 个假人；演示账号有明确「演示赛季」标识。
- 每页有 1440×900 与 390×844 截图，放在 `shots/v2/`。
- Git 至少 6 个语义化 commit；README 增加 V2 说明与截图。

---

## 1. 先读、先跑、先审计

开工前按顺序做，不要跳过：

1. 读 `refs/ui/README.md` 和 `refs/ui/` 10 张图，理解现有 IA 与视觉基准；但 **IA/时序以文字为准**，01/05 两张图有已知错误。
2. 读本文件 §3 的参考海报 `m00654` 风格：暖米石材、半透明玻璃、橙色体积光、物理材质；只取其材质与光，不照搬海报排版。
3. 逐张看 `主题背景图/` 6 张图，按 §3.2 的映射命名；不要改原图。
4. 读现有代码：
   - `app/globals.css`、`tailwind.config.ts`、`app/layout.tsx`
   - `components/shell/app-header.tsx`
   - `app/(app)/simulation/page.tsx`
   - `app/(app)/knowledge/page.tsx`
   - `features/english/vocabulary-workspace.tsx`
   - `app/(app)/english/vocabulary/page.tsx`
   - `lib/queries/english.ts`
   - `features/onboarding/onboarding-flow.tsx`
   - `features/profile/actions.ts`
   - `app/(app)/leaderboard/page.tsx`
   - `lib/queries/leaderboard.ts`
   - `prisma/schema.prisma`、`prisma/seed.ts`
5. 跑 `pnpm dev`，用演示账号和新注册账号各走一遍，截图存 `shots/v2/before/`。
6. 先写 `docs/V2_AUDIT.md`：把 §7 的审计表落到你的项目实际文件与行号；再开工。

---

## 2. 技术基线（不要破坏）

- Next.js App Router + React + TypeScript strict。
- Tailwind + 现有 `Card` / `Button` / `Badge` / `ScoreRing` 等组件。
- Prisma + SQLite。
- 现有 7 Agent、mock-first、SSE、SRS、训练报告、知识库 RAG 全部保留。
- 现有路由保留：
  - `/practice`
  - `/training`、`/training/[conceptId]`、`/training/topic`
  - `/simulation`
  - `/english/vocabulary`、`/english/shadowing`
  - `/knowledge`、`/knowledge/[slug]`、`/knowledge/new`
  - `/leaderboard`
  - `/profile`
  - `/sessions/[id]`
- 不新增后端服务；主题是纯前端能力。
- 不改 AI provider 配置；不把密钥放进客户端。

---

## 3. 视觉方向：Skeuomorphic Glass

### 3.1 一句话

**暖色石材空间里悬浮的厚玻璃面板**：有厚度、有高光、有环境色、有轻微折射，不是一张半透明 PNG。

### 3.2 材质规则

所有主面板、顶栏、弹层、输入框使用同一套「玻璃」语言：

```css
/* 亮色主题的基准，暗色主题用变量覆盖 */
.glass {
  position: relative;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-card);
  background:
    linear-gradient(135deg, var(--glass-highlight), transparent 42%),
    linear-gradient(160deg, var(--glass-bg-1), var(--glass-bg-2));
  box-shadow:
    0 30px 80px -36px var(--glass-shadow),
    inset 0 1px 0 var(--glass-inner-highlight),
    inset 0 -1px 0 var(--glass-inner-shadow);
  backdrop-filter: blur(var(--glass-blur)) saturate(1.28);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.28);
}

.glass::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(115deg, rgba(255,255,255,.38), transparent 28%, transparent 72%, rgba(255,255,255,.10));
  opacity: .7;
}

.glass::after {
  content: "";
  position: absolute;
  inset: 1px;
  border-radius: calc(var(--radius-card) - 1px);
  pointer-events: none;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.14);
}
```

要求：

- 主卡片圆角 **28px**；内层小卡 **18px**；pill **999px**。
- 卡片必须有 **1px 亮边 + 内侧高光 + 柔和外阴影**，不能只写 `backdrop-blur`。
- 背景要有 3 层：底色、环境光、细颗粒。颗粒用内联 SVG data URI，透明度 0.03–0.06，`mix-blend-mode: soft-light`；不要用大图噪点。
- 允许在暖色主题加一圈非常轻的橙色辉光（`radial-gradient`），但默认「墨白」不加彩色光。
- 阴影颜色跟随主题，不要统一黑；暗色主题阴影更重、亮边更弱。
- 玻璃面板内不要嵌套太多层玻璃；最多「页面玻璃 → 内容玻璃 → inset 输入」三层。
- 小 chip、标签不要全部 `backdrop-filter`，用半透明纯色即可，避免性能灾难。
- `@supports not (backdrop-filter: blur(1px))` 时降级为不透明 `--surface-solid`，不能糊成一片。
- 遵守 `prefers-reduced-motion`：关闭视差、悬浮位移、渐变流动。
- 遵守 `prefers-reduced-transparency`（若浏览器支持）：提高不透明度，关闭 blur。

### 3.3 空间与光

- 页面背景固定一层 `.app-atmosphere`，`position: fixed; inset: 0; z-index: -1;`。
- 默认「墨白」背景：
  - 底色 `#E8E4DB`
  - 右上大面积暖白高光，左下轻微冷灰阴影，中心极淡纸纹。
  - 不要纯平色；要有 3 个以上低对比径向渐变。
- 图片主题：
  - 图片 `object-fit: cover`，`filter: saturate(.9) contrast(.96)`；
  - 上面覆盖 `linear-gradient(180deg, var(--image-overlay-top), var(--image-overlay-bottom))`；
  - 亮图 overlay 偏白（保证深色字），暗图 overlay 偏墨（保证浅色字）；
  - 卡片玻璃色从图片主色取 8–14% 的 tint，不要直接把图片做成卡片背景。
- 页面主内容区最大宽 **1540px**，左右留白 24–40px；顶栏悬浮，距顶部 16px。

### 3.4 字体与排版

- 标题继续用 `Noto Serif SC`；正文 `Noto Sans SC`；数字/英文标签用 `JetBrains Mono` / `Inter`。
- 大标题 40–56px，行高 1.08–1.18，字距 -0.02em；不要全大写中文。
- 小标签：10.5px、字距 0.18em、全大写英文 + 中文，如 `APPEARANCE / 外观`。
- 正文 13–15px，行高 1.7；长文最大 68ch。
- 默认墨白主题的正文颜色 `#292722`，次级 `#736C61`；不要 `#000`。
- 暗色主题正文 `#F1EDE4`，次级 `#B9B1A4`；不要纯白。
- 中文标题可以保留衬线，但按钮、标签、数字要更克制；不要全部衬线。

### 3.5 组件语言

- 主按钮：默认墨白主题用 **深墨底 + 暖白字**，不是橙色；暖色/图片主题才用主题 action 色。
- 次按钮：玻璃底 + 1px 亮边；hover 只提高亮度，不做大位移。
- 输入框：`.glass-inset`，内阴影 + 1px 内亮边；focus 用 2px 主题色 ring，offset 2px。
- 导航：顶部悬浮玻璃条；当前项用「玻璃胶囊 + 底部 4px 光点」，不要整块高饱和填充。
- 列表卡片：hover `translateY(-2px)` + 阴影增强；不要 scale 超过 1.01。
- 进度条：轨道用 `--track`，填充用 `--accent`；玻璃轨道内侧 1px 高光。
- 图标：lucide 线性图标，1.5–1.7 stroke；不要彩色 3D 图标。
- 禁止：大面积渐变文字、彩虹描边、玻璃卡片里再放玻璃卡片、每个卡片都发光。

### 3.6 主题变量（必须走 CSS 变量）

把颜色从 `tailwind.config.ts` 的硬编码改为语义 token。推荐两层：

```css
:root,
[data-theme="mono"] {
  --canvas-rgb: 232 228 219;
  --ink-rgb: 41 39 34;
  --muted-rgb: 115 108 97;
  --surface-rgb: 255 252 246;
  --surface-alpha: .54;
  --surface-strong-alpha: .74;
  --glass-border: rgba(255,255,255,.62);
  --glass-highlight: rgba(255,255,255,.50);
  --glass-bg-1: rgba(255,252,246,.62);
  --glass-bg-2: rgba(255,250,242,.36);
  --glass-inner-highlight: rgba(255,255,255,.82);
  --glass-inner-shadow: rgba(74,58,42,.06);
  --glass-shadow: rgba(63,48,32,.24);
  --glass-blur: 22px;
  --radius-card: 28px;
  --radius-inner: 18px;
  --action: #26231f;
  --action-text: #f7f3ea;
  --accent: #8b7c68;
  --sage: #5f7868;
  --danger: #a74f3c;
  --track: rgba(41,39,34,.10);
}
```

Tailwind 用 RGB 通道，保证 `/55` 这类透明度可用：

```ts
colors: {
  canvas: "rgb(var(--canvas-rgb) / <alpha-value>)",
  ink: "rgb(var(--ink-rgb) / <alpha-value>)",
  muted: "rgb(var(--muted-rgb) / <alpha-value>)",
  surface: "rgb(var(--surface-rgb) / <alpha-value>)",
  action: "var(--action)",
  accent: "var(--accent)",
  sage: "var(--sage)",
  danger: "var(--danger)",
}
```

原有 `bg-white/55`、`border-white/70`、`text-white` 在主题化组件里要清理：

- `bg-white/xx` → `bg-surface/xx` 或 `.glass-soft`；
- `border-white/xx` → `border-[var(--glass-border)]`；
- `text-white`（按钮）→ `text-[var(--action-text)]`；
- 不要把图片主题的亮色文字写死。

### 3.7 主题清单与命名

| id | 名称 | 类型 | 底图 | 主色/动作色 | 文字 |
|---|---|---|---|---|---|
| `mono` | **墨白** | 默认 | 无 | `#26231F` / `#8B7C68` | 深墨 |
| `warm` | **暖砂** | 纯色 | 无 | `#B96F37` / `#D18A4B` | 深褐 |
| `cool` | **冷月** | 纯色 | 无 | `#3F6268` / `#6F8E92` | 深青 |
| `bamboo` | **竹影** | 图片 | `43e905ba9e99bd006ca1a86cd0d7e60c.jpg` | `#C8A25A` | 浅米 |
| `mist` | **疏雨** | 图片 | `7a7b4651403e802dcb47fa2dc2972679.jpg` | `#6F8C7E` | 深青 |
| `cinnabar` | **朱砂** | 图片 | `a0ce5b241e6335092781d19ef2a81113.jpg` | `#A33A2B` | 深墨 |
| `forest` | **空山** | 图片 | `e97a97bf62ea66df1982c2c9780f5a33.jpg` | `#C5A66A` | 浅米 |
| `mountain` | **远山** | 图片 | `e9b87f89bc7ca8cd3ddafac2c929d08e.jpg` | `#C8A96A` | 浅米 |
| `blossom` | **花窗** | 图片 | `fc2a685ed36b9a5860475fc41c21e2e6.jpg` | `#B76E63` | 深褐 |
| `clear` | **素玻** | 透明百搭 | 用户上传 | `#2A2723` / `#8B8174` | 深墨/浅色自适应 |

要求：

- 主题名必须用上面这套；不要叫「默认/主题1/玻璃」。
- 把 6 张图复制到 `public/themes/`，用语义文件名：
  - `bamboo.jpg`、`mist.jpg`、`cinnabar.jpg`、`forest.jpg`、`mountain.jpg`、`blossom.jpg`
- 保留原图在 `主题背景图/`，不要覆盖；在 `public/themes/README.md` 写来源/授权/尺寸。
- 图片转成 WebP（最长边 2560，质量 82），同时保留 JPG fallback；首屏只加载当前主题图。
- 暗色主题（竹影/空山/远山）卡片用深色玻璃：`--glass-bg-1: rgba(18,26,23,.56)`、`--ink-rgb: 241 237 228`；不要给深图加白色大蒙版。
- 亮色主题（疏雨/朱砂/花窗）用浅色玻璃；朱砂保持灰纸 + 红点，不要整页红。
- 素玻主题：`--surface-alpha: .26`、`--glass-blur: 26px`，让用户底图成为主角；文字对比度必须 ≥ 4.5:1。

### 3.8 参考海报的取与舍

`m00654` 是材质 moodboard，不是页面布局。只取：

- 暖米/石材背景；
- 大圆角厚玻璃；
- 左上高光、右下柔影；
- 橙色体积光作为暖色主题的点缀；
- 玻璃后景有真实空间层次。

不要取：

- 海报的巨幅英文标题排版；
- 把页面做成 3D 展台；
- 每张卡片都放橙色光球；
- 透明到看不清文字。

---

## 4. 主题系统实现

### 4.1 文件结构

新增：

```text
lib/theme/
  themes.ts          # THEMES / ThemeId / ThemeMode / 默认值
  theme-script.ts    # 防闪烁 inline script 字符串
  theme-utils.ts     # 时间映射、随机选择、亮度判断
components/theme/
  theme-provider.tsx # context + 应用 data-theme + cookie/localStorage
  theme-switcher.tsx # 顶栏入口 + popover/bottom sheet
  theme-background.tsx
  theme-preview.tsx  # 主题小卡
  upload-background.tsx
app/api/...          # 不需要；主题纯前端
```

### 4.2 主题状态

```ts
type ThemeId =
  | "mono" | "warm" | "cool"
  | "bamboo" | "mist" | "cinnabar"
  | "forest" | "mountain" | "blossom"
  | "clear";

type ThemeMode = "fixed" | "auto" | "random";

type ThemeState = {
  theme: ThemeId;
  mode: ThemeMode;
  customBackground: boolean;
};
```

- 默认：`theme: "mono"`, `mode: "fixed"`。
- 用户点某个主题：`mode` 变 `fixed`，保存该主题。
- 打开「跟随时间」：`mode: "auto"`，立即套用当前时段主题；手动点主题会退出 auto。
- 打开「每次刷新随机」：`mode: "random"`，立即随机一次；每次刷新再随机；手动点主题退出 random。
- auto 与 random 互斥，不能同时开。
- 主题与模式都写入：
  - cookie `lh_theme`、`lh_theme_mode`（1 年，`SameSite=Lax`，非 HttpOnly，前端可读）；
  - localStorage 备份；
  - 可选写入 `settingsJson.theme`，但不要为它加数据库字段。
- 不允许 hydration mismatch：`<html data-theme="...">` 由服务端 cookie 决定；首屏 inline script 在 paint 前修正；`suppressHydrationWarning` 只加在 `<html>`。

### 4.3 防闪烁

在 `<head>` 最前放内联脚本（不要 next/script，避免晚到）：

```html
<script>
(function () {
  try {
    var d = document.documentElement;
    function cookie(name) {
      var m = document.cookie.match("(?:^|; )" + name + "=([^;]*)");
      return m ? decodeURIComponent(m[1]) : null;
    }
    // cookie 优先：服务端已按它渲染 <html data-theme>，localStorage 只做兜底
    var theme = cookie("lh_theme") || localStorage.getItem("lh_theme") || "mono";
    var mode = cookie("lh_theme_mode") || localStorage.getItem("lh_theme_mode") || "fixed";
    if (mode === "auto") {
      var h = new Date().getHours();
      theme = h >= 5 && h < 11 ? "mist"
        : h >= 11 && h < 17 ? "mono"
        : h >= 17 && h < 21 ? "warm"
        : "bamboo";
    }
    if (mode === "random") {
      var pool = ["warm","cool","bamboo","mist","cinnabar","forest","mountain","blossom"];
      theme = pool[Math.floor(Math.random() * pool.length)];
    }
    d.setAttribute("data-theme", theme);
    d.setAttribute("data-theme-mode", mode);
    d.style.colorScheme = ["bamboo","forest","mountain"].indexOf(theme) >= 0 ? "dark" : "light";
  } catch (e) {}
})();
</script>
```

注意：

- 服务端也读 cookie，给 `<html data-theme>` 一个正确初值；inline script 只做兜底。
- 随机模式不要在 React render 里随机；在 inline script 随机一次，`ThemeProvider` 初始化时读取 `document.documentElement.dataset.theme`，不要第二次随机。刷新才重新随机，客户端路由切换不换主题。
- 随机结果不要写回 `lh_theme` cookie；只写 DOM。否则下次会被固定成上一次的随机值。
- auto 模式每 15 分钟检查一次；页面重新可见时再检查；不要在每次 render 重算。
- 手动点主题时同时写 cookie + localStorage，并把 `lh_theme_mode` 写为 `fixed`；`ThemeProvider` 以 DOM 已有主题为初始值，避免 hydration mismatch。
- `color-scheme` 同步设置，保证原生控件不刺眼。

### 4.4 顶栏入口

位置：`components/shell/app-header.tsx` 的「连续天数」pill **右侧**，通知铃铛左侧。

- 桌面：`[🔥 连续 0 天] [◐ 墨白] [🔔] [头像]`
- 移动：只显示色块圆点 + `aria-label="切换主题"`；不要挤掉头像。
- 按钮样式：`.glass-pill`，高 34–36px；当前主题色小圆点 10px；文字 11px。
- `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`。
- 打开后焦点进入弹层；Esc 关闭；点击外部关闭；关闭后焦点回到按钮。
- 弹层 z-index 高于 header；移动端变成底部 sheet，最大高 82dvh，可滚动。

### 4.5 弹层内容

```text
APPEARANCE / 外观
[当前主题名]                         [关闭]

基础
[墨白] [暖砂] [冷月]

底图
[竹影] [疏雨] [朱砂]
[空山] [远山] [花窗]

模式
[跟随时间]  05–11 疏雨 / 11–17 墨白 / 17–21 暖砂 / 21–05 竹影
[每次刷新随机]  每次打开随机一套，刷新换一次

百搭
[素玻] [上传底图] [更换] [清除]

[恢复默认]
```

- 主题卡：56×40 的 mini preview（渐变 + 玻璃小方块），下方 11px 名称；选中用 2px `--accent` ring + check。
- 图片主题卡用缩略图 + 暗/亮角标，必须 `loading="lazy"`。
- 模式行是 switch，不是 checkbox；开关状态用 `aria-checked`。
- 「跟随时间」描述要写清楚映射，不要让用户猜。
- 上传：
  - `accept="image/jpeg,image/png,image/webp"`，最大 8MB；
  - 客户端压缩到最长边 2560、WebP 0.82；用 canvas，不引第三方；
  - 存 IndexedDB：库 `lunheng-theme`，store `backgrounds`，key `custom`；
  - 同时存 `customMeta`（宽高、平均亮度、更新时间）；
  - 不上传服务器、不进 Prisma、不打日志；
  - 选择后自动切到 `clear` + `fixed`；
  - 提供「清除」，清除后回到素玻默认纸纹；
  - IndexedDB 不可用时，用 `URL.createObjectURL` 仅当前会话，并提示「本次有效」；
  - 上传图作为 `.theme-background` 的 `<img>`，不要用 CSS `background-image` 塞 base64。
- 亮度：用 canvas 采样平均亮度，< 0.45 时给深色 overlay + 浅色文字；否则浅色 overlay + 深色文字。不要只靠猜。

### 4.6 主题 CSS

- `app/globals.css` 的 `:root` 只保留字体和默认 token；每个 `[data-theme="..."]` 覆盖颜色。
- `body` 不再直接写死米黄背景；改为 `.app-atmosphere` 层。
- `.card` / `.card-flat` 重写为 `.glass` / `.glass-soft` / `.glass-inset`；`Card` 组件默认使用新类。
- 所有页面里 `bg-white/xx`、`bg-paper`、`border-line` 的用法要检查；能语义化就语义化。
- `app/layout.tsx` 的 `themeColor` 改为 `viewport` 的 `themeColor` 数组（亮/暗），不要只写一个米黄。
- 保留 `--font-*` 和字体文件，不要引入 Google Fonts。
- CSS 变量命名统一：`--canvas`、`--ink`、`--muted`、`--surface`、`--glass-*`、`--action`、`--accent`、`--sage`、`--danger`、`--track`。

---

## 5. 页面级改造

### 5.1 全局壳层

- 顶部悬浮导航保留 6 项：练习 / 训练 / 模拟 / 英语 / 知识库 / 排行。
- 导航当前项：玻璃胶囊 + 底部光点；hover 只提亮。
- 顶栏右侧顺序：连续天数 → 主题切换 → 通知 → 头像。
- 通知红点不能永远显示：根据未读通知/今日是否练习决定；没有通知就不显示。
- 页面标题区使用「大衬线标题 + 英文小标签 + 一句说明」，但不要每页都堆巨大标题。
- 背景图主题下，顶栏玻璃要更深/更亮一档，保证导航可读。

### 5.2 模拟页：主卡片改单列全宽列表

文件：`app/(app)/simulation/page.tsx`

现状：主内容 `grid gap-4 md:grid-cols-2`，右侧 330px aside。

改为：

```text
lg:grid-cols-[minmax(0,1fr)_330px]
  左：flex flex-col gap-4   ← 单列，不再 md:grid-cols-2
  右：aside 保留
```

每个场景卡改成「横向信息流」：

- 桌面：
  - 左列 200–220px：序号、模式 Badge、标题、岗位/公司/校招、面试官短介绍。
  - 中列 `flex-1`：场景描述 2 行；3 个问题 chips 横排换行；底部一行「7 题 · 5 次施压」。
  - 右列 180–200px：主 CTA「以这个场景开始 →」，下方小字「约 15 分钟」。
- 移动：全部纵向堆叠；CTA 全宽。
- 卡片高度约 190–230px，不要做成 2 列小方块。
- 右栏「怎么练 / 最近一次 / 演示模式」保留；如果主卡变长，右栏 sticky top 96px。
- 场景数量 8 个；不要改成轮播。
- 保留压力面/标准面/群面标签与 `startSimulationSession` 表单。

验收：

- 1440 宽左侧一次只出现一列卡片；不存在两列并排。
- 390 宽卡片不横向滚动，问题 chips 可换行。
- 首屏至少看到 2.5 张卡，不能因卡片过高只剩 1 张。

### 5.3 知识库页：概念卡改单列全宽 list row

文件：`app/(app)/knowledge/page.tsx`

现状：概念卡 `grid gap-3.5 md:grid-cols-2`，左分类、右图谱。

改为：

- 页面仍是三栏：左分类 220px、中主列 1fr、右图谱/复习 300px。
- 中主列：`flex flex-col gap-3`，每行一张全宽卡。
- 卡片内部：
  - 左 72px：掌握度环或百分比 + 状态点。
  - 中 `flex-1`：分类 badge、标题、一句定义（最多 2 行）、来源/自建标记。
  - 右 160–180px：细进度条、练习次数、箭头；hover 出现「继续学习 →」。
- 桌面行高 96–112px；移动端改为上下两段，仍单列。
- 不要再用 `md:grid-cols-2`；不要把标题和进度挤在 2 列。
- 左侧分类保留；移动端分类变为横向滚动 chips，不要占满首屏。
- 右栏图谱保留，但：
  - 新用户没有 `ConceptProgress` 时，不显示固定「程序正义」图；
  - 显示空态「学完第一个概念后，这里会生成你的概念图谱」；
  - 有数据后，以用户掌握度最高的概念为中心，只画用户学过的概念；没有数据不要画假节点。
- 顶部「128 个概念」改为「官方概念库 128」；用户自己的「已学 0」单独显示。
- 「本周新增 9」改为真实 `ConceptProgress` 本周新增数；0 就显示 0。
- 「最近添加」改为用户最近创建/学习的笔记或进度，不要用全局概念 `orderBy`。
- 「最近学习」使用用户 sessions；空态保留。
- `Librarian ... 128 张概念卡` 文案改成「官方概念库 + 你的笔记」，并明确空库不会编。

验收：

- 1440 宽中列一次只出现一列概念卡。
- 新用户知识库显示「官方概念库 128 / 已学 0 / 本周新增 0 / 待复习 0」，没有「程序正义图谱」假数据。
- 行内文字不溢出，长标题 2 行截断，hover 不抖动。

### 5.4 英语：词书、组数、归零与说明位置

#### 5.4.1 数据与概念

- 词书从 CEFR（A1–C2）改为 **CET-4 / CET-6**。
- `User.englishLevel` 改为 `User.englishTarget`，值 `CET4 | CET6`；默认 `CET4`。
- `Word.level` 值改为 `CET4 | CET6`；`Word.book` 文案 `CET4 · 四级核心` / `CET6 · 六级核心`。
- 现有 100 词不能只改标签：
  - 目标 **120 词，四级 60 + 六级 60**；
  - 保留现有词条中真正属于四/六级的词，重写过于基础的 `friend/help/care` 等；
  - 每词保留：音标、词性、中文义、英文释义、例句、例句翻译、搭配、派生、中式英语提醒、记忆钩子、频次；
  - 新增 20 词补足 120；
  - 不要用 A1/A2/C1/C2 作为 UI 选项。
- 英语跟读句也要分 `CET4/CET6`，至少各 6 句；默认从第 1 句开始，不要默认 `index=4`。

#### 5.4.2 每组词数与组数

- `User.wordGroupSize Int @default(20)`；可选 10 / 16 / 20 / 30 / 自定义 5–50。
- 组数 = `ceil(bookTotal / wordGroupSize)`；不要写死 5 组。
- 新用户第 1 组；已学完当前组后进入下一组；可手动选组。
- 顶部显示：
  - `第 {groupNo} 组 / 共 {groupCount} 组`
  - `{words.length} 词 / 今日已学 {todayReviewed}`
  - `{bookLabel}`
- `todayReviewed` 用当天 `Review` 去重 wordId 计数；不要用 `learned`。
- `retention`：无 `WordProgress` 时为 **0**，环形空；有进度才计算。不要 `max(40, ...)` 保底 79。
- `+6%`：没有上周对比时显示 `—` 或隐藏；有数据才显示真实差值。
- `weak`：按 `lapses` 排序；没有易错词显示空态；不要写「其中 3 个已连续错 2 次」。
- 柱状图：用最近 7 天 `Review` 真实计数；没有数据时画 0 高/空态，不要硬编码 23 根。
- 「连续 12 天」改为当前用户 `streak`；新用户 0。
- 「本组 B2 · CET-6」改为 `{bookLabel}`；「学术高频」标签改为当前词书或真实 tag。
- 「开始当堂小测 · 10 题」改为 `Math.min(10, words.length)`。
- 「换词书」在 CET4/CET6 之间切换，切到第 1 组；不要循环 CEFR。
- 顶部不再有 A1–C2 圆点；改为「四级核心 / 六级核心」两个 book tab。

#### 5.4.3 标注位置

`features/english/vocabulary-workspace.tsx`：

- 当前 `选择后自动进入下一个词` 在按钮行下方，而「标记…SM-2…」在页面顶部。
- 把说明移到：
  1. 三个按钮 `不认识 / 模糊 / 认识` 下方；
  2. 「选择后自动进入下一个词」上方；
  3. 作为一行 10px muted 文案，左侧 info 图标；不要抢按钮视觉。
- 结构：

```tsx
<div className="actions">...</div>
<p className="annotation">标记「认识 / 模糊 / 不认识」，系统按 SM-2 安排下一次复习</p>
<p className="hint">选择后自动进入下一个词</p>
```

- 页面顶部的重复说明删掉，避免同页两处。
- 选择后按钮进入 pending，防重复点击；失败要 toast/错误，不要静默。

#### 5.4.4 跟读页归零

`features/english/shadowing-workspace.tsx` + `lib/english/shadowing.ts`：

- 未录音时：
  - 本次得分 `—`；
  - 音素列表显示「待录音」或只显示目标音素/提示，不显示 seed 的 41/62/88；
  - 底部「发音准确 / 重音节奏 / 流利连贯」显示 `—` 或空轨道，不显示 84/78/82；
  - 波形可显示静态引导，但不要假装是用户波形。
- 录音并分析后，才显示真实分数；`baseScores` 不再作为 UI 默认值，最多作为 mock 评分内部参考。
- 默认句子 index 0；显示「第 1 句 / 共 12 句」；不要默认第 5 句。
- 新用户「今日已练 0 句」；不要显示「4/12」假进度。

### 5.5 入学引导：目标级别与自定义

文件：`features/onboarding/onboarding-flow.tsx`、`features/onboarding/actions.ts`、`lib/validations/auth.ts`

- `LEVELS = ["A2","B1","B2","C1"]` 删除。
- 改为：

```ts
const TARGETS = [
  { id: "CET4", label: "四级" },
  { id: "CET6", label: "六级" },
] as const;
```

- 标签「ENGLISH / 当前水平」→「ENGLISH / 目标级别」。
- 选项显示「四级」「六级」，不是 A1/B1/B2/C1。
- 默认 `CET4`；表单字段 `englishTarget`。
- 每日目标：
  - 保留 10/15/30 快选；
  - 加「自定义」按钮/输入，5–120 分钟；
  - 选中自定义时，快选取消高亮；输入为空/非法不能下一步。
- 提醒：
  - 保留 08:00/12:30/19:00/21:00/22:00 快选；
  - 加「自定义时间」`<input type="time">`；
  - 存 `HH:mm`；后端正则校验；
  - 明确文案「只在站内提醒；浏览器通知需另外授权」，不要假装已发送。
- 总结行改为「英语目标：四级/六级」「每天 X 分钟」「每天 HH:mm 提醒」。
- 提交按钮「开始今天的 15 分钟」改为「开始今天的目标」或按 `dailyMinutes` 动态显示。

`features/profile/actions.ts`：

- `englishLevel` 枚举 A1–C2 改为 `englishTarget` 枚举 CET4/CET6。
- `dailyMinutes` 改为 5–120。
- `reminder` 用 `z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)`，不要只 `max(5)`。
- 自定义输入与快选都要保存；保存后 `revalidatePath("/profile")` 和 `/practice`。

### 5.6 练习页：新用户真实空态

文件：`app/(app)/practice/page.tsx`、`lib/queries/practice.ts`

- `trendUp` 无历史时不要回退 8：无数据返回 `null`，UI 显示 `—` 或「首次练习后可见」。
- `第 {streak} 次` 改为 `第 {practiceCount + 1} 次` 或「本周第 N 次」；不要让连续天数冒充练习次数。
- `Math.max(1, weekDone)` 改为 `weekDone`；0 显示 `0 / 7`，并配「本周还没开始」。
- 「今日 15 分钟」改为用户 `dailyMinutes`。
- 新用户表达分数三张卡显示 `—`，不要 0 分假装已评测；有报告才显示分数。
- 本周主题、今日概念可用官方内容；标注「官方概念库」，不要说是用户已学。
- 通知/红点按真实状态；没有练习不要显示「今天还没有练」给已练习用户，按 `todayTraining` 判断。

### 5.7 排行榜：440 虚拟用户的处理

这是本次最重要的数据可信度改造。

#### 现状

- `prisma/seed.ts:321` `totalUsers = 440`，439 个 `learnerN@lunheng.app` 假用户，全部进入排行榜。
- 新用户 rank 441、percentile 0，右侧却写「超过 0% 的学习者」。
- `lib/queries/leaderboard.ts` 无数据时仍有「你的表达已经能站住…」假观察。
- 评委看仓库/数据库/注册流程就能发现；这不是「显得热闹」，是可信度风险。

#### 决策

**不要保留为真实用户，也不要简单归零。** 采用「演示模式隔离」：

1. `User` 增加 `isDemo Boolean @default(false)`。
2. `prisma/seed.ts` 只创建官方内容 + 必要系统数据，**不创建 440 个假用户**。
3. 新增 `prisma/seed-demo.ts`：仅在 `SEED_DEMO=1` 时创建 440 个 `isDemo: true` 用户；邮箱用 `demo+...@lunheng.app`，不要伪装成真实学校/真人。
4. 演示账号 `demo@lunheng.app` 的 `isDemo=true`；登录时设置 `lh_demo=1` cookie。
5. `getLeaderboard` 默认 `where: { isDemo: false }`；只有 `lh_demo=1` 时才包含 demo 用户。
6. 普通新用户 `weeklyScore=0` 或没有完成训练时：
   - `rank: null`；
   - 显示「未上榜 · 完成一次训练后进入排行榜」；
   - 不显示「超过 0%」；
   - 不显示假 AI 观察。
7. 演示模式排行榜顶部显示明显 banner：
   - 「演示赛季 · 以下 440 位为演示学员，仅用于功能展示」；
   - 可关闭，但关闭后本次会话不再显示 demo 数据。
8. `docs/DATA.md` 写清楚：真实榜 / 演示榜、如何 seed、如何清空。
9. 比赛演示视频里如果出现排行榜，必须保留 banner；不要剪掉。

#### 为什么不建议「全部归零」

- 440 个 0 分用户仍然不是真人，rank 仍然假；
- 榜单会变成「0 分大乱斗」，比空榜更假；
- 评委看到 `learnerN@lunheng.app` 就知道是脚本。

#### 更好的替代

- 比赛前找 8–12 位队友/同学真实注册，形成「内测榜」；`isDemo=false`，但显示「内测赛季」标签。
- 如果来不及，就接受空榜：显示「本赛季刚开榜，完成一次训练即可上榜」，比 440 假人可信。
- 真实用户少不是问题；「新站」是正常状态，假数据才是问题。

### 5.8 其他新用户数据审计

按 §7 表逐项修；不要只修页面文案，要改查询/种子/默认值。

---

## 6. 数据模型、迁移与种子

### 6.1 Schema

```prisma
model User {
  // 现有字段保留
  englishTarget String  @default("CET4") // CET4 | CET6
  wordGroupSize Int     @default(20)     // 5–50
  isDemo        Boolean @default(false)
  // ...
}

model Word {
  // 现有字段保留
  level String @default("CET4") // CET4 | CET6
  book  String @default("CET4 · 四级核心")
  // ...
}
```

- `englishLevel` 改名为 `englishTarget`；如果 SQLite 迁移麻烦，可新增字段、回填、删旧字段，但最终代码只读 `englishTarget`。
- `settingsJson` 里旧的 `englishLevel` 做迁移；不要再写 CEFR。
- `Word.level` 的旧值映射只用于迁移，最终数据必须是 CET4/CET6。
- `wordGroupSize` 做 5–50 的服务端校验。
- `isDemo` 加索引（与 `publicLeaderboard` 组合查询）。

### 6.2 迁移脚本

`prisma/migrations/...` 或 `scripts/migrate-v2.ts`：

- 旧 `A1/A2/B1` → `CET4`；`B2/C1/C2` → `CET6`（仅用于旧用户目标）。
- `settingsJson.englishLevel` → `settingsJson.englishTarget`。
- 旧 `Word.level`：
  - `A1/A2/B1` → `CET4`
  - `B2/C1/C2` → `CET6`
  - 但这只是迁移，随后必须用真实 CET 词表覆盖内容。
- 给现有 demo 用户 `isDemo=true`。
- 给所有用户默认 `wordGroupSize=20`。
- 迁移后跑 `prisma db seed`，再跑 `SEED_DEMO=1 pnpm db:seed:demo` 验证。

### 6.3 种子拆分

```text
prisma/seed.ts          # 官方概念、词书、跟读句；不建 440 假人
prisma/seed-demo.ts     # demo 用户 + 440 个 isDemo 用户 + 统计
```

- `seed.ts` 可保留 1 个 demo 账号，但必须 `isDemo=true`，且不创建假排行榜；如果 demo 账号也不需要，登录时惰性创建。
- `seed-demo.ts` 需要幂等：先删 `isDemo=true` 的旧数据，再创建；不要删真实用户。
- `package.json` 增加：
  - `db:seed:demo`: `SEED_DEMO=1 tsx prisma/seed-demo.ts`
  - `db:reset:demo`: 清 demo 数据 + 重建
- `README` 写清楚：普通启动不会出现 440 人；要演示榜才跑 demo seed。
- `docs/DATA.md` 附数据字典和审计命令。

### 6.4 英语词书种子

- 120 词，60/60；`book` 与 `level` 一致。
- 词表要真：CET4 用四级核心词（如 `alter`, `approach`, `benefit`, `consequence`, `decline`, `demonstrate`, `establish`, `generate`, `maintain`, `obtain`, `participate`, `significant`...）；CET6 用六级核心词（如 `ambiguous`, `coherent`, `compelling`, `constitute`, `empirical`, `inherent`, `mitigate`, `paradigm`, `plausible`, `ubiquitous`...）。
- 不要把所有 A1 词换个标签叫四级；`friend/help/care` 这种不放在四级核心。
- 每词中文释义、英文释义、例句、翻译、搭配、派生、中式英语提醒、记忆钩子齐全；不允许空字段。
- 保留 `frequency` 真实感（语料频次），不要随机编。
- 跟读 12 句：CET4 6 + CET6 6；每句有音素目标、重音、连读提示；不要给 seed 分数，分数在录音后算。

---

## 7. 新用户数据审计表

> 目标：新注册用户看到的每个数字，要么是他的真实 0，要么是官方内容总量，要么是明确的演示数据。
> 不允许「为了好看」保留假活动。

### 7.1 必须改成真实 0 / 空态

| 位置 | 现在 | 改成 |
|---|---|---|
| 排行榜 | 440 假用户、rank 441、「超过 0%」 | 默认排除 `isDemo`；新用户「未上榜」；demo 榜加 banner |
| 排行榜 AI 观察 | 无数据仍写「你的表达已经能站住…」 | `null`；显示「完成一次训练后生成观察」 |
| 知识库「本周新增 9」 | 硬编码 9 | 真实 `ConceptProgress` 本周新增，0 就 0 |
| 知识库「最近添加」 | 全局概念按 order 倒序 | 用户最近笔记/进度；空态 |
| 知识库图谱 | 固定「程序正义」5 节点 | 新用户空态；有数据按用户掌握度生成 |
| 练习「+8%」 | 无历史回退 8 | 无数据 `—` / 隐藏 |
| 练习「第 N 次」 | 用 streak 冒充练习次数 | 用 session/practiceCount；新用户「第 1 次」或不显示 |
| 练习「第 1/7 个」 | `Math.max(1, weekDone)` | 0/7 + 「本周还没开始」 |
| 英语「第 5 组」 | level index 得出 | 新用户第 1 组；按进度/选择 |
| 英语「16 词」 | 固定 slice 20/显示 | 按 `wordGroupSize` 和本组实际词数 |
| 英语「今日已学」 | `todayReviewed = learned` | 当天 `Review` 去重计数；新用户 0 |
| 英语记忆保持 | 无进度也 79 | 0；环形空；有进度才算 |
| 英语「+6%」 | 硬编码 | 无上周对比 `—`/隐藏 |
| 英语「3 个已连续错 2 次」 | 硬编码 | 按 `lapses` 真实；空态「还没有易错词」 |
| 英语 23 根柱 | 硬编码 | 最近 7 天真实 Review 计数；无数据空柱 |
| 英语「连续 12 天」 | 硬编码 | 用户 `streak`；新用户 0 |
| 英语「本组 B2 · CET-6」 | 硬编码 | `CET4/CET6` 词书标签 |
| 跟读音素 41/62/88 | seed 预置 | 未录音显示「待录音」，不显示分数 |
| 跟读底部分数 84/78/82 | `baseScores` 回退 | 未录音 `—`/空轨道；有结果才显示 |
| 跟读默认第 5 句 | `index=4` | 第 1 句；进度真实 |
| 通知红点 | 永远显示 | 按未读/今日状态 |

### 7.2 可以保留，但必须标明是「官方内容」

| 位置 | 说明 |
|---|---|
| 知识库「128 个概念」 | 官方概念库总量，不是用户已学；写「官方概念库 128 / 已学 0」 |
| 训练「0 / 128」 | 官方概念覆盖进度；可保留，标注「官方概念库」 |
| 训练「这 24 个」 | 24 个精讲样板，不是用户数据；写「24 个精讲样板」 |
| 知识库「128 张概念卡」 | Librarian 检索范围；写「官方概念库 + 你的笔记」 |
| 知识库分类计数 32/28/21... | 官方内容分类总量；可以保留 |
| 练习「今日概念」 | 官方每日内容；新用户可学，不是假进度 |
| 模拟场景 8 个 | 官方场景内容；不是用户记录 |
| 首页 128/概念等营销数字 | 标注「官方概念库」或「演示模式」；不要伪装成用户数据 |

### 7.3 合理的新用户 0

以下保持 0，不要为了「好看」填数：

- `streak=0`、`longestStreak=0`、`xp=0`、`weeklyScore=0`、`level=1`。
- `ConceptProgress=0`、`WordProgress=0`、`Review=0`、`DailyStat=0`、`Badge=0`。
- 平均分、掌握度、报告数、连续天数、徽章 0/24。
- 最近训练、最近模拟、待复习、易错词空态。
- 学习设置里的「每日目标 15 分钟」是目标值，不是活动数据；可以显示。

### 7.4 额外检查

- `components/auth/auth-shell.tsx:83` 的「演示账号陈屿已练 12 天、128 个概念」只能出现在演示登录区，并标注「演示数据」；不要放在普通注册页当作社会证明。
- `app/page.tsx:251` 的「演示数据 DEMO DATA」改成「演示模式」或删除；不要让营销页看起来像假数据。
- `components/shell/app-header.tsx:72` 红点、`:83-84` 通知文案按真实状态。
- `app/(app)/knowledge/[slug]/page.tsx` 对 0 进度显示 0%、未安排复习、0 笔记是正确空态；保留。
- `app/(app)/training/page.tsx:80/183/185` 的 128 是官方总量，改成「官方概念库 128」并显示「已学 0」。
- `app/(app)/knowledge/page.tsx:53/228/240` 的 9/128/程序正义都要处理。
- `features/english/shadowing-workspace.tsx:63/275` 预置分数必须清。
- `lib/queries/english.ts:128` 的 40 保底 79 必须删。
- `prisma/seed.ts:321` 440 必须移出默认 seed。
- `prisma/seed.ts` Demo 21 天统计保留，但只属于 `isDemo` 用户，不能污染新用户。
- `features/auth/actions.ts` 普通注册保持 0；`demoLoginAction` 才创建 demo 统计。

---

## 8. 查询与 Server Action 改动

### 8.1 `lib/queries/english.ts`

重写 `getVocabularyHome`：

```ts
type EnglishTarget = "CET4" | "CET6";

export async function getVocabularyHome(
  userId: string,
  opts: { target?: string; group?: string; groupSize?: number }
) {
  // 1. 读 user.englishTarget, user.wordGroupSize
  // 2. bookWords = Word.where({ level: target })
  // 3. groupSize = clamp(user.wordGroupSize ?? 20, 5, 50)
  // 4. groupCount = Math.ceil(bookWords.length / groupSize)
  // 5. groupNo = clamp(requestedGroup ?? progressGroup, 1, groupCount)
  // 6. group = bookWords.slice((groupNo-1)*groupSize, groupNo*groupSize)
  // 7. todayReviewed = Review.distinct(wordId).count(date=today)
  // 8. retention = progress.length ? calc(avgEase) : 0
  // 9. weak = lapses>0; 无则 []
  // 10. weekly = 7-day Review counts; 无则全 0
}
```

- 删除 `ENGLISH_LEVELS` / `LEVEL_INDEX` / `LEVEL_LABEL` 的 CEFR 版本；改为 `ENGLISH_BOOKS` / `BOOK_LABEL`。
- 删除 `CURATED_B2` 的 B2 命名；改为 `CURATED_CET6`，并加 `CURATED_CET4` 或统一按 frequency。
- `totalWords` 是当前词书总量（60），不是 120。
- `groupNo` 不再由 level index 决定。
- `todayReviewed` 不再等于 `learned`。

### 8.2 `app/(app)/english/vocabulary/page.tsx`

- 顶部 book tabs：`四级核心` / `六级核心`；不是 A1–C2。
- 组数、组号、词数、已学、记忆保持、易错词、柱状图全部从 query 传入。
- `换词书` 切换 target 并 `group=1`。
- 支持 `?target=CET4|CET6&group=N&size=20`；非法值回退默认。
- `VocabularyWorkspace` props 增加：
  - `streak`
  - `todayReviewed`
  - `retentionDelta`
  - `weeklyCounts`
  - `groupCount`
  - `groupNo`
  - `groupSize`
  - `bookLabel`
  - `weakCount`
  - `consecutiveWrong`
- 组件内不再出现任何 `12 天`、`+6%`、`3 个`、`23 根`、`学术高频` 硬编码。

### 8.3 排名查询

`lib/queries/leaderboard.ts`：

```ts
const includeDemo = await isDemoSession();
const where = {
  publicLeaderboard: true,
  ...(includeDemo ? {} : { isDemo: false }),
};
```

- `total` 是过滤后的真实人数。
- `rank` 只在 `me.weeklyScore > 0 || completedSessions > 0` 时计算；否则 `null`。
- `percentile` 只在 rank 存在时计算；不要 `Math.round(0)` 后显示。
- `observation`：无 sessions / 无报告时返回 `null`，UI 显示空态；不要 fallback 假文案。
- `top`：普通模式只返回真实用户；demo 模式返回 demo 用户并加 banner。
- `compare`：无上周数据时返回 `null`，UI `—`；不要全 0 假装有对比。

### 8.4 Server Actions

- `features/onboarding/actions.ts`：
  - 接收 `englishTarget`、`dailyMinutes`、`reminder`、`difficulty`。
  - `dailyMinutes` 5–120；`reminder` 正则；`englishTarget` 枚举。
- `features/profile/actions.ts`：
  - 同上；`settingsJson` 保留 `autoReview`、`publicLeaderboard`；新增 `wordGroupSize` 到 User 字段或 settings。
- `features/english/actions.ts`：
  - `reviewWord` 不变；`Review` 已有 `createdAt`，可用于今日计数。
  - 若要统计「今日新学 vs 复习」，可加 `Review.kind`，但非必须；不要为此重写 SRS。
- 新增 `features/english/actions.ts` 的 `setWordGroupSize` / `setEnglishTarget`，Zod 校验，`revalidatePath`。
- 所有 action 必须 `requireUser`、校验归属、错误可读；不要吞错。

---

## 9. 主题与布局的验收清单

### 9.1 视觉

- 默认 `/practice`：墨白主题，暖灰纸底、厚玻璃卡片、深墨主按钮，无橙色主按钮。
- 顶栏：悬浮玻璃，连续天数右侧有主题入口；切换后 200ms 内全局变色，无闪烁。
- 10 个主题全部可切换；每个主题的文字对比度 ≥ 4.5:1（大标题 ≥ 3:1）。
- 竹影/空山/远山：深色底 + 浅色字；不出现白底黑字卡片突然刺眼。
- 朱砂：灰纸 + 红点，不整页红。
- 花窗/疏雨：浅色底 + 深字；玻璃不过曝。
- 素玻 + 上传：底图可见，文字仍清楚；上传后刷新仍在（IndexedDB）。
- 背景图不拉伸变形；移动端不出现横向滚动。
- 卡片没有「每张都发光」；只有主视觉卡片可有轻微体积光。
- `backdrop-filter` 在低性能设备可降级；不出现大面积卡顿。
- `prefers-reduced-motion` 下无位移动画。

### 9.2 布局

- `/simulation` 1440 宽：主内容单列，卡片横向信息流；无 `md:grid-cols-2`。
- `/knowledge` 1440 宽：主内容单列全宽行；无 `md:grid-cols-2`。
- 两页 390 宽：卡片纵向堆叠，按钮全宽，无横向滚动；首屏信息不被侧栏挤没。
- 右侧辅助栏在 1280 以下可下移；不要固定 330px 导致主列过窄。
- 卡片内文字不溢出；长标题 2 行截断；hover 不抖动。

### 9.3 数据

- 新注册用户：`/leaderboard` 显示「未上榜」，不是 441；`/knowledge` 显示「官方概念库 128 / 已学 0 / 本周新增 0」；`/english/vocabulary` 显示「第 1 组 / 0 已学 / 0 记忆保持」。
- 新用户 `/practice` 不显示 +8%、不显示「第 0 次」、不显示假报告。
- 新用户 `/english/shadowing` 不显示 41/62/88、84/78/82。
- 演示账号：`/leaderboard` 显示 440 演示用户 + banner；普通账号看不到。
- 普通账号完成一次训练后，排行榜才出现真实排名。
- 知识库图谱：新用户空态；学过一个概念后出现以该概念为中心的图。

### 9.4 测试

新增/更新：

- `tests/e2e/new-user.spec.ts`：注册 → onboarding（目标四级/自定义 25 分钟/自定义 07:30）→ practice → english → knowledge → leaderboard；断言无假数据。
- `tests/e2e/themes.spec.ts`：切 10 个主题；刷新保持；auto/random；上传一张 1×1 PNG 后可见；清除。
- `tests/e2e/layout.spec.ts`：模拟/知识库 1440 与 390 截图；断言无横向滚动、无双列主卡。
- `tests/unit/english.test.ts`：groupCount、todayReviewed、retention=0、weak 空。
- `tests/unit/leaderboard.test.ts`：普通过滤 demo；demo 包含；rank null。
- `scripts/audit-new-user.ts`：新建用户后断言 0；打印关键页面文本。
- 保留现有训练/SRS/Agent 测试。

---

## 10. 实施顺序与提交

按顺序做，每个里程碑可运行、可截图、可提交：

### M0 资产与审计

- 复制 6 张底图到 `public/themes/`，转 WebP，写 `public/themes/README.md`。
- 写 `docs/V2_AUDIT.md`（§7 表 + 实际行号）。
- 写 `docs/V2_DECISIONS.md`（主题命名、440 方案、120 词方案）。
- 建 `shots/v2/before/` 截图。

### M1 主题底座

- Schema/迁移/seed 拆分。
- `lib/theme/*`、`ThemeProvider`、`ThemeScript`、`ThemeBackground`、CSS 变量、`Card` 重构。
- 顶栏主题入口 + 弹层；默认墨白。
- 验收：10 主题可切、刷新不闪、上传可用。

### M2 壳层与列表

- 模拟页单列信息流。
- 知识库单列 list row + 图谱空态/真实数据。
- 顶栏/导航/背景/卡片统一玻璃。
- 验收：1440/390 截图，无横向滚动。

### M3 英语与设置

- CET4/CET6 词书、120 词、组数、今日计数、retention=0、空态。
- 按钮/标注/自动进入顺序。
- 跟读归零。
- Onboarding/profile 目标级别 + 自定义目标/提醒。
- 验收：新用户英语全 0；自定义保存后刷新仍在。

### M4 排行榜与数据可信度

- `isDemo`、seed 拆分、查询过滤、空榜、banner。
- 练习页空态、知识库计数、通知状态。
- 验收：普通新用户无 440；demo 有 banner。

### M5 打磨

- 10 主题对比度、暗色/亮色、移动端、键盘、focus、reduced motion。
- 性能：backdrop-filter 数量、图片 lazy、LCP。
- 视觉统一：按钮、输入、标签、空态、错误态、loading。

### M6 测试与交付

- lint/typecheck/test/build。
- Playwright 全链路 + 截图。
- README V2、DEMO_SCRIPT、DATA.md。
- Git 提交。

提交信息示例：

```text
feat(v2): add theme tokens and glass shell
feat(v2): add theme switcher and local background upload
feat(v2): convert simulation and knowledge to single-column lists
feat(v2): rebuild English books around CET4/CET6
fix(v2): remove seeded activity from new-user views
chore(v2): add audit, screenshots and docs
```

---

## 11. 交付物

- 改完的代码 + 数据库迁移 + seed。
- `public/themes/` 6 张优化图 + README。
- `docs/V2_AUDIT.md`：新用户数据审计表。
- `docs/V2_DECISIONS.md`：主题命名、440 处理、词书/组数、兼容取舍。
- `docs/DATA.md`：真实/演示数据、seed 命令、清理命令。
- `shots/v2/`：每页 1440/390，主题矩阵至少 6 张。
- `README.md`：V2 功能、主题、CET4/6、演示模式、启动命令。
- 测试报告：命令与结果。
- Git 历史：至少 6 个语义化 commit。

---

## 12. 最终回复格式

完成后向用户汇报，不要贴大段代码：

1. 改了什么（按 7 条需求逐条）。
2. 新用户数据审计结果（多少项修复，关键 3 项）。
3. 排行榜 440 的最终方案（普通/演示如何隔离）。
4. 主题清单与默认主题。
5. 验证命令与结果。
6. 截图路径与文件链接。
7. 仍存在的取舍/风险（例如 120 词的内容量、真实用户少时的空榜）。

如果某项没做完，明确说没做完，不要用「基本完成」糊过去。

---

## 13. 最后一句

先把「假数据」清干净，再把「玻璃」做厚。
一个评委能一眼看穿的假排行榜，会抵消十张漂亮截图。
