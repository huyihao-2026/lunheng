# 香港 VPS + Caddy 部署手册（V11）

> 当前状态：**BLOCKED_DEPLOY**。没有服务器/域名/SSH 凭据，本文是从零到 HTTPS 的完整步骤，不代表已经上线。
> 采购与需要提供的 4 个值见 `deploy/PURCHASE.md`。

## 1. 目标拓扑

```text
手机/浏览器
   │ 443 (Caddy 自动 TLS)
   ▼
Caddy ──► app:3000 (Next.js + SQLite 卷)
              │
              └──► asr:8000 (faster-whisper-small, 仅内网)
```

- 只暴露 22 / 80 / 443；3000、8000 不映射到公网。
- Caddy 反代关闭缓冲（`flush_interval -1`），面试 SSE 才能逐字到达。
- SQLite 在 Docker 卷 `lunheng-prod_lunheng-data`，升级容器不丢数据。

## 2. 服务器

推荐 2C4G / 40GB / Ubuntu 24.04 x86_64（见 `deploy/PURCHASE.md`）。

```bash
ssh root@<IP>
uname -m                 # x86_64
free -h
df -h /
```

2C4G 构建 Next 可能吃满内存，先加 2G swap：

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
free -h
```

### 防火墙

云厂商安全组放行 22/80/443；系统内：

```bash
apt-get update
apt-get install -y ufw
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
```

## 3. Docker

```bash
curl -fsSL https://get.docker.com | sh
docker --version
docker compose version
systemctl enable --now docker
```

中国大陆机器如拉取镜像慢，可配置镜像加速；香港机器一般不需要。

## 4. 获取代码与模型

```bash
mkdir -p /opt/lunheng && cd /opt/lunheng
git clone <你的仓库地址> .
# 或从本机 rsync：
# rsync -av --exclude node_modules --exclude .next --exclude .git ./ root@<IP>:/opt/lunheng/
```

模型目录（约 0.5GB）：

```bash
python3 -m pip install -U huggingface_hub
HF_ENDPOINT=https://hf-mirror.com huggingface-cli download \
  Systran/faster-whisper-small \
  --local-dir /opt/lunheng/asr-models/faster-whisper-small
ls -lh /opt/lunheng/asr-models/faster-whisper-small/model.bin
```

## 5. 配置

```bash
cd /opt/lunheng
cp deploy/env.example deploy/.env
chmod 600 deploy/.env
# 填 DOMAIN / AI_API_KEY（可选）/ DEMO_PASSWORD
nano deploy/.env
```

`AUTH_SECRET` 生成：

```bash
openssl rand -hex 32
```

**不要把 `deploy/.env` 提交 Git，也不要在聊天/截图里回显 AI Key。**

DNS 必须先把 `A @` 指向服务器 IPv4，再启动 Caddy；否则证书签发失败。`AAAA` 不要指向错误地址。

## 6. 启动

```bash
cd /opt/lunheng
./deploy/deploy.sh up
```

首次会：

1. 校验 compose；
2. 构建 `lunheng:v11`；
3. 启动 asr，等待 `/health`（首次模型加载 1–3 分钟）；
4. 启动 app；`docker-entrypoint.sh` 在空库时执行 migrate + seed；
5. Caddy 申请证书并反代。

检查：

```bash
./deploy/deploy.sh ps
./deploy/deploy.sh logs
curl -I https://<DOMAIN>/login
curl -s https://<DOMAIN>/api/asr/health
```

浏览器打开 `https://<DOMAIN>/login` → 一键演示账号 → `/practice`。

## 7. 数据备份 / 恢复

备份（在宿主机执行）：

```bash
cd /opt/lunheng
./deploy/deploy.sh backup
ls -lh deploy/backups/
```

恢复到指定备份（会覆盖当前库）：

```bash
./deploy/deploy.sh down
./deploy/deploy.sh restore deploy/backups/lunheng-YYYYmmdd-HHMMSS.tar.gz
./deploy/deploy.sh up
```

建议 cron 每日 04:00：

```cron
0 4 * * * cd /opt/lunheng && ./deploy/deploy.sh backup >> /var/log/lunheng-backup.log 2>&1
```

## 8. 常见错误

### Caddy 证书失败

- `curl -I http://<DOMAIN>` 是否 80 可达；安全组/ufw 是否放行。
- `dig +short <DOMAIN>` 是否等于本机 IP；不要有错误 AAAA。
- `docker logs lunheng-caddy` 看 ACME 错误；Let's Encrypt 有速率限制，失败后不要连续猛重试。
- 国内域名未备案不影响香港服务器 HTTPS，但部分云厂商会拦截 80。

### 80 被安全组挡

Caddy 的 HTTP-01 需要 80；只开 443 会失败。先放行 80，签发成功后可保留（用于续期/跳转）。

### ASR 不健康

```bash
docker logs lunheng-asr --tail 100
docker exec lunheng-asr ls -lh /models
```

- 模型目录为空：重新下载 `model.bin`。
- `start_period` 180s 内未健康属正常；超过 5 分钟再查内存。
- `docker stats` 看是否 OOM；2G 内存必挂，至少 4G。

### D1 / SQLite 迁移

- VPS 用 SQLite，不需要 D1；`DATABASE_URL=file:/app/data/app.db`。
- 空库首次启动会自动 `prisma migrate deploy` + `seed`；非空库不会重复播种。
- 若迁移失败：`docker logs lunheng`，先备份卷再处理。

### app 健康但页面 502

```bash
./deploy/deploy.sh ps
docker inspect -f '{{.State.Health.Status}}' lunheng
docker logs lunheng --tail 100
```

Caddy 必须等 app healthy 再启动；`depends_on.condition` 已配置。

## 9. 回滚到 Cloudflare

VPS 故障时：

1. DNS 把 A 记录改回 Cloudflare Pages/Workers 的 CNAME（不要在证书未生效时直接切）。
2. 现有 Cloudflare Worker：`https://lunheng.lunheng.workers.dev`；Pages 反代：`https://lunheng-gateway.pages.dev`。
3. 回滚 Worker 版本：

```bash
npx wrangler rollback --name lunheng
```

4. D1 数据在 Cloudflare 侧，VPS 的 SQLite 不会自动同步；比赛前以一侧为准，避免双写。
5. Pages 反代只解决入口，不解决国内所有运营商可达性；正式参赛仍建议自有域名 + 香港 VPS。

## 10. 上线验收清单

- [ ] `https://<DOMAIN>/login` 证书有效，无“不安全”
- [ ] 演示账号可进 `/practice`
- [ ] `/knowledge` 显示 360 个概念
- [ ] 390/360/430 手机 simulation 输入框可用、提交不被底栏遮挡
- [ ] `/training` 首屏不白屏，10 次刷新正常
- [ ] 真实录音 20s 能转写，静音 11s 不出现幻听
- [ ] `./deploy/deploy.sh backup` 可生成备份
- [ ] `README` 的参赛地址与实际域名一致
