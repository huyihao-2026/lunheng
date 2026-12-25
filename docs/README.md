# 论衡 · 文档索引

> 当前版本 **V16**（2026-12-26）· AI WEB 国赛材料入口  
> 仓库根目录：[README.md](../README.md) · 提交材料目录：[submission/](submission/) · 官方要求整理：[submission/OFFICIAL_REQUIREMENTS.md](submission/OFFICIAL_REQUIREMENTS.md)

## 一、当前有效（评审优先阅读）

| 文档 | 用途 |
|---|---|
| [submission/TECHNICAL_DOC.pdf](submission/TECHNICAL_DOC.pdf) / [Markdown](submission/TECHNICAL_DOC.md) | 技术文档（22 页 / 12 节；封面、架构、AI 方案、测试与部署） |
| [submission/README.md](submission/README.md) | 提交材料总索引、快速体验、提交状态 |
| [submission/REVIEW_MAPPING.md](submission/REVIEW_MAPPING.md) | 六维评分逐项证据、自评与未覆盖项（答辩对齐） |
| [submission/SUBMISSION_CHECKLIST.md](submission/SUBMISSION_CHECKLIST.md) | 提交前检查清单 |
| [submission/TEAM.md](submission/TEAM.md) | 团队信息模板（**提交前必须填真实信息**） |
| [submission/AI_USAGE.md](submission/AI_USAGE.md) | 开发期 AI 使用与产品内能力边界 |
| [submission/DEMO_SCRIPT.md](submission/DEMO_SCRIPT.md) | 5–8 分钟演示脚本 |
| [submission/REPO_PUSH.md](submission/REPO_PUSH.md) | 仓库推送、权限与密钥扫描 |
| [ARCHITECTURE.md](ARCHITECTURE.md) | 当前系统架构与数据流 |
| [VPS_NATIVE_DEPLOY.md](VPS_NATIVE_DEPLOY.md) | **当前线上**：香港 VPS 原生 Node + 原生 faster-whisper + Caddy |
| [TEST_PLAN.md](TEST_PLAN.md) | 当前测试基线：72 单测 / 16 核心 E2E / 3 ASR 真实录音 / 20 路由构建 |
| [COMPETITION_MAPPING.md](COMPETITION_MAPPING.md) | 赛题评分速查入口（详细版在 submission/REVIEW_MAPPING） |
| [ASR.md](ASR.md) · [VOICE.md](VOICE.md) | 语音链路、设备诊断、ASR 质量门 |
| [THEME.md](THEME.md) · [UI_REFERENCE.md](UI_REFERENCE.md) | 主题系统与界面基准 |
| [CONTENT_SOURCES.md](CONTENT_SOURCES.md) | 概念/理论来源 |
| [AI_DESIGN.md](AI_DESIGN.md) · [API.md](API.md) · [CONCEPTS.md](CONCEPTS.md) · [DATA.md](DATA.md) | AI 设计、接口、概念库与数据模型补充 |

## 二、历史记录（不代表当前数字/状态）

以下文件用于追溯迭代，评审时**不要**用它们覆盖当前技术文档或测试基线：

- `V2_*` 到 `V12_*` 的 `*_AUDIT.md`、`*_CHANGELOG.md`：各版本问题与变更；其中旧概念/词/用户数（如 128/24/100/440）、旧测试数（19/2、49/12）已过时。
- [CLOUDFLARE_DEPLOY.md](CLOUDFLARE_DEPLOY.md)、[CLOUDFLARE_STATUS.md](CLOUDFLARE_STATUS.md)：Cloudflare Workers/D1 阶段记录；当前生产入口为香港 VPS。
- [DEPLOYMENT.md](DEPLOYMENT.md)、[VPS_TUNNEL_DEPLOY.md](VPS_TUNNEL_DEPLOY.md)：本机 Docker / SSH 隧道阶段记录与应急回滚；当前生产入口为 VPS 原生部署。
- `V2_AUDIT.md`、`V2_DECISIONS.md`、`V3_CHANGELOG.md`、`V7_SECURITY.md`、`V9_ASR_AUDIT.md` 等：历史审计/安全/ASR 记录。
- [后浪云_HK-2H4G_购买与部署清单.md](后浪云_HK-2H4G_购买与部署清单.md)、[域名选购.md](域名选购.md)：上线采购过程记录。
- [PLAN.md](PLAN.md)、[PROGRESS.md](PROGRESS.md)、[DOCKER_CLEANUP.md](DOCKER_CLEANUP.md)：过程计划与清理记录。
- 历史提示词在 [docs/history/prompts/](history/prompts/)；清理/备份资产在 `.gitignore` 排除的 `backups/`。

## 三、当前数字基线（避免再次过期）

- 概念：**360**（60 深读 + 300 速览）；7 类（52/52/52/52/52/50/50）
- 英语：**120** 词（CET4/CET6 各 60）；组大小 5–50
- 面试场景：**8**；随机话题：**30**；演示学员：**20**
- 测试：Vitest **72** / 核心 Playwright **16** / ASR 真实录音 **3**；`next build` **20 routes**
- 技术文档：**22 页**（PDF ≤30 页）
- 在线：<https://lunhengspeech.xyz>（香港 VPS 原生 Node + faster-whisper；不依赖本机）

> 规则：新增功能或改数据后，先更新 `README.md`、`docs/submission/TECHNICAL_DOC.md`、`docs/submission/REVIEW_MAPPING.md`，再重新导出 PDF；历史审计文件不要回写为“当前”。团队真实信息由负责人填写，不允许编造。
