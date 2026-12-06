# 主题系统（V4）

## 1. 主题清单

| id | 名称 | 类型 | 底图 | 色调 |
|---|---|---|---|---|
| mono | 墨白 | 纯色 | — | 暖灰纸底、墨色字 |
| warm | 暖砂 | 纯色 | — | 陶土暖白 |
| cool | 冷月 | 纯色 | — | 青灰月白 |
| bamboo | 竹影 | 底图 | `themes/bamboo.jpg` | 深青 + 金 |
| mist | 疏雨 | 底图 | `themes/mist.jpg` | 青绿 + 白花 |
| cinnabar | 朱砂 | 底图 | `themes/cinnabar.jpg` | 水墨 + 朱红 |
| forest | 空山 | 底图 | `themes/forest.jpg` | 夜绿 + 白花 |
| mountain | 远山 | 底图 | `themes/mountain.jpg` | 青绿山峦 + 金 |
| blossom | 花窗 | 底图 | `themes/blossom.jpg` | 粉樱 + 青瓷 |
| clear | 素玻 | 纯色/自定义 | 用户上传 | 自适应 |

默认 `mono/fixed`。`auto` 映射：05–11 mist、11–17 mono、17–21 warm、21–05 bamboo。
`random` 从 8 个底图/基础主题中抽，每次刷新重抽，不写回主题偏好。

## 2. 架构

```text
lib/theme/themes.ts       主题定义、cookie 名、时间映射、随机池
lib/theme/theme-script.ts <head> 同步脚本（首帧不闪）
lib/theme/theme-utils.ts  cookie 读取/写入、初始解析
lib/theme/storage.ts      IndexedDB 自定义背景、压缩、亮度
components/theme/theme-provider.tsx   状态、DOM、auto/random、上传
components/theme/theme-background.tsx 底色/图片/veil/grain
components/theme/theme-switcher.tsx   面板、滚轮、键盘、移动 sheet
```

- 服务端 `cookies()` 决定 `<html data-theme data-mode data-tone>`；
- `<head>` 内联脚本在首帧前再次校正；
- Provider 挂载后读 DOM，不重新随机；
- 切换只改 CSS 变量，不重挂载页面。

## 3. Token

所有颜色走 `--*-rgb` 通道，Tailwind 用 `rgb(var(--ink-rgb) / <alpha-value>)`：

`canvas / ink / muted / surface / surface-strong / line / accent / sage / action / action-text / track / shadow / glass-border / glass-highlight / glass-bg-1 / glass-bg-2 / glass-blur / radius-card / radius-inner`。

玻璃层固定四件套：1px 亮边、内侧高光、柔外阴影、`backdrop-filter: blur + saturate`；不支持 `backdrop-filter` 时提升不透明度降级。

## 4. 面板

- 桌面：464×640，单列 10 行，40px 行高，thumb 30，无内部滚动，全部 10 个主题一屏。
- 移动：底部 sheet，全宽、max 92dvh、header/footer sticky、内容可滚、安全区 padding。
- 滚轮：仅在面板内、阈值 20px、260ms debounce、一次一个；不滚动面板、不 `scrollIntoView`、不跳行。
- 键盘：↑↓ 选择、Enter/Space 确认、Esc 关闭并回焦。
- 切换：双层背景交叉淡入 240ms，颜色 180ms；`aria-live` 提示「已切换到竹影」，面板不关闭。
- `prefers-reduced-motion` 关闭位移与淡入，保留即时切换。

## 5. 自定义底图

- 仅 `jpeg/png/webp`，≤8MB。
- Canvas 压最长边 2560、WebP 0.82（失败回退 JPEG）。
- 存 IndexedDB `lunheng-theme/backgrounds/custom` + meta；不上传服务器、不入库、不打日志。
- 清除后回 `clear` 无图；IndexedDB 不可用时允许 objectURL 本次会话生效，并提示「浏览器未允许本地保存」。
- 通过 canvas 40×40 采样平均亮度 <0.45 自动切 `data-tone=dark`。

## 6. 验证

- `scripts/v4-theme-shot.mjs`：
  - 桌面 panel 464×640.5，10 行全部可见，scrollHeight=clientHeight；
  - 移动 390×640.5，无横向溢出；
  - 滚轮 mono→warm，一次一个；console error 0。
- `scripts/theme-mode-shot.mjs`：
  - auto warm/light；random mono→bamboo，mode 持久；
  - 上传 blob → 刷新 IndexedDB 回读；清除 photo null；
  - 手机 sheet boundingBox 在视口内。
- 截图：`shots/v4-acceptance/theme-panel-1440.png`、`theme-panel-390.png`、`theme-panel-wheel.png`。

## 7. 已知边界

- 第一次加载底图有网络/解码成本，已用 thumb 与 `loading` 降低；离线时回退纯色。
- 自定义图只在本浏览器可用，换设备不同步。
- 底图上的正文对比由 veil + 面板玻璃保证，但极端自上传图仍建议选素玻。
