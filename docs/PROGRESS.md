# 论衡 · 进度与验收状态

> 更新时间：2026-12-05（Asia/Shanghai）
> 状态：V1 完成；V2（纯白玻璃 / 10 主题 / CET4-6 / 真实空态 / 演示赛季隔离）完成；Docker 已于 2026-12-06 真实构建并启动，容器 healthy。

## 1. 里程碑

| 里程碑 | 内容 | 状态 | 证据 |
|---|---|---|---|
| M0 | 工程、设计系统、导航、认证、Prisma、Demo seed、AI provider | ✅ | `pnpm build`；`/login`；seed 计数 |
| M1 | 练习首页、精讲、笔记、复述、评测、报告 | ✅ | `/practice`、`/training/procedural-justice`、`/sessions/s_demo_report` |
| M2 | 训练入口、随机话题、模拟面试、SSE、三种报告 | ✅ | `/training`、`/training/topic`、`/simulation`、`/sessions/[id]` |
| M3 | 知识库、RAG、引用、笔记导入、自建概念 | ✅ | `/knowledge`、`/knowledge/import`、`/knowledge/new` |
| M4 | 英语词汇、SM-2、跟读、音素/中式修正 | ✅ | `/english/vocabulary`、`/english/shadowing` |
| M5 | 排行榜、资料、徽章、导出、onboarding | ✅ | `/leaderboard`、`/profile`、`/onboarding` |
| M6 | 测试、Docker、文档、响应式、最终验收 | ✅ | 19 单测 + 5 E2E + 18/18 build + 响应式；Docker `lunheng:v3` 容器 healthy、`/login` 200、Demo 直进 `/practice` |
| V2 M1 | 纯白变量层、10 主题、顶栏切换、时间/随机、上传 | ✅ | `shots/v2/theme-*`；`theme-mode-shot.mjs` |
| V2 M2 | 模拟/知识库单列、壳层玻璃、移动端 | ✅ | `shots/v2/final/{simulation,knowledge}-{1440,390}.png` |
| V2 M3 | CET4/CET6、组数/词数、onboarding/profile 自定义 | ✅ | `shots/onboarding-*`、`vocabulary-1440.png` |
| V2 M4 | 440 演示隔离、未上榜、真实观察 | ✅ | `shots/v2/after/leaderboard-1440.png` |
| V2 M5 | 新用户全站空态 | ✅ | `shots/v2/after/*` |
| V2 M6 | V2 测试、文档、截图、Git | ✅ | 19 单测 + 5 E2E + 18/18 build；`docs/V2_AUDIT.md` §8 |

## 2. 关键数字

- 概念 128；深度 24；速览 104；话题 30；场景 8；词 120（CET4 60 / CET6 60）；演示用户 440（仅 demo 会话可见）。
- Demo 演示账号01：Lv.7、812 分、第 128 名、连续 12 天、7/24 徽章、11 条已完成训练 + 模拟记录。
- 报告样例：82 / B+；四维 86/88/74/80；停顿 14；就是×17；236 字/分；与上次 +6。
- 话题报告：81 / B；84/71/90/80。
- 模拟报告：71 / C+；雷达五项；逐轮追问；同场景再面。
- 构建：18/18 静态页面；V2 BUILD_ID `Fu0xKC5MKMijYnsv0A3_s`。
- 测试：Vitest 19 passed；Playwright 5 passed（smoke 2 + V2 3）。

## 3. 已验收清单

- [x] 零 Key 注册 → onboarding → 练习 → 精讲 → 复述（文字）→ 报告。
- [x] 报告「存入知识库」→ 知识库可见 → 提问命中引用。
- [x] 话题 30 秒准备 / 3 分钟 / 报告；不计连续。
- [x] 模拟 SSE 追问 / 实时评分 / 结束 → 面试报告。
- [x] 英语词汇 SM-2 / 小测；跟读文字输入 → 评分。
- [x] 知识库导入笔记、切块、自建概念。
- [x] 排行全部/好友/同水平；资料修改；导出 JSON。
- [x] 未登录拦截；报告 404；导出 Markdown。
- [x] 生产 build + start；字体自托管，不访问 Google。
- [x] 1440/1024/768/390 截图；1024 导航不竖排。
- [x] V2：默认纯白、10 主题、跟随时间/随机、上传 IndexedDB 回读、移动面板。
- [x] V2：新用户练习「今天还没开始/暂无趋势」、排行「未上榜」、知识库 0/空图谱、英语 CET4 第1组 0、跟读「待录音」。
- [x] V2：CET4/CET6 60/60 词书；组数自动、每组词数 5–50；onboarding/profile 自定义分钟与 HH:mm。
- [x] V2：模拟/知识库单列，1440 与 390 无横向滚动。
- [x] V2：demo 440 演示赛季 banner；普通用户永不显示演示榜。

## 4. 截图索引（`shots/`）

| 页面 | 文件 |
|---|---|
| 落地页 | `landing.png`、`landing-prod.png` |
| 登录 | `login.png` |
| 练习 | `practice.png`、`practice-2.png`、`resp-practice-{390,768,1024}.png` |
| 训练入口 | `training-index.png` |
| 精讲 | `training-read.png` |
| 复述 | `training-record.png` |
| 概念报告 | `report.png`、`report-new.png` |
| 话题 | `topic-preview.png`、`topic-report.png` |
| 模拟 | `simulation-setup.png`、`simulation-room.png`、`simulation-room-2.png`、`simulation-report.png` |
| 英语 | `english-vocabulary.png`、`english-shadowing.png`、`english-shadowing-score.png` |
| 知识库 | `knowledge.png`、`knowledge-detail.png`、`knowledge-ask.png`、`knowledge-import.png`、`knowledge-new.png`、`knowledge-note-detail.png`、`knowledge-note-ask.png`、`knowledge-custom.png` |
| 排行 | `leaderboard.png`、`resp-leaderboard-390.png` |
| 资料 | `profile.png` |
| onboarding | `onboarding-1/2/3.png` |
| V2 主题矩阵 | `shots/v2/theme-{mono,warm,cool,bamboo,mist,cinnabar,forest,mountain,blossom,clear}.png`、`theme-panel.png`、`theme-mobile.png`、`theme-upload.png` |
| V2 新用户空态 | `shots/v2/after/{practice,english,leaderboard,knowledge,profile,training,simulation}-{1440,390}.png` |
| V2 demo 全页 | `shots/v2/final/{practice,vocabulary,shadowing,concept,training,topic,simulation,knowledge,leaderboard,profile,report}-{1440,390}.png` |
| V2 审计基线 | `shots/v2/before/*.png` |

## 5. 已知问题与边界

| 问题 | 影响 | 处理 |
|---|---|---|
| `pnpm` 包装命令 exit 1（ignored builds） | 输出仍成功，易误判 | README/TEST_PLAN 说明；以内部命令输出为准 |
| Docker 未本机实跑 | 不能声称容器已验证 | Dockerfile 按普通 build 编写；文档明确待复验 |
| 真实麦克风未自动化 | E2E 用文字输入 | 录音链路需真机 Chrome 手工验证 |
| 跟读评分为文本/时长近似 | 不是声学评分 | UI 与文档明示 |
| RAG mock embedding 语义弱 | 长笔记召回依赖关键词 | 有 Key 可替换 embedding |
| 排行分数为 seed 设定 | 不是实时加权计算 | 文案/文档标注演示数据 |
| 练习首页「今日只练」CTA 在当天已完成时仍可再练 | 产品允许重练，但与「只练一次」略冲突 | 可改为「再练一次」；当前不阻塞 |
| 报告页较长，1600×1000 需滚动 | 视觉验收接受 | 关键信息首屏；细节下滚 |
| 浅色底图顶部小字对比一般 | mist/cinnabar/blossom 极亮区域 | 已加 380px scrim；正文与顶栏对比达标 |
| 主题上传依赖 IndexedDB | 浏览器禁用时仅当前会话有效 | UI 明确提示「浏览器未允许本地保存」 |
| 440 演示学员仍是 seed | 不是实时排行数据 | 仅在 demo 会话显示，普通用户看不到 |

## 6. 下一步（若有更多时间）

1. Docker 实跑 + 截图；`docker compose exec app pnpm db:seed`。
2. 真机麦克风/移动端安全区验证；push-to-talk。
3. 真实模型链路：接入一个 Key 跑 Judge/Interviewer，记录 `AiCallLog`。
4. 排行榜改为实时「连续×质量」加权，seed 只保留演示基线。
5. 知识库 embedding 升级为真实向量；保留 0.55/0.45 混合。
6. 报告页拆分组件、减少首屏高度；深色模式（当前明确不做）。
7. V2.1：让排行榜从真实训练实时计算加权分；把 440 人改成可选「演示赛季」独立种子。
