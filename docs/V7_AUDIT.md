# V7 审计：把 Agent 接成真实调用，并验证部署链路

> 审计时间：2026-12-07  
> 仓库：`D:\传智杯国赛项目`  
> 基线：V6 已完成，HEAD `d1aaac0`，工作树除 V7 提示词外干净。  
> 本文只记录可复核事实；没有真实 Key、GitHub 授权、VPS 与域名之前，不把任何环节写成“已上线”。

## 1. 当前运行态

| 项 | 实测 |
|---|---|
| Docker | `lunheng`，镜像 `lunheng:v7`，healthy，`0.0.0.0:3000->3000` |
| 镜像 ID | `sha256:45ccc89560aa3fc1a0b72b21c2bd502521b37b543e3d14213762f40d9454fdf4` |
| 本机构建 | `.next/BUILD_ID = eL78Vy1fjOeMnGZziBd3v`（Docker 内 `FJkPy8cedf_bebt90TPoT200`） |
| 登录页 | `http://localhost:3000/login` → HTTP 200 |
| Git remote | 无（`git remote -v` 为空） |
| GitHub CLI | 未安装（`Get-Command gh` 无结果） |
| 公网部署 | 无；没有 VPS IP、域名、Coolify 实例 |
| V7 提示词 | `DeepSeek_Harness_V7_Agent_Deploy_提示词.md`，623 行，已读取并跟踪 |

## 2. 密钥现状

- `.env` 中 `AI_API_KEY` 长度为 0，`WHISPER_API_KEY` 长度为 0。
- 已创建 `.env.local` 模板，`AI_API_KEY=` 为空；Next.js 会优先加载 `.env.local` 的空值，因此在填入 Key 前，所有 AI 调用会走 mock。
- `.gitignore` 已包含 `.env`、`.env.local`、`.env.*.local`。
- 本审计不读取、不打印任何 Key 内容。
- 仓库内没有 `NEXT_PUBLIC_AI_API_KEY`，没有客户端直连模型的代码。

## 3. AI 代码现状

### 3.1 已有能力

- `lib/ai/provider.ts`：OpenAI 兼容客户端，`chat.completions`，`response_format=json_object`，20s 超时，`maxRetries=0`，JSON 后 Zod 校验；失败返回 `mock-fallback`。
- `lib/ai/agents.ts`：7 个 Agent 的 system prompt；只有 `judgeEnhancementSchema` 与 `enhanceEvaluation()`。
- `features/training/actions.ts:103`：训练提交后调用 `enhanceEvaluation`，只改 `summary/nextAction/rewrite`，不改确定性分数。
- `lib/simulation/engine.ts`：面试追问为规则函数 `nextInterviewerReply`，尚未经过模型。
- `app/api/knowledge/ask/route.ts`：`buildExtractiveAnswer` 抽取式回答，未接 Librarian。
- `features/english/shadowing-workspace.tsx`：跟读评分在客户端 `scoreShadowing`，没有 Tutor 调用。
- `lib/queries/practice.ts`：今日概念由到期复习/顺序规则选出，没有 Curator。

### 3.2 结论

README / AI_DESIGN 中“7 Agent”目前是**骨架与规则 mock**，不是 7 次真实模型调用。V7 必须补齐 7 个入口，并在 UI 明示 `AI / 规则 / 回退`。

## 4. 7 Agent 现状与目标入口

| Agent | 当前实现 | V7 入口 | 失败回退 |
|---|---|---|---|
| Curator | 无 | `/practice` 今日概念选择 | 现有到期/顺序候选 |
| Coach | 静态提示 | `/training/[conceptId]` 今日提醒 | 静态提示 |
| Interviewer | `nextInterviewerReply` 规则 | 模拟 SSE `/api/simulation/sessions/[id]/turn` | 规则追问 |
| Judge | `enhanceEvaluation` 已接 | 训练提交 | 确定性 Evaluation |
| Tutor | 无 | 跟读评分后 | 静态音素/中式修正 |
| Librarian | 抽取式 | `/api/knowledge/ask` | `buildExtractiveAnswer` |
| Guardian | 无 | 所有 Agent 输出前 | 回退规则结果 |

## 5. 部署现状与边界

- 本项目已有 Dockerfile、docker-compose、entrypoint；V6 容器可在 3000 healthy 运行。
- `docker-compose.yml` 把 `NEXT_PUBLIC_APP_URL` 硬编码为 `http://localhost:3000`；上公网必须改为环境变量。
- SQLite 数据在命名卷 `lunheng-data:/app/data`；单实例，不能多副本。
- 本机是 Windows；Coolify 只能装在 Linux VPS，不能装到 `D:\`。D 盘只能做本机构建/镜像缓存。
- 尚未提供：GitHub 用户名/仓库、VPS 公网 IP/SSH、域名、Coolify 管理员。
- 没有这些输入时，只能完成本地镜像与 compose 验证，不能声称“已上线”。

## 6. 风险与约束

1. 不伪造 AI 调用：无 Key 时一律 `provider=mock`，页面显示“规则结果”。
2. 不伪造部署：没有公网 HTTPS URL 和 Coolify deployment 日志之前，文档只写“本地/待部署”。
3. 不改语音、主题、手机端布局与交互；V7 只加 AI 结果与部署配置。
4. Key 只来自 `.env.local` 或服务端 Secret；不进 Git、截图、日志、构建参数。
5. SQLite 单实例；部署时只能一个容器副本，更新前备份卷。
6. Guardian 必须参与所有 Agent 输出；模型输出先 Zod，再安全校验，再落库/返回。
7. 无 Key、超时、无效 JSON、Guardian 拒绝都必须有确定性回退，不能让页面 500。

## 7. M0 结论与下一步

**M0 未完成项**：用户尚未把真实 Key 写入 `.env.local`；GitHub CLI 未登录；VPS/域名/Coolify 未提供。  
**M0 可继续项**：已可开始实现 Agent 基础设施、7 个入口、mock 回退与 UI 标识；真实调用与部署验收必须等外部输入。

### 需要用户提供（不要发在聊天里的 Key）

1. 把 DeepSeek Key 写入 `.env.local` 的 `AI_API_KEY=`，保存后回复“已写入”。
2. GitHub 个人账号用户名；是否授权我安装/登录 `gh` 并新建 private `lunheng` 仓库。
3. 香港/新加坡 VPS 公网 IP、SSH 用户、域名；是否已安装 Coolify。

没有第 2、3 项时，我会先完成本地 Agent 与 Docker，不写“已部署”。

---

## 8. V7 实施结果（2026-12-08）

### 8.1 密钥

- Key 由用户写入根目录 `.env.local` 的 `AI_API_KEY`，长度 35，`AI_MOCK=0`。
- `.env.local` 被 `.gitignore` 命中；Agent 只读服务端环境变量，不进入客户端 bundle。
- 本文、截图、Git 历史、Docker history 均不含 Key 值；扫描结果见 `docs/V7_SECURITY.md`。

### 8.2 7 Agent

| Agent | 入口 | 真实调用 | 回退 |
|---|---|---|---|
| Curator | `/practice` 今日概念 | ✅ `provider=openai`，reason 可见 | 候选首个 |
| Coach | `/training/[conceptId]` | ✅ Coach 卡 | 静态提示 |
| Interviewer | 模拟 SSE | ✅ AI 追问 | `nextInterviewerReply` |
| Judge | 训练提交 | ✅ AI 复盘，分数不变 | 确定性 Evaluation |
| Tutor | 跟读评分 | ✅ 3 条修正 | 规则音素/中式修正 |
| Librarian | `/api/knowledge/ask` | ✅ AI 综合 + 引用 | 抽取式 |
| Guardian | 每次模型输出前 | ✅ 日志 `safe=true` | 回退规则 |

`runAgent` 统一处理：无 Key → `mock`；真实失败 → `mock-fallback`；输出 Zod；Guardian 拒绝 → 回退；日志只记录 agent/provider/model/latency/version/error。

### 8.3 验证

- `tsc --noEmit`、`next lint`、`vitest run` 38/38、`next build` 19/19。
- 生产 E2E 12/12（`playwright.prod.config.ts`，35.3s）。
- 真实 UI 截图：`shots/v7-acceptance/`（practice/coach/tutor/librarian/judge/settings 1440，simulation room，Docker 页面）。
- 真实 DeepSeek smoke 5/5；Guardian 日志可查。

### 8.4 构建与 Docker

- 本机 BUILD_ID：`eL78Vy1fjOeMnGZziBd3v`（19/19）。
- Docker 镜像 `lunheng:v7`：`sha256:45ccc89560aa3fc1a0b72b21c2bd502521b37b543e3d14213762f40d9454fdf4`。
- 容器内 BUILD_ID：`FJkPy8cedf_bebt90TPoT200`，healthy，`/login` 200。
- 容器内真实 AI：practice 显示 AI 选题，settings 显示 DeepSeek 已连接，console 0。
- `docker compose restart` 后 12s healthy、`/login` 200；settings 仍「DeepSeek 已连接」，`/api/knowledge/ask` 返回 `provider=openai`、`mode=ai`，SQLite 卷数据保留。

### 8.5 尚未完成 / 外部阻塞

- GitHub：已确认账号 `HUYIHAO-2026`；本机无 `gh`、无 remote，未创建仓库、未 push。
- 部署：无 VPS IP/SSH、域名、Coolify 实例；未配置 HTTPS、未产生 deployment 日志。
- 因此 V7 的“公网 HTTPS + push 自动部署”未完成，本文不写“已上线”。

## 9. M0–M6 执行对照

| 阶段 | 结果 |
|---|---|
| M0 | 审计完成；Key 协议建立；Docker v6 基线 |
| M1 | runAgent/Guardian/Zod/缓存/密钥边界 |
| M2 | Judge/Interviewer/Librarian 真实接入 |
| M3 | Curator/Coach/Tutor 接入 |
| M4 | UI 标识、真实 smoke、回归测试 |
| M5 | 本地 Docker v7 build/up；GitHub/VPS/Coolify 因外部输入缺失未执行 |
| M6 | 文档、截图、安全扫描、Git（本地完成；外部部署待输入） |

## 10. 结论

- 本地：7 Agent 均有真实入口，真实 DeepSeek 调用通过；无 Key/失败时回退规则并有 UI 标识。
- 本地：`tsc`、`lint`、Vitest 38、Playwright 12、`next build` 19/19 全部通过。
- 本地：Docker v7 healthy，容器内 AI 真实可用。
- 本地：V7 共 7 条提交（M0 审计 + M1–M6），工作树干净。
- 外部：GitHub 仓库、VPS、域名、Coolify 未配置，**未部署、未上线**。补齐输入后按 `DEPLOYMENT.md` 执行；在此之前不写“自动部署成功”。


