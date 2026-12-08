# Cloudflare 部署说明（OpenNext + D1 + Workers AI + R2）

记录时间：2026-12-09（Asia/Shanghai）
结论先行：**未部署。没有可公布的线上 URL，本文件不包含任何编造的地址。**

## 0. 当前状态

| 项目 | 状态 | 证据 |
| --- | --- | --- |
| Cloudflare 账号凭据 | ❌ 不可用 | `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID` 均未设置；`~/.wrangler` 不存在 |
| `npx wrangler whoami` | ❌ 命令无法执行 | 本机 Node 发行包不含 npm/npx：`npx : 无法将“npx”项识别为 cmdlet…` |
| npm registry | ❌ 不可达 | `Invoke-WebRequest https://registry.npmjs.org/wrangler -Method Head -TimeoutSec 15` 超时 |
| `wrangler` / `@opennextjs/cloudflare` / `@prisma/adapter-d1` | ❌ 未安装且无法安装 | `node_modules/@opennextjs`、`node_modules/.bin/wrangler`、`node_modules/@prisma/adapter-d1` 均不存在 |
| 代码与配置 | ✅ 已就绪 | 见 §2 |
| OpenNext 构建 | ❌ 未执行 | 依赖装不上 |
| 部署 | ❌ 未执行 | 无凭据 + 无构建产物 |

完整原始输出见 `docs/_evidence-cloudflare-blockers.txt`（含实测时间）。

## 1. 架构决定与理由

| 层 | 选择 | 理由 |
| --- | --- | --- |
| 运行时 | **`@opennextjs/cloudflare`** | 提示词明确禁止 `@cloudflare/next-on-pages`；OpenNext 支持 Next 15 App Router + Node 运行时 API |
| 数据库 | **D1 + `@prisma/adapter-d1`**（`driverAdapters` preview） | Workers 没有 TCP，Prisma 必须走 D1 driver adapter；本地仍用 SQLite，schema 不变 |
| 语音转写 | **Workers AI** `@cf/openai/whisper-large-v3-turbo`，回退 `@cf/openai/whisper` | 不依赖外部 faster-whisper 容器；`env.AI.run()` 按 binding 调用，无需 API Key |
| 头像 | **R2**（binding `AVATARS`）+ `/api/avatar` 读取 | D1 不适合存二进制；R2 读走 Worker，不额外开公共域名 |
| 密钥 | `wrangler secret put`（`AUTH_SECRET`、`DEEPSEEK_API_KEY` 等） | 不把 `.env` 提交进仓库，也不写进 `vars` |
| 本地回退 | 绑定不存在时自动退回现有 SQLite / whisper 容器 / data URI | 保证 Docker 与 `pnpm dev` 不受影响（`lib/cf/env.ts` + `lib/asr/config.ts`） |

## 2. 已交付的文件

| 文件 | 作用 |
| --- | --- |
| `wrangler.jsonc` | Worker 名 `lunheng`、`main: .open-next/worker.js`、assets binding `ASSETS`、D1 binding `DB`（`database_id` 仍是占位符）、R2 `AVATARS`、`ai.binding = AI`、vars（`ASR_PROVIDER=workers-ai`、`ASR_MODEL=@cf/openai/whisper-large-v3-turbo`） |
| `open-next.config.ts` | `defineCloudflareConfig({})`，tsconfig 已 exclude（本地没装包也能通过 typecheck） |
| `lib/cf/env.ts` | 读取 CF 绑定（`DB` / `AI` / `AVATARS`），用变量拼 `@opennextjs/cloudflare` 包名 + 动态 import，避免未安装时打包失败；提供 `hasWorkersAi/hasR2/hasD1` |
| `lib/asr/workers-ai.ts` | `transcribeWithWorkersAi(ai, bytes)`：base64 → `ai.run(model, { audio, language })` → 解析 `{text}` / `{result.text}` → `guardTranscript` 幻觉校验 → 模型依次回退 |
| `lib/asr/config.ts`、`lib/asr/transcribe.ts`、`lib/asr/errors.ts` | 新增 `workers-ai` provider 分支；`AsrError` 抽到独立文件，避免 `transcribe.ts` 与 Workers AI 循环依赖 |
| `lib/storage/avatar-store.ts`、`app/api/avatar/route.ts` | 头像 base64 → R2（≤200KB，jpeg/png/webp），`GET /api/avatar?key=` 读取；无 R2 时返回 `stored:false`，前端回退 data URI |
| `features/profile/avatar-upload.tsx` | 上传时先尝试 `/api/avatar`，成功且有 URL 用 R2 地址，否则保持旧行为 |
| `scripts/cf/prepare.mjs` + `scripts/cf/db.d1.ts.template` | `prepare`：备份 `lib/db.ts`、`prisma/schema.prisma`，换成 D1 adapter 版 `lib/db.ts`，给 generator 加 `previewFeatures=["driverAdapters"]`，再 `prisma generate`；`restore` 反向还原 |
| `prisma/d1/0001_init.sql` | 由 `prisma migrate diff --from-empty --to-schema-datamodel --script` 真实生成，27,922 字节，17 张表（User/Session/Turn/Concept/…/Feedback） |
| `.dev.vars.example` | 本地 `wrangler dev` 用的变量模板（不含真实密钥） |
| `package.json` | `cf:prepare` / `cf:restore` / `cf:build` / `cf:preview` / `cf:deploy` / `cf:db:local` / `cf:db:remote` |

`package.json` 里**故意没有**写入 `wrangler`、`@opennextjs/cloudflare`、`@prisma/adapter-d1` 依赖：本机离线装不上，写进 `dependencies` 会让 `pnpm install --frozen-lockfile` 失败，直接把本地 Docker 构建弄坏。下面 §3 第 2 步给出安装命令。

## 3. 在有凭据机器上的执行步骤

```bash
# 1) 认证（任选其一）
export CLOUDFLARE_API_TOKEN=...
export CLOUDFLARE_ACCOUNT_ID=...
npx wrangler whoami          # 期望看到 account 列表，而不是 401/530

# 2) 安装依赖（会更新 pnpm-lock.yaml，必须一起提交）
pnpm add -D wrangler @opennextjs/cloudflare
pnpm add @prisma/adapter-d1

# 3) 建 D1 与 R2
npx wrangler d1 create lunheng
#    把输出的 database_id 填进 wrangler.jsonc 的 d1_databases[0].database_id
npx wrangler r2 bucket create lunheng-avatars

# 4) 初始化 D1 表结构
pnpm cf:db:remote

# 5) 写密钥（不要用 vars）
npx wrangler secret put AUTH_SECRET
npx wrangler secret put DEEPSEEK_API_KEY

# 6) 构建 + 预览
pnpm cf:build                # prepare → opennextjs-cloudflare build → restore
pnpm cf:preview              # 本地 Worker 环境验证

# 7) 部署
pnpm cf:deploy
#    成功后 wrangler 会输出 https://lunheng.<account>.workers.dev
```

部署完成后的验收（必须实际执行并记录输出）：

```bash
curl -i https://lunheng.<account>.workers.dev/login          # 期望 200
curl -i https://lunheng.<account>.workers.dev/api/asr/health # 未登录期望 401
npx wrangler d1 execute lunheng --remote --command "select count(*) from Concept;"
npx wrangler tail lunheng --format pretty                     # 观察首次请求错误
```

## 4. 迁移风险与限制

1. **ASR 体积**：Workers AI 单次请求体有上限（约 25MB），当前 `MAX_SEC=300` 的 webm 一般在 1–3MB，但长录音 + 高码率可能超限；超限会返回 `ASR_FAILED`（502），前端已有兜底（改用文字输入）。建议后续在前端把 300 秒切块。
2. **whisper-large-v3-turbo 可用性**：模型名以部署时 `wrangler ai` 目录为准，若账号未开通会 404；`WORKERS_AI_MODELS` 已按顺序回退到 `@cf/openai/whisper`。
3. **D1 事务语义**：D1 不支持交互式事务，Prisma 的 `$transaction` 交互式回调会失败；现有代码主要用批量写，迁移后需回归「结束训练保存 Session/Turn」与「模拟面试收尾」。
4. **`driverAdapters` 是 preview**：Prisma 版本升级可能需要重新生成；`scripts/cf/prepare.mjs` 已把 schema 改动幂等化，失败时可 `pnpm cf:restore` 还原。
5. **`database_id` 占位符**：`wrangler.jsonc` 里是 `REPLACE_WITH_D1_DATABASE_ID`，不替换就部署会直接报错——这是有意为之，防止误部署到错误库。
6. **Cookie / 域名**：Auth.js 在生产需要 `AUTH_URL`/`NEXTAUTH_URL` 指向 workers.dev 域名，否则回调可能落到 localhost；属于首次部署必改项。
7. **定时任务与长任务**：Workers 单请求 CPU 时间有限，长文生成（AI 复盘）可能超时；已有 `AI_MOCK=auto` 兜底，真实模型调用需要观察 `wrangler tail`。
8. **R2 头像**：只允许 ≤200KB 的 jpeg/png/webp；超限返回 413，前端提示后保持 data URI 回退。
9. **未验证链路**：本环境没有 Cloudflare 凭据，上述 1–7 步**全部未执行**；`opennextjs-cloudflare build` 也从未跑通，首次部署可能需要修 Next 15 的兼容告警。

## 5. 回滚

- 代码层：`pnpm cf:restore` 还原 `lib/db.ts` 与 `prisma/schema.prisma`，删除 `wrangler.jsonc`/`open-next.config.ts` 即可回到纯本地形态。
- 数据层：D1 导出 `npx wrangler d1 export lunheng --remote --output backup.sql`；本地 SQLite 数据不受影响。
- 本地 Docker：Cloudflare 相关文件全部是可选项，`docker compose up -d` 路径未改动（见 §6）。

## 6. 本地 Docker 不受影响（真实验证）

- `Dockerfile`、`docker-compose.yml`、`docker-entrypoint.sh`、`next.config.ts` 的本地分支均未改成 Cloudflare 专用；`lib/db.ts` 默认仍是 SQLite。
- 现有容器 `lunheng`（`lunheng:v9`）仍在 `:3000` 提供服务。
- 本轮用离线方式构建了 `lunheng:v10` 并起在 `:3001` 验证（本机无法拉取 `node:22-bookworm-slim` 基础镜像，原始三阶段构建的 deps 阶段必然失败）：
  1. 以已有 `lunheng:v9` 作为依赖层基础（含 Linux 平台 Prisma 引擎与 node_modules）；
  2. `COPY . .` 后**在容器内**执行 `node node_modules/next/dist/bin/next build`（避免 Windows 构建产物里的 middleware 绝对路径在 Linux 报 `EvalError: Code generation from strings disallowed`）；
  3. `docker build -t lunheng:v10 .` → exit 0；
  4. `docker run -d --name lunheng-v10 -p 3001:3000 -e AUTH_SECRET=<≥32 字符> -v lunheng-data:/app/data lunheng:v10` → `Up (healthy)`，`/login` HTTP 200（23,261 bytes），日志 `✓ Ready in 561ms`。
- 容器内跑 `BASE_URL=http://localhost:3001 TAG=docker node scripts/v10-mic-audit.mjs`：`hasDeviceSilentCopy=true`、`hasNoSpeechCopy=false`、`consoleErrors=[]`，证据 `shots/v10/mic-docker-evidence.json`。
- 已知坑：`AUTH_SECRET` 少于 32 字符会 500（`AUTH_SECRET 未配置或过短`），三阶段 Dockerfile 里用的是 build-only 占位值，运行时必须覆盖。
- 构建上下文流程记录在本文档，`_docker_v10/` 是临时目录（已在 `.gitignore` 中排除）。
- 有网络时的标准命令仍是：

```bash
docker compose build && docker compose up -d
```

## 7. 结论

- **Cloudflare：未部署，无 URL。**
- 阻塞原因：无 `CLOUDFLARE_API_TOKEN`/`ACCOUNT_ID`、无 `npx`/`wrangler`、npm registry 不可达，导致依赖安装与 `opennextjs-cloudflare build` 均无法执行。
- 已完成的替代交付：全部代码/配置/SQL/文档 + 本地 Docker 验证 + 本地质量门（typecheck、vitest、next build）。
- 解除阻塞最短路径：在能访问 npm registry 且有 Cloudflare 凭据的机器上执行 §3 的 7 步，并把 `wrangler.jsonc` 的 `database_id` 换成真实值。
