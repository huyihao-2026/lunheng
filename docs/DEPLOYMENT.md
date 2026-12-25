# 论衡 · 历史部署记录：本机 Docker + SSH 隧道（V13）

> **历史文档，不是当前生产拓扑。** 2026-12-26 起，生产入口已切到香港 VPS 原生 Node + 原生 faster-whisper + Caddy，见 [VPS_NATIVE_DEPLOY.md](VPS_NATIVE_DEPLOY.md)。本文仅保留本机 Docker/SSH 隧道方案的命令、边界与应急回滚步骤。

> 同步日期：2026-12-24。旧 V7「Coolify 未部署」手册已由 Git 历史保留。

## 1. 当前在线拓扑

```text
Windows 本机 Docker：app（Next.js :3000）+ asr（faster-whisper :8000）
        │  SSH 反向隧道（自动重连）
        ▼
香港 VPS（后浪云 HK-2H4G-3M，Ubuntu 24.04）
        │  Caddy（80/443，自动 HTTPS，反代到 127.0.0.1:3000）
        ▼
https://lunhengspeech.xyz
```

- 域名：`lunhengspeech.xyz`；A 记录 `@` 与 `www` 指向 VPS 公网 IP。
- 演示账号：`demo@lunheng.app / Lunheng2026!`；也可在落地页/登录页点击「直接体验演示账号」。
- 当前线上健康入口：`https://lunhengspeech.xyz/login`。
- **重要边界**：当前生产流量仍依赖本机 Docker 与隧道；本机关机、断网或休眠会导致公网不可用。完整迁移到 VPS 的脚本与步骤见 [VPS_TUNNEL_DEPLOY.md](VPS_TUNNEL_DEPLOY.md) 和 `deploy/`。
- 本机隧道脚本：`deploy/start-vps-tunnel.ps1`（带自动重连）；VPS 侧 Caddy 配置与证书由 `docs/VPS_TUNNEL_DEPLOY.md` 记录。

## 2. 本机启动与检查

```powershell
# 在仓库根目录
docker compose up -d
docker compose ps

# 隧道（如尚未启动）
powershell -ExecutionPolicy Bypass -File deploy/start-vps-tunnel.ps1

# 本机与公网检查
curl.exe -I http://localhost:3000/login
curl.exe -I https://lunhengspeech.xyz/login
```

- 应用与 ASR 容器应处于 `healthy`；本机 `3000` 与 `8000` 端口可访问。
- 不要把 `.env`、`.env.local`、真实 API Key、数据库文件提交到仓库。
- 不要在未备份时执行 `docker compose down -v`（会删除 SQLite 命名卷）。

## 3. 环境变量

以 `.env.example` 和 `docker-compose.yml` 为准；服务端关键项：

| 变量 | 用途 |
|---|---|
| `DATABASE_URL` | SQLite 路径（容器内 `/app/data/app.db`） |
| `AUTH_SECRET` | 会话签名密钥（只放服务端/Secret） |
| `NEXT_PUBLIC_APP_URL` | 对外站点地址（如 `https://lunhengspeech.xyz`） |
| `AI_MOCK` | 无 Key 演示 / 有 Key 真实模型开关 |
| `AI_API_KEY` / `AI_BASE_URL` | OpenAI 兼容模型配置；Key 不进入前端 |
| `ASR_PROVIDER` | `whisper`（本地）或 `browser`；生产当前使用本地 faster-whisper |
| `WHISPER_BASE_URL` | ASR 服务地址（本机 Docker 内 `http://asr:8000` 等） |

## 4. 迁移到 VPS 的备用路径

如果国赛评审期间本机无法持续开机，按 [VPS_TUNNEL_DEPLOY.md](VPS_TUNNEL_DEPLOY.md) 在 VPS 上运行应用与 ASR（需要额外准备数据卷、模型与构建环境）。当前没有把“本机隧道”描述成全量云端托管。

## 5. 仓库与提交

当前仓库仍在本地 `main`，尚未配置远程；推送 GitHub/Gitee、权限与密钥扫描步骤见 [submission/REPO_PUSH.md](submission/REPO_PUSH.md)。团队信息与最终提交清单见 [submission/SUBMISSION_CHECKLIST.md](submission/SUBMISSION_CHECKLIST.md)。

## 6. 已知边界

- SQLite 适合单机演示，不适合多实例写入。
- 公网依赖本机开机、联网和隧道；Caddy 证书续期与 VPS 安全组（22/80/443）需保持。
- 真实手机网络、不同运营商/校园网可达性仍需在提交前用移动网络复测；不以单次本机访问代替评审网络验证。
- 真实密钥和隧道私钥只在受控位置保存，不写入文档或仓库。
