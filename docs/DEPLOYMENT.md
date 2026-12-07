# 论衡 · 部署手册（V7）

> 目标拓扑：GitHub 个人仓库 → 香港/新加坡 Ubuntu VPS → Coolify → Docker Compose → HTTPS。  
> **当前事实：本机 Docker 已验证；GitHub 远程、VPS、域名、Coolify 尚未提供，因此本文不声称“已上线”。**

## 1. 当前状态

| 项 | 状态 |
|---|---|
| 本机 Docker | `lunheng` 容器，Compose + SQLite 命名卷，`/login` 200 |
| GitHub CLI | 本机无 `gh`，仓库无 remote |
| GitHub 仓库 | 未创建（用户账号：`HUYIHAO-2026`） |
| VPS | 未提供 IP / SSH / 地域 |
| 域名 / HTTPS | 未提供 |
| Coolify | 未安装/未连接 |
| AI Key | 仅在本机 `.env.local`，未提交；服务器需在 Coolify Secret 中配置 |

## 2. 本机 Docker

```powershell
pnpm build
docker compose build
docker compose up -d
docker compose ps
```

- 端口：3000。
- 镜像：`lunheng:v7`，`sha256:45ccc89560aa3fc1a0b72b21c2bd502521b37b543e3d14213762f40d9454fdf4`。
- 容器 BUILD_ID：`FJkPy8cedf_bebt90TPoT200`；healthy，登录 200；容器内 practice AI 选题 / settings「DeepSeek 已连接」。
- 数据：命名卷 `lunheng_lunheng-data` → `/app/data/app.db`。
- 健康检查：`/login`。
- 重启：`docker compose restart`，数据保留。
- 不要执行 `docker compose down -v`，除非确认要清空数据。

首次空库可播种官方内容：

```powershell
docker compose exec app node node_modules/prisma/build/index.js db push
docker compose exec app node node_modules/tsx/dist/cli.mjs prisma/seed.ts
# 需要 440 人演示赛季时：
docker compose exec app node node_modules/tsx/dist/cli.mjs prisma/seed-demo.ts
```

## 3. GitHub 新仓库

用户账号：`HUYIHAO-2026`。推荐私有仓库 `lunheng`。

```bash
# 1) 安装并登录 GitHub CLI（或网页创建空仓库）
gh auth login

# 2) 在项目根目录创建并推送
gh repo create HUYIHAO-2026/lunheng --private --source=. --remote=origin --push
```

如果仓库已存在：

```bash
git remote add origin https://github.com/HUYIHAO-2026/lunheng.git
git push -u origin main
```

公开仓库前必须执行 §7 密钥扫描。

## 4. VPS 准备

- 地域：香港/新加坡，2 vCPU / 4GB RAM / ≥40GB SSD，Ubuntu 22.04。
- 安全组：22、80、443；Coolify 安装端口 8000 仅临时开放。
- 域名 A 记录指向 VPS 公网 IP（香港/新加坡无需备案）。

```bash
ssh root@<VPS_IP>
apt update && apt upgrade -y
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

访问 `http://<VPS_IP>:8000` 创建管理员，连接 GitHub App。

## 5. Coolify 项目

1. New Project → `lunheng`。
2. Resource → Docker Compose → GitHub repo → branch `main` → `docker-compose.yml`。
3. 域名：`https://<你的域名>`，开启 HTTPS（Let’s Encrypt）。
4. 卷：`lunheng-data:/app/data`（保留 SQLite）。
5. 实例数：**1**（SQLite 单写，不能多副本）。
6. Healthcheck：`/login`。
7. Auto Deploy：开启，复制 Webhook 到 GitHub（Coolify GitHub App 通常自动配置）。

## 6. 环境变量（Coolify Secret）

| Key | 值 |
|---|---|
| `DATABASE_URL` | `file:/app/data/app.db` |
| `AUTH_SECRET` | 随机 32 字节 Base64 |
| `NEXT_PUBLIC_APP_URL` | `https://<域名>` |
| `NODE_ENV` | `production` |
| `AI_MOCK` | `0`（有 Key）/ `1`（演示） |
| `AI_API_KEY` | DeepSeek Key（只放 Secret） |
| `AI_BASE_URL` | `https://api.deepseek.com/v1` |
| `AI_MODEL_FAST` / `AI_MODEL_DEEP` | `deepseek-chat` |
| `ASR_PROVIDER` | `browser`（未配 Whisper）或 `whisper` |
| `WHISPER_API_KEY` / `WHISPER_BASE_URL` / `WHISPER_MODEL` | 可选 |

`docker-compose.yml` 已将 `NEXT_PUBLIC_APP_URL` 改为 `${NEXT_PUBLIC_APP_URL:-http://localhost:3000}`，`.env` / `.env.local` 均为可选挂载，服务器只依赖 Coolify 注入的环境变量。

## 7. 自动部署验收

1. 修改一个页面文案，commit + push `main`。
2. Coolify Deployments 出现新记录并成功。
3. 线上刷新能看到新文案。
4. `docker compose ps` 为 healthy。
5. 训练一条记录，重启容器后记录仍在（SQLite 卷）。
6. 回滚：Coolify 选择上一 deployment 重新部署。

## 8. 备份与恢复

```bash
# 备份（宿主机）
docker run --rm \
  -v lunheng_lunheng-data:/data \
  -v /root/backup:/backup \
  alpine sh -c 'cp /data/app.db /backup/app-$(date +%F-%H%M).db'

# 恢复：先停容器，覆盖 app.db，再启动
```

Schema 变更前必须备份；不要在未备份时执行破坏性迁移。

## 9. HTTPS 与麦克风

- production cookie `secure` 依赖 HTTPS。
- 浏览器麦克风只在 `https://` 或 `localhost` 可用；公网必须 HTTPS。
- 语音 ASR 若用浏览器 Web Speech，Chrome 需要网络；未配置 Whisper 时页面会明确降级。

## 10. 已知边界

- 没有 GitHub/VPS/域名时，只完成本地 Docker 与 compose 配置，**不能**写成已部署。
- SQLite 单实例；扩容需换 Postgres 并迁移，V7 不做。
- Docker 默认空库播种官方 360 概念 + 1 demo；440 演示赛季需显式执行 `seed-demo.ts`。
- 生产密钥只在 Coolify Secret；本机 `.env.local` 不提交。
