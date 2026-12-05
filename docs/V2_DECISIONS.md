# V2 设计决策（ADR）

## ADR-01 主题只在前端，不新增后端

**决定**：10 套主题、跟随时间、随机、本地底图上传全部在浏览器完成；cookie `lh_theme` / `lh_theme_mode` 与 IndexedDB 是唯一持久化位置，不新增表、不写服务端日志。

**原因**：主题是外观偏好，不是学习数据；上传底图属于用户本地资产，不应进入服务器。

## ADR-02 用 CSS 变量 + RGB 通道，而不是重写组件

**决定**：`html[data-theme]` 定义全套 `--*-rgb` / alpha / shadow / radius 变量；Tailwind 颜色映射为 `rgb(var(--x-rgb) / <alpha-value>)`。

**原因**：保留 V1 组件与页面结构，避免 18 个页面逐一重写；同时让 10 套主题共用一套 DOM。

## ADR-03 服务端 cookie 决定首帧主题

**决定**：`app/layout.tsx` 读 cookie → `<html data-theme data-mode data-tone>`；`<head>` 最前的 inline script 处理 auto/random 与本地存储，`suppressHydrationWarning` 只加在 `<html>`。

**原因**：避免刷新时先渲染默认主题再跳变；random 在首帧脚本里抽一次，Provider 读 DOM 初值，不再二次随机。

## ADR-04 默认「墨白」，不用纯黑纯白

**决定**：默认 mono：canvas `229 228 225`、surface `250 250 248`、ink `37 35 31`、action `38 35 31`；主按钮为深墨底暖白字。

**原因**：符合 V2「偏黑白、非纯黑白」；纯 `#000/#fff` 会显得硬、廉价，也不适合长时间阅读。

## ADR-05 玻璃必须有边缘、内高光、外阴影

**决定**：`.glass` 不是 `backdrop-filter` 单层，而是半透明渐变 + 1px 亮边 + 内高光 + 内阴影 + 柔外阴影 + blur/saturate；`@supports not` 时回退不透明。

**原因**：只做模糊会变成「毛玻璃贴纸」，没有厚度；V2 要求可触摸的厚玻璃。

## ADR-06 浅色底图必须加顶部 scrim

**决定**：`.theme-veil::before` 在顶部 380px 叠加 canvas 0.96→0.78 的渐变；深色主题用更低的画面透明度但同一套变量。

**原因**：mist / cinnabar / blossom 的高光区域会吞掉 9–10px 的小字；scrim 保留图片的同时保证标题区对比度。

## ADR-07 上传底图只存 IndexedDB，失败时降级为本会话 objectURL

**决定**：上传先压缩到最长边 2560 / WebP 0.82，写 `lunheng-theme/backgrounds/custom`；IndexedDB 不可用时仍应用当前会话，并明确提示不会持久保存。不上传、不入库、不日志。

**原因**：隐私边界；同时避免「浏览器禁用 IndexedDB 就完全不能用」的硬失败。

## ADR-08 英语从「水平」拆成「目标词书」

**决定**：删除 A1–C2 语义，新增 `User.englishTarget`（CET4/CET6）与 `Word.level`（CET4/CET6）；`englishLevel` 只作为兼容字段保留。词库 120 词，四级 60、六级 60；组大小 `wordGroupSize` 5–50，组数 `ceil(bookTotal / size)`。

**原因**：用户选的是「我要练哪本书」，不是「我是什么水平」；旧模型把两者混在一起，导致新用户永远第 3 组、B2、79 记忆。

## ADR-09 新用户没有数据就是 0，不用「示例基线」填空

**决定**：retention、weeklyCounts、weak、streak、trend、rank、percentile、observation 全部从真实记录派生；无记录返回 `null`/0/空数组，UI 显示「— / 暂无 / 未上榜 / 空态」。

**原因**：V2 的核心验收是「新用户看到真实的空」；假基线会误导用户，也违反不伪造数据原则。

## ADR-10 440 学员是「演示赛季」，不是真实用户

**决定**：`User.isDemo` 隔离；`seed.ts` 默认只写官方内容与 1 个 Demo 账号；`seed-demo.ts` 才写 440 位 `isDemo=true` 的学员；排行榜默认排除演示数据，只有演示账号可见并显示 banner。

**原因**：保留参考图里的 128 名 / 812 分演示效果，同时不让真实新用户看到 440 个假人。

## ADR-11 词书顺序按词频，不按 id

**决定**：`bookWords` 按 `frequency desc, lemma asc` 排序；Demo 的 WordProgress 用 `curatedCet6` 映射到词频序前 20。

**原因**：词书是学习材料，首词应是最常见/最该学的词；按 id 会让 `decline` 排在 `ubiquitous` 前面，且组与进度错位。

## ADR-12 保留 V1 的 Agent / 评测 / SRS / RAG

**决定**：V2 只改视觉、信息架构、数据语义与空态，不改 7 Agent、确定性评分、SM-2、混合检索；新增字段与查询参数，不重写引擎。

**原因**：V1 的功能闭环已通过验收，V2 的题目是「换一层光，不换内容」；重写会引入回归风险。

## ADR-13 参考海报不可得时按文字执行

**决定**：`refs/ui/` 只有 10 张 UI 图与 README，没有 `m00654` 海报源文件；V2 按提示词 §3 的材质、光效、玻璃描述实现，不伪造海报引用。

**原因**：诚实记录素材缺口，避免把「想象的海报」说成参考图。
