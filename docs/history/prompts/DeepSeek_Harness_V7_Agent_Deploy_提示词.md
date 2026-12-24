# 论衡 V7：7 个 Agent 接入 DeepSeek + 长期部署提示词

> 给另一条 DeepSeek Harness 会话执行。  
> 工作目录：`D:\传智杯国赛项目`。  
> 目标：把现有“Agent 骨架”接成真正可运行的 7 Agent 系统；用 DeepSeek API；完成 GitHub + 香港 VPS + Coolify 的长期自动部署。  
> 不要重写项目；不要伪造 AI 调用；不要把 API Key 写进任何提交物。

---

## 0. 执行契约

1. **先读代码、先跑现有项目，再改。** 不要只看文档。
2. **不要先问“要不要做”。** 只有下面 0.1/0.2 两个外部条件需要向用户确认一次。
3. **不要重写项目。** 保留现有页面、数据、Docker、SQLite、V5/V6 成果。
4. **不要伪造 AI 成功。** 没有 Key、Key 无效、模型超时，都必须走 mock/fallback，并在 UI 标注真实 provider。
5. **不要伪造部署成功。** 没有公网 HTTPS、没有自动部署记录，就不能写“已上线”。
6. 先建 `docs/V7_AUDIT.md`，记录：
   - `git status`、`git log -8`；
   - 当前 `.env` 中哪些 Key 为空（只写变量名，不写值）；
   - 现有 AI 调用点、Agent 定义、Docker 状态；
   - 当前线上/本地 URL。
7. 每个里程碑跑：
   ```bash
   node node_modules/typescript/bin/tsc --noEmit
   node node_modules/vitest/vitest.mjs run
   ```
   有 pnpm 时再跑 `pnpm lint`、`pnpm build`。
8. 视觉/功能验收：1440 + 390 截图；AI 页面必须有“AI / 规则”标识。

### 0.1 GitHub：用个人账号，新建仓库，不新建账号

**默认方案：使用用户本人的 GitHub 账号，新建一个独立仓库 `lunheng`。**

不要新建一个 GitHub 账号。原因：

- 比赛要求公开仓库、完整 Git 历史、README、环境变量模板；
- 新账号没有历史、没有身份，答辩时反而不好解释；
- 个人账号 + 新仓库可以做到“隔离项目、保留个人身份”。

执行时：

1. 先跑 `gh auth status`。
2. 未登录就让用户完成 `gh auth login`；**不要向用户索要 GitHub 密码**。
3. 确认仓库名（默认 `lunheng`）和可见性：
   - 开发期 private；
   - 提交比赛前切 public；
   - 公开前必须完成 §8 的密钥扫描。
4. 新建并推送：
   ```bash
   gh repo create <GITHUB_USER>/lunheng --private --source=. --remote=origin --push
   ```
   如果用户已有仓库，改用用户给的 URL；不要覆盖。
5. 如果用户明确要求“新建 GitHub 账号”，停止并让用户自己注册；不要代注册。

### 0.2 Coolify 与 D 盘：先说明一个硬限制

**Coolify 是 Linux/Docker 服务，不能作为生产服务“安装到 Windows D 盘”。**

方案 B 的生产拓扑必须是：

```text
GitHub（个人账号，新仓库）
        ↓ push
香港/新加坡 Linux VPS（Ubuntu 22.04，2C4G）
        ↓
Coolify（安装在 VPS 的 Linux 磁盘）
        ↓
Docker Compose（app + SQLite 持久卷）
        ↓
HTTPS 域名
```

“D 盘”只能用于以下两种情况：

- **本机代码目录**：`D:\传智杯国赛项目`，这是开发目录，不是部署目标；
- **本机 Docker Desktop 的磁盘镜像位置**：可以改到 `D:\Docker\...`，仅本地测试，不是长期公网。

如果用户坚持“Coolify 装在 D 盘”，只能做 **Windows + Docker Desktop + WSL2 的本地测试**，不能称为方案 B 的长期部署。执行会话必须明确说明，不能假装装上了。

D 盘本地测试（可选，不作为交付）：

```text
Docker Desktop → Settings → Resources → Advanced
→ Disk image location 改为 D:\Docker\DockerDesktopWSL
→ Apply & restart
```

生产环境不要用这个本机方案。

---

## 1. 当前事实（先核实，不要照抄文档）

### 1.1 Agent 现状

- `lib/ai/provider.ts`：真实 OpenAI 兼容调用；无 Key 走 mock；Zod 校验；失败回退。
- `lib/ai/agents.ts`：定义了 7 个 Agent 的 system prompt；
- 但**只有 Judge 真正调用模型**：
  - `features/training/actions.ts:103` → `enhanceEvaluation()`；
  - `lib/ai/agents.ts:63-83`。
- 模拟面试：`features/simulation/actions.ts` 使用 `lib/simulation/engine.ts`，是规则引擎，没有调用 Interviewer Agent。
- 知识库：`app/api/knowledge/ask/route.ts` 使用 `buildExtractiveAnswer`，是抽取式 RAG，没有 LLM。
- 英语：没有 Tutor Agent 调用。
- `.env` 当前 `AI_API_KEY=""`、`AI_MOCK="auto"`，所以实际全走确定性 mock。
- `README.md:113` 写“7 个 Agent + HeadCoach 走模型”，与代码不一致；必须修文档或补实现。

### 1.2 语音现状

- `features/training/use-recorder.ts` 已有 MediaRecorder、音量、计时、回放、Web Speech、`/api/asr` 批量兜底。
- 但 `.env` 是 `ASR_PROVIDER="browser"`，`serverAsrEnabled=false`，浏览器转写失败时不会走服务端。
- 本次不重写语音；只要求 Agent 不要在语音失败时崩溃，保留“录音 + 文本可编辑 + 规则评测”。

### 1.3 部署现状

- `Dockerfile`、`docker-compose.yml`、`docker-entrypoint.sh` 已存在；
- `docker-compose.yml:17` 把 `NEXT_PUBLIC_APP_URL` 硬编码成 `http://localhost:3000`，**部署前必须改**；
- SQLite 数据在命名卷 `lunheng-data:/app/data`；
- 生产 `NODE_ENV=production` 时登录 Cookie 是 `secure`，**必须 HTTPS**；
- 浏览器麦克风也要求 HTTPS；HTTP + IP 部署不可用。

---

## 2. 目标与验收

### 2.1 Agent 目标

7 个 Agent 全部有：

- 独立的 system prompt；
- 独立的 model / temperature / max tokens / timeout；
- 明确的输入 schema 和输出 schema；
- 真实的调用入口（不是只定义常量）；
- mock/fallback；
- Guardian 安全检查；
- UI 标识（AI / 规则 / 回退）；
- 测试。

### 2.2 部署目标

- GitHub 个人账号 + 新仓库；
- 香港/新加坡 VPS + Coolify；
- HTTPS 域名；
- push 到 main 自动 build + deploy；
- SQLite 持久卷；
- 单实例；
- 密钥只在服务端；
- 重启/重新部署不丢数据。

### 2.3 非目标

- 不重写语音实时识别（另开任务）；
- 不扩概念库；
- 不重做主题/手机端；
- 不把项目改成 Postgres/Vercel。

---

## 3. 密钥协议（第一步，必须严格执行）

### 3.1 先向用户索要 DeepSeek API Key

执行会话在开始 Agent 改造前，先对用户说：

```text
请把你的 DeepSeek API Key 写入 D:\传智杯国赛项目\.env.local 的 AI_API_KEY= 后面，
不要发到聊天里，不要写进 README、提示词、截图或 Git。
写好后回复“已写入”，我只读取变量名和调用结果，不会回显 Key。
```

如果用户已经把 Key 发到聊天里：

- 不要复制到任何文件；
- 提醒用户这条消息可能已被记录，建议**立即在 DeepSeek 控制台轮换 Key**；
- 让用户把新 Key 写入 `.env.local`。

**用户提供的账户 ID 不是 API Key。** 账户 ID 不能调用 API；真正需要的是 `sk-...` 形式的 API Key。账户 ID 也不要写入仓库、文档、截图；只放在用户自己的密码管理器里。

### 3.2 Key 的存放位置

- 本地开发：`.env.local`（Next.js 自动加载），加进 `.gitignore`；
- Docker/服务器：服务器上的 `.env` 或 Coolify 的 Secret/Environment，权限 `600`；
- 示例文件：`.env.example` 只写 `AI_API_KEY=""`，绝不写真实值；
- 禁止：`NEXT_PUBLIC_AI_API_KEY`、客户端 `fetch` 直连 DeepSeek、README、PDF、视频、截图、Git 历史、Docker build arg、错误日志。

### 3.3 检查清单

```bash
git check-ignore -v .env.local .env
git grep -n "sk-" || true
git log -p --all | grep -n "sk-" || true
grep -R "AI_API_KEY" .next/static 2>/dev/null || true
```

要求：

- `sk-` 不出现在源码、文档、测试快照、截图；
- `.next/static` 没有 Key；
- Docker 镜像层没有 Key：
  ```bash
  docker history --no-trunc lunheng:v7 | grep -i "api_key" || true
  ```
- 日志里只打印 `provider/model/latency`，不打印 Key、Authorization、完整请求体。

### 3.4 如果泄漏

1. 立即在 DeepSeek 控制台轮换 Key；
2. 从 `.env.local`/服务器环境替换；
3. 如果已提交 Git：不要只 `git rm`，要用 `git filter-repo` 清历史，再强推；
4. 重新跑 §3.3；
5. 在 `docs/V7_SECURITY.md` 记录“已轮换”，不要记录旧 Key。

---

## 4. Agent 架构

### 4.1 新增文件

```text
lib/ai/agent-config.ts      # 7 个 Agent 的模型/温度/上限/超时/版本
lib/ai/run-agent.ts         # 统一调用、Zod、超时、重试、trace
lib/ai/head-coach.ts        # 编排：选 Agent、串 Guardian、预算控制
lib/ai/schemas.ts           # 每个 Agent 的输入/输出 schema
lib/ai/prompts.ts           # 可选：把 agents.ts 的 system 拆出来
```

### 4.2 Agent 配置表

| Agent | 触发点 | 输出 | 降级 |
| --- | --- | --- | --- |
| Curator | 今日练习选题 | `{ conceptSlug, reason, focus }` | 现有确定性选题 |
| Coach | 概念精讲页的“今日提示/复述引导” | `{ brief, example, question }` | 现有静态提示 |
| Interviewer | 模拟面试下一轮 | `{ question, pressure, reason }` | 现有 `engine.ts` |
| Judge | 训练提交后的解释/改写 | `{ summary, nextAction, rewrite[] }` | 现有 deterministic evaluation |
| Tutor | 英语跟读后的表达建议 | `{ corrections[], pronunciationTips[], rewrite }` | 现有规则 |
| Librarian | 知识库问答 | `{ answer, citations[] }` | 现有抽取式 RAG |
| Guardian | 所有 AI 输出返回前 | `{ safe, reason, revised? }` | 直接拦截/回退 |
| HeadCoach | 编排器 | `{ route, agent, ok, fallback }` | 不调用模型，规则路由 |

建议默认：

```ts
{
  model: "deepseek-chat",
  temperature: 0.3-0.6,
  maxTokens: 600-1200,
  timeoutMs: 20_000,
  maxRetries: 0,
}
```

不要用 `deepseek-reasoner` 做 JSON 输出，除非已验证 `response_format` 兼容；优先 `deepseek-chat`。

### 4.3 `runAgent` 统一入口

```ts
type AgentKey = "curator" | "coach" | "interviewer" | "judge" | "tutor" | "librarian" | "guardian";

async function runAgent<T>(input: {
  agent: AgentKey;
  user: string;
  schema: ZodType<T>;
  mock: () => T;
  signal?: AbortSignal;
}): Promise<{ data: T; provider: "openai" | "mock" | "mock-fallback"; model: string; latencyMs: number }>
```

要求：

- 只读 `process.env.AI_API_KEY`，不读 `NEXT_PUBLIC_*`；
- 传 `baseURL: process.env.AI_BASE_URL`；
- 超时 20s；失败回退 mock；
- 记录 `agent/model/latency/provider/errorCode`，不记录 Key；
- 输出必须过 Zod；
- 所有 Agent 输出先过 Guardian，再过业务 schema；Guardian 失败则回退。

### 4.4 HeadCoach

不是第 8 个“聊天角色”，而是**编排器**：

```text
route(intent) → 选 agent
→ runAgent
→ Guardian 审核
→ 业务校验
→ 成功则返回；失败则使用 fallback
```

要求：

- 每次用户动作最多 2 次模型调用（主 Agent + Guardian）；
- 同一个 session 内相同输入可缓存 5 分钟；
- 失败不阻塞页面；
- trace 写入 `session.traceJson` 或日志，字段不含 Key。

---

## 5. 7 个 Agent 的落地

### 5.1 Curator

- 入口：`lib/queries/practice.ts` 的今日选题。
- 输入：用户目标、最近 7 天练习、掌握度、未复习概念。
- 输出：只选 1 个 `conceptSlug` + 一句理由 + 一个 focus。
- 约束：只能从数据库已有概念中选，不能编造 slug。
- 降级：现有 candidate/fallback。

### 5.2 Coach

- 入口：`app/(app)/training/[conceptId]/page.tsx` 的“今日提示/复述引导”。
- 输入：概念标题、定义、用户最近问题。
- 输出：一句 brief、一个生活例子、一个复述问题。
- 约束：不得改写概念定义中的事实；不得编造引用。
- 降级：现有静态提示。

### 5.3 Interviewer

- 入口：`app/api/simulation/sessions/[id]/turn/route.ts`。
- 输入：场景、岗位、历史对话、最近回答、压力面开关。
- 输出：一个问题 + 压力级别 + 一句追问理由。
- 约束：一次只问一个问题；不得进行心理诊断/招聘结论。
- 降级：现有 `lib/simulation/engine.ts`。
- SSE 流式：先返回规则开场，再流式发送模型追问；失败时无缝回退规则。

### 5.4 Judge

- 已有 `enhanceEvaluation`；保留“分数由确定性指标决定”。
- 只让模型写 summary / nextAction / rewrite；不得改 overall/scores。
- 降级：现有 deterministic evaluation。

### 5.5 Tutor

- 入口：`features/english/shadowing-workspace.tsx` 评分后。
- 输入：原句、用户转写、音素/重音/流利度分。
- 输出：最多 3 条表达修正 + 1 条发音提示 + 一句改写。
- 约束：不承诺声学级评分；发音分数仍用现有规则。
- 降级：现有规则文案。

### 5.6 Librarian

- 入口：`app/api/knowledge/ask/route.ts`。
- 先检索，再把 `sources` 传给模型；输出 `answer` + `citations[]`。
- 约束：只能引用给定 sources；没有资料就说不知道；不得编造。
- 降级：现有 `buildExtractiveAnswer`。

### 5.7 Guardian

- 在每个 Agent 输出返回前运行。
- 检查：心理诊断、招聘结论、伪造引用、绝对化承诺、泄露 Key、攻击性内容。
- 输出：`{ safe, reason, revised? }`。
- `safe=false` 时回退到规则文案；不要直接把原输出展示给用户。

### 5.8 UI 与可观测性

- 每个 AI 结果旁显示小标签：
  - `AI`（provider=openai）；
  - `规则`（mock）；
  - `回退`（mock-fallback）。
- 失败提示：“AI 暂时不可用，已使用规则结果；你的内容没有丢。”
- 不要显示 Key、Authorization、完整 prompt。
- 管理页/设置页可显示“AI 已连接/未连接”，不显示 Key。

---

## 6. 测试

### 6.1 无 Key（mock）

- `AI_MOCK=1` 或 Key 为空：
  - 7 个入口都能返回；
  - 页面不报错；
  - 标签为“规则”；
  - 分数与现有 deterministic 结果一致。

### 6.2 有 Key（DeepSeek）

- `AI_MOCK=0` + `.env.local` 的 Key：
  - Curator 返回合法 slug；
  - Interviewer 返回一个问题；
  - Judge 返回 summary/nextAction/rewrite；
  - Tutor 返回修正；
  - Librarian 返回 answer + citations；
  - Guardian 能拦截一条测试用的不安全输出；
  - 每个输出过 Zod；
  - 不打印 Key。

### 6.3 失败回退

- 把 `AI_BASE_URL` 改成无效地址：
  - 页面仍可用；
  - 标签“回退”；
  - 不白屏；
  - 错误日志不含 Key。

### 6.4 安全检查

```bash
git grep -n "sk-" || true
git log -p --all | grep -n "sk-" || true
grep -R "AI_API_KEY" .next/static 2>/dev/null || true
```

---

## 7. GitHub：个人账号 + 新仓库

### 7.1 推荐

- 用个人 GitHub 账号；
- 新建 `lunheng` 仓库；
- 开发期 private，提交前 public；
- 不新建 GitHub 账号；
- 不把旧项目的无关历史带进来（新仓库从 V7 开始干净提交）。

### 7.2 操作

```bash
cd D:\传智杯国赛项目
git status
gh auth status
# 未登录：gh auth login
gh repo create <GITHUB_USER>/lunheng --private --source=. --remote=origin --push
```

如果用户已经有仓库：

```bash
git remote add origin <USER_REPO_URL>
git push -u origin main
```

要求：

- `.gitignore` 包含 `.env`、`.env.local`、`.next`、`node_modules`、`data/*.db`、`shots/tmp`；
- `.env.example` 只有空值；
- `README` 不出现任何 Key；
- 提交前跑 §3.3；
- 比赛提交前把 repo 切 public，确认历史无 Key。

---

## 8. 部署：方案 B（香港 VPS + Coolify）

### 8.1 目标拓扑

```text
GitHub personal repo
  → Coolify (Hong Kong VPS, Ubuntu 22.04, 2C4G)
  → Docker Compose
  → app:3000
  → Caddy/Traefik HTTPS
  → SQLite volume /app/data
```

### 8.2 服务器

- 香港/新加坡轻量服务器，2C4G，Ubuntu 22.04；
- 磁盘 ≥40GB；
- 开放 22/80/443；
- 域名 A 记录指向服务器；
- 不需要中国大陆备案（香港）；
- 不要在 HTTP + IP 上跑生产。

### 8.3 安装 Docker + Coolify

以官方最新文档为准；基本命令：

```bash
ssh root@SERVER_IP
apt update && apt upgrade -y
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

安装完成后访问：

```text
http://SERVER_IP:8000
```

创建管理员账号，绑定 GitHub App。  
Coolify 数据在服务器磁盘（通常是 `/data/coolify`），**不在 Windows D 盘**。

### 8.4 创建资源

1. New Project → `lunheng`；
2. New Resource → Docker Compose；
3. 连接 GitHub repo，分支 `main`；
4. Compose 文件：`docker-compose.yml`；
5. 域名：`https://lunheng.example.com`；
6. 持久卷：`lunheng-data:/app/data`；
7. 健康检查：`/login`；
8. 单实例，不要扩容多副本（SQLite 单写）。

### 8.5 环境变量

在 Coolify 的 Environment/Secrets 中设置，不要提交：

```env
DATABASE_URL=file:/app/data/app.db
AUTH_SECRET=<openssl rand -base64 32>
NEXT_PUBLIC_APP_URL=https://lunheng.example.com
NODE_ENV=production

AI_MOCK=0
AI_API_KEY=<DeepSeek Key>
AI_BASE_URL=https://api.deepseek.com/v1
AI_MODEL_FAST=deepseek-chat
AI_MODEL_DEEP=deepseek-chat

ASR_PROVIDER=whisper
WHISPER_API_KEY=<Whisper Key>
WHISPER_BASE_URL=https://api.groq.com/openai/v1
WHISPER_MODEL=whisper-large-v3-turbo
```

注意：

- `NEXT_PUBLIC_APP_URL` 必须是 HTTPS 域名；
- `docker-compose.yml` 里当前硬编码的 `http://localhost:3000` 必须改成：
  ```yaml
  NEXT_PUBLIC_APP_URL: "${NEXT_PUBLIC_APP_URL}"
  ```
  或直接删掉该 environment，让 Coolify 注入；
- `AUTH_SECRET` 不能用示例值；
- 不要用 `NEXT_PUBLIC_AI_API_KEY`；
- `ASR_PROVIDER` 先设为 `whisper` 让语音有兜底；如果 Key 没有，保持 `browser`，但要在 UI 说明。

### 8.6 自动部署

在 Coolify 资源里：

- 开启 `Auto Deploy`；
- 确认 GitHub webhook 已创建；
- push 到 `main` 后触发 build；
- build 成功自动替换容器；
- 保留旧 deployment 以便回滚。

验收：

1. 改一行页面文案并 push；
2. 等 Coolify deployment 成功；
3. 刷新线上页面看到新文案；
4. `docker compose ps` 为 healthy；
5. SQLite 数据仍在。

### 8.7 数据备份

```bash
# 服务器上
docker run --rm -v lunheng_lunheng-data:/data -v /root/backup:/backup alpine \
  sh -c 'cp /data/app.db /backup/app-$(date +%F-%H%M).db'
```

要求：

- 每次 schema 变更前备份；
- 不要把 `docker compose down -v` 当重启；
- 单实例；
- 比赛前导出一次种子库。

### 8.8 D 盘（仅本地测试，非生产）

如果用户只是想把本机 Docker 数据放 D：

```text
Docker Desktop → Settings → Resources → Advanced
→ Disk image location = D:\Docker\DockerDesktopWSL
→ Apply & restart
```

这只影响本地镜像/容器数据；不是 Coolify 生产安装。不要把它写进“已完成长期部署”。

---

## 9. 比赛合规与文档

- 公开仓库不得出现 Key、账户 ID、`.env` 内容；
- PDF/视频/截图不得出现 Key、终端环境变量、Coolify Secret 页面；
- README 必须把 AI 现状写准确：
  - 7 个 Agent 是否全部接；
  - 哪些是模型、哪些是规则；
  - 无 Key 的 demo 模式；
- 更新 `docs/AI_DESIGN.md`：Agent 表、调用图、prompt 版本、失败回退、安全边界；
- 更新 `docs/DEPLOYMENT.md`：GitHub、VPS、Coolify、HTTPS、自动部署、备份；
- 不要写“7 个 Agent 全部由大模型驱动”除非代码真的做到。

---

## 10. 里程碑

- **M0 审计 + 密钥协议**：`docs/V7_AUDIT.md`；确认 GitHub/Coolify；Key 写入 `.env.local`，不打印。
- **M1 Agent 基础设施**：`agent-config`、`run-agent`、`schemas`、Guardian、mock/fallback。
- **M2 核心三 Agent**：Judge（收口）、Interviewer、Librarian；真实调用 + 测试。
- **M3 其余四 Agent**：Curator、Coach、Tutor、Guardian + HeadCoach。
- **M4 UI/可观测**：AI/规则/回退标签、错误提示、日志脱敏。
- **M5 部署**：GitHub 新仓库、VPS、Coolify、HTTPS、自动部署。
- **M6 合规/交付**：密钥扫描、文档、截图、比赛仓库 public。

---

## 11. 交付物

- `lib/ai/agent-config.ts`、`run-agent.ts`、`head-coach.ts`、`schemas.ts`；
- 7 个 Agent 的真实调用入口；
- `docs/AI_DESIGN.md` 更新；
- `docs/DEPLOYMENT.md`；
- `docs/V7_SECURITY.md`（只写变量名和轮换记录，不写 Key）；
- `docs/V7_AUDIT.md`；
- 线上 HTTPS URL；
- 自动部署证据（push → deployment → 线上截图）；
- 密钥扫描结果；
- Git 提交历史。

---

## 12. 启动语

```text
请完整读取 DeepSeek_Harness_V7_Agent_Deploy_提示词.md，按 §0 开始执行。
先读代码、跑现有项目，写 docs/V7_AUDIT.md。
第一步向我要 DeepSeek API Key，让我写入 .env.local，不要让我发到聊天里，也不要回显。
然后按 M0–M6 接入 7 个 Agent、测试失败回退，再完成 GitHub 个人新仓库 + 香港 VPS + Coolify 的自动部署。
不要伪造 AI 调用或部署成功；不要动语音/主题/手机端的既有逻辑。
```
