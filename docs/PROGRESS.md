# 论衡 · 进度与验收状态

> 更新时间：2026-12-07（Asia/Shanghai）
> 状态：V5 完成；V1–V4 保留为历史阶段。

## 1. 里程碑

| 阶段 | 内容 | 状态 | 证据 |
|---|---|---|---|
| V1 M0 | 工程、设计系统、导航、认证、Prisma、Demo seed、AI provider | ✅ | `next build`、`/login`、seed 计数 |
| V1 M1 | 练习首页、精讲、笔记、复述、评测、报告 | ✅ | `/practice`、`/training/procedural-justice`、`/sessions/s_demo_report` |
| V1 M2 | 训练入口、随机话题、模拟面试、SSE、三种报告 | ✅ | `/training`、`/training/topic`、`/simulation`、`/sessions/[id]` |
| V1 M3 | 知识库、RAG、引用、笔记导入、自建概念 | ✅ | `/knowledge`、`/knowledge/import`、`/knowledge/new` |
| V1 M4 | 英语词汇、SM-2、跟读、音素、中式修正 | ✅ | `/english/vocabulary`、`/english/shadowing` |
| V1 M5 | 排行、资料、徽章、导出、onboarding | ✅ | `/leaderboard`、`/profile`、`/onboarding` |
| V2 M1–M6 | 墨白玻璃、10 主题、CET4/6、演示赛季、真实空态 | ✅ | `docs/V2_AUDIT.md`、`shots/v2/` |
| V3 M1–M6 | 纯白主题、字号体系、头像、主题面板、容器路径 | ✅ | `docs/V3_CHANGELOG.md`、`shots/v3/` |
| V4 M0 | 审计 V3 基线、保留路由修复 | ✅ | `docs/V4_AUDIT.md`、`938cf9e` |
| V4 M1 | 语音状态机、录音回放、ASR 兜底 | ✅ | `docs/VOICE.md`、`da65815` |
| V4 M2 | 全站 16px、主题面板 10 项一屏 | ✅ | `docs/THEME.md`、`3f33f7a` |
| V4 M3 | 隐藏 BUG、路由/标签矩阵 | ✅ | `d8792e2`、`shots/v4-acceptance/` |
| V4 M4 | 概念库 360（60 deep + 300 brief） | ✅ | `docs/CONCEPTS.md`、`ad22d9d` |
| V4 M5 | Docker 真实 build/up/restart | ✅ | `docs/DOCKER.md`、`7c9ed45` |
| V4 M6 | 最终 QA、文档、Git | ✅ | `e10920b`、`shots/v4-acceptance/` |
| V5 M0 | 今日/设置/手机审计，390/360/430 基线 | ✅ | `docs/V5_AUDIT.md` |
| V5 M1 | 今日页收敛：CoachNote、删红圈/右 NOTE | ✅ | `shots/v5-acceptance/practice-*` |
| V5 M2 | `/profile` 与 `/settings` 拆分 | ✅ | `AccountTabs`、`shots/v5-acceptance/settings-*` |
| V5 M3 | 手机壳层：60px header、62px tabbar、360 无横溢 | ✅ | `shots/v5-acceptance/{390,360,430}` |
| V5 M4 | 知识库 12 条分页、模拟/训练/词汇手机重排 | ✅ | 30 次手机审计 |
| V5 M5 | 最终 QA、E2E 8、Docker v5 | ✅ | `G06KrMGxB4AKGFgePOuOp`、`8bf649659e86` |
| V5 M6 | 文档、截图、Git | ✅ | `docs/V5_CHANGELOG.md` |

## 2. 关键数字

| 项 | 值 |
|---|---|
| 概念 | 360（7 类 52/52/52/52/52/50/50） |
| 深度精讲 / 速览 | 60 / 300 |
| 话题 / 面试场景 | 30 / 8 |
| 英语词 | 120（CET4 60 / CET6 60） |
| Demo 训练记录 | 12 条（11 条已完成的训练/英语 + 报告） |
| Demo 排行 | 第 128 名，812 分，连续 12 天 |
| 演示赛季 | 440 位，仅 demo 会话可见 |
| 页面 | 19/19 静态/动态路由 |
| 单元测试 | 28 |
| E2E | 5 |
| 构建 | `G06KrMGxB4AKGFgePOuOp`（host）；`lAPU48WcnNmFdijJzp6Bj`（Docker v5） |
| Docker | `lunheng:v5`，`8bf649659e86`，healthy，38.6s build |
| 手机审计 | 390/360/430 × 10 页，30/30 无横溢、console 0 |

## 3. V4 验收证据

- 字号：661 处 16px；12px 仅品牌标签；`text-[13px]/14px` 为 0。
- 主题：桌面 464×640、10 行全可见、无内部滚动；移动 390×676 sheet；滚轮一次一个。
- 语音：fake mic 4s、63KB、blob 回放、停止后转文字、提交报告；`/api/asr` 401/未配置降级。
- 路由矩阵：18 页 200/307，console/pageerror/404 = 0；标签矩阵通过。
- 新用户：排行未上榜、知识库 0/空图谱、英语 CET4 第 1 组 0、练习「今天还没开始」。
- Docker：build 49.2s、healthy 12s、seed 360、登录 200、restart 数据保留。

## 4. 截图索引

| 内容 | 路径 |
|---|---|
| V4 11 页 1440 | `shots/v4-acceptance/{practice,training,topic,concept,simulation,vocabulary,shadowing,knowledge,leaderboard,profile,report}-1440.png` |
| V4 11 页 390 | `...-390.png` |
| V4 主题面板 | `theme-panel-1440.png`、`theme-panel-390.png`、`theme-panel-wheel.png` |
| V4 语音 | `voice-recording-1440.png`、`voice-recorded-1440.png` |
| V4 Docker | `v4-docker-login.png`、`v4-docker-practice.png`、`v4-docker-knowledge.png` |
| V2 主题矩阵 | `shots/v2/theme-*` |
| V2 改版前 | `shots/v2/before/*` |

## 5. 已知问题与边界

| 问题 | 影响 | 处理 |
|---|---|---|
| pnpm 包装命令 exit 1（ignored builds） | 输出仍成功，易误判 | README/TEST_PLAN 说明，以内部命令输出为准 |
| 真实麦克风未覆盖所有浏览器 | Web Speech 可用性差异 | 录音一定保留 + 文字一定可输入；fake mic 自动化 |
| Whisper/真实模型无 Key | 未跑真实转写/模型 | 401、未配置、mock 路径已测；文档明示 |
| 360 概念 AI 辅助撰写 | 学术表述需复核 | 结构/来源/重复校验；抽检建议 |
| Docker 镜像 1.83GB | 体积偏大 | 优先离线可运行；后续可多阶段瘦身 |
| 排行分数为 seed 设定 | 非实时加权 | 文案/文档标注演示数据；普通用户看不到 440 |
| 主题上传只存本机 | 换设备不同步 | UI 说明「只存本机」 |
| 报告页较长 | 1600×1000 需滚动 | 关键信息首屏，细节下滚 |

## 6. 下一步（若有更多时间）

1. 真实 Whisper/模型接入，记录 `AiCallLog`。
2. 真机移动端安全区与 push-to-talk。
3. 排行从真实训练实时计算；演示赛季独立种子。
4. 多阶段 Docker 镜像瘦身。
5. 概念库人工学术复核与引用补全。
