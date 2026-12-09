# Cloudflare 部署记录

## 线上地址

- 应用：<https://lunheng.lunheng.workers.dev>
- 演示账号：`demo@lunheng.app` / `Lunheng2026!`
- 登录页：<https://lunheng.lunheng.workers.dev/login>
- 今日页：<https://lunheng.lunheng.workers.dev/practice>

## 架构

| 层 | 选型 | 说明 |
| --- | --- | --- |
| 计算 | Cloudflare Workers + `@opennextjs/cloudflare` | Next.js 15.5.29，OpenNext 1.20.20 |
| 数据库 | Cloudflare D1 | 库名 `lunheng`，`database_id` 见 `wrangler.jsonc` |
| 文件 | 无 R2 | 头像暂存 data URI，R2 未开通，绑定已移除 |
| 语音识别 | Workers AI | `@cf/openai/whisper-large-v3-turbo`，`ASR_PROVIDER=workers-ai` |
| 大模型 | DeepSeek API | `AI_BASE_URL=https://api.deepseek.com/v1`，`AI_MODEL_FAST=deepseek-chat` |
| 静态资源 | Workers Assets | `.open-next/assets` |

## 首次部署（Windows 本机）

### 1. 安装/登录 Wrangler

所有下载放在 D 盘：

```powershell
$env:npm_config_cache = 'D:\部署用环境需求\npm-cache'
$env:npm_config_prefix = 'D:\部署用环境需求\npm-global'
npm install -g wrangler
$env:NODE_OPTIONS = '--dns-result-order=ipv4first'
wrangler login
```

> `NODE_OPTIONS=--dns-result-order=ipv4first` 是必须的；否则 Cloudflare API 可能因 DNS 解析到错误地址而 `fetch failed`。

### 2. 创建 D1 并迁移

```powershell
wrangler d1 create lunheng
# 把返回的 database_id 写进 wrangler.jsonc

# 把 prisma/d1/0001_init.sql 转成 UTF-8 无 BOM（源文件曾是 UTF-16 LE BOM）
wrangler d1 migrations apply lunheng --remote -y
```

### 3. 写入种子

```powershell
Get-ChildItem prisma\d1\seed\part-*.sql | Sort-Object Name | ForEach-Object {
  wrangler d1 execute lunheng --remote --file=$_.FullName -y
}
```

### 4. 构建

Windows 原生构建会在 Next standalone 复制 pnpm symlink 时报 `EPERM`。使用 Linux Docker 容器：

```powershell
docker run --rm `
  -v "D:\传智杯国赛项目:/app" `
  -v "lunheng-build-modules:/app/node_modules" `
  -w /app node:22-bookworm-slim `
  sh -lc "npm install -g pnpm@11.28.5 && pnpm cf:build"
```

构建完成后，`.open-next/worker.js` 生成；`cf:build` 会还原本地 SQLite 版 `lib/db.ts` 和 `schema.prisma`。

### 5. Prisma wasm 补丁（Windows 构建目录）

OpenNext 在 Linux 容器里构建，`.open-next/server-functions/default/handler.mjs` 仍含 `/app/node_modules/...` 路径；Windows 打包时需要：

```powershell
cd .open-next\server-functions\default
New-Item -ItemType Directory app -Force
cmd /c mklink /J app\node_modules node_modules

$dst = 'node_modules\.pnpm\@prisma+client@6.19.3_prisma@6.19.3_typescript@5.9.3__typescript@5.9.3\node_modules\.prisma\client'
Copy-Item 'D:\传智杯国赛项目\node_modules\.pnpm\@prisma+client@6.19.3_prism_1d040ab5215f59f0e27ddee7f0cf082e\node_modules\.prisma\client\query_engine_bg.wasm' "$dst\query_engine_bg.wasm"
```

### 6. Secrets

```powershell
wrangler secret put AUTH_SECRET
wrangler secret put AI_API_KEY
```

### 7. 部署

```powershell
node_modules\.bin\opennextjs-cloudflare.cmd deploy
```

## 本次部署踩坑

1. **Cloudflare 10034 邮箱验证**：控制台确认验证后，Wrangler 仍有延迟；重新 `wrangler secret put` 后恢复。
2. **10063 没有 workers.dev 子域**：通过 API 创建子域 `lunheng`：
   `PUT /accounts/{account_id}/workers/subdomain`，body `{"subdomain":"lunheng"}`。
3. **Prisma wasm ENOENT**：见上文补丁；根因是 Linux 构建路径与 Windows 路径不一致。
4. **D1 关系查询变量过多**：`getKnowledgeHome` 原先对 360 个概念一次性 `include progress`，D1 报错；已改为先查 `conceptProgress` 再在内存中合并，避免超长 `IN (...)`。
5. **OpenNext Windows 警告**：部署命令会提示 WSL 更佳；当前 Linux 构建 + Windows 打包已可用，但升级依赖后需重新验证。

## 验证

- `/`、`/login`、`/practice`、`/training`、`/simulation`、`/knowledge`、`/english/vocabulary`、`/english/shadowing`、`/leaderboard`、`/profile`、`/settings` 均返回 200。
- 演示账号点击“直接体验演示账号”直达 `/practice`，D1 中 Demo 数据可见。
- `/knowledge` 显示 360 个概念；`/leaderboard` 标注“440 位演示学员，仅用于功能展示”。
- 语音接口 `/api/asr/health` 需要登录，未登录返回 401 属预期。

## 回滚

```powershell
wrangler deployments list
wrangler rollback [deployment-id]
```

本地 Docker 仍可在 `http://localhost:3000` 运行 `lunheng:v10`；D1 是线上数据的唯一来源，回滚 Worker 不会回滚 D1 数据。
