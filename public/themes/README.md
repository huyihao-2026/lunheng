# 主题背景图

本目录的 6 张底图由项目方提供，用于「论衡」V2 的主题外观演示。源文件位于仓库根目录 `主题背景图/`（不参与构建），此处为语义化命名后的发布版本。

## 文件

| 主题 id | 名称 | JPG | WebP | 缩略图 | 原始尺寸 |
|---|---|---|---|---|---|
| `bamboo` | 竹影 | `bamboo.jpg` | `bamboo.webp` | `thumb-bamboo.webp` | 1692 × 1280 |
| `mist` | 疏雨 | `mist.jpg` | `mist.webp` | `thumb-mist.webp` | 1440 × 810 |
| `cinnabar` | 朱砂 | `cinnabar.jpg` | `cinnabar.webp` | `thumb-cinnabar.webp` | 1692 × 1280 |
| `forest` | 空山 | `forest.jpg` | `forest.webp` | `thumb-forest.webp` | 1440 × 810 |
| `mountain` | 远山 | `mountain.jpg` | `mountain.webp` | `thumb-mountain.webp` | 1699 × 1280 |
| `blossom` | 花窗 | `blossom.jpg` | `blossom.webp` | `thumb-blossom.webp` | 2275 × 1280 |

## 处理

- WebP：质量 82，最长边不超过 2560px；JPG 保留为 fallback。
- 缩略图：最长边 360px，WebP，用于主题切换器，懒加载。
- 首屏只加载当前主题的一张图片，`<picture>` 优先 WebP。
- 底图由 CSS 变量控制的遮罩（`.theme-veil`）保护文字对比度；深色底图自动切换 `data-tone="dark"`。
- 上传背景只写入浏览器 IndexedDB，不进入服务器、数据库或日志。

## 授权说明

图片随本项目交付，仅用于本项目演示与评审。若需对外公开发布或商业使用，请先向项目方确认图片授权范围；代码仓库不额外授予这些图片的再许可。
