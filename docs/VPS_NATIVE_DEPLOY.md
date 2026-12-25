# 香港 VPS 原生部署记录（2026-12-26）

这份文档描述当前线上实际运行方式。旧的“本机 Docker + SSH 隧道”方案保留在
[VPS_TUNNEL_DEPLOY.md](VPS_TUNNEL_DEPLOY.md)，仅作为历史与应急回滚。

## 拓扑

```text
浏览器
  → https://lunhengspeech.xyz（Caddy 443，自动 HTTPS）
  → 127.0.0.1:3001 lunheng-app.service（Next.js standalone）
  → 127.0.0.1:8000 lunheng-asr.service（faster-whisper，int8，CPU）
```

- VPS：香港，Ubuntu 24.04，2 核 4G / 60GB / 3Mbps，Node.js 18.19.1，Python 3.12。
- 应用目录：`/root/lunheng-vps`；数据库：`/root/lunheng-vps/data/app.db`。
- ASR 目录：`/root/faster-whisper-server`；模型：`/root/asr-model`。
- 主站不再依赖本机开机、本机 Docker 或 SSH 隧道。

## 服务

两个 systemd 单元在 [deploy/vps-native](../deploy/vps-native/README.md) 中提供模板：

```bash
systemctl status lunheng-app --no-pager
systemctl status lunheng-asr --no-pager
```

## Caddy

生产 Caddyfile 只将主站与 `www` 反代到 `127.0.0.1:3001`。旧配置备份在
`/root/Caddyfile.pre-vps.bak`。

## ASR 实测

- 直接服务：20 秒中文音频返回 200；首次加载模型后服务端约 7 秒；PyAV 必须为 18.x。
- 应用 `/api/asr`（Node 18）：20 秒音频返回 200，服务端 `durationMs` 约 7.3 秒；首次含模型加载约 10 秒。
- 主站真实浏览器：`tests/asr/streaming.spec.ts` 通过（删除 SpeechRecognition，20 秒 fake media，提交复盘）；耗时约 26.5 秒。
- 浏览器端仍保留音频转文字、设备诊断、静音/过短提示；转写后处理统一简体与标点，并去除提示词泄漏。

## 迁移时修复的问题

1. **PyAV 19 不兼容**：`Unknown error: metadata_errors` → 降级 `av==18.1.1`。
2. **Node 18 无全局 File**：`ReferenceError: File is not defined` → ASR 路由改用 duck typing。
3. **模型路径错误**：应用未设置 `ASR_MODEL` 时使用默认 `whisper-1` → `.env` 设置 `ASR_MODEL=/root/asr-model`。
4. **standalone 资源不匹配**：只替换 route/chunk 导致 JS 404 → 上传完整 `.next` 与全部 manifest。
5. **ASR UI 依赖**：faster-whisper-server 导入 UI 依赖失败 → `ENABLE_UI=false`。

## 回滚

1. 将 Caddy 主站块改回 `reverse_proxy 127.0.0.1:3000`，或恢复 `/root/Caddyfile.pre-vps.bak`。
2. 本机启动 `deploy/start-vps-tunnel.ps1` 与本地 Docker（旧方案依赖本机在线）。
3. 回滚前主站仍保持 200；回滚后确认登录、开始训练、录音提交。

## 安全

- 真实 `AUTH_SECRET`、`AI_API_KEY`、`DEMO_USER_PASSWORD` 只存在服务器 `.env`，未提交 Git。
- 本次迁移使用的临时 SSH 公钥只加入服务器 `authorized_keys`，部署完成后可移除。
- 每天用 `systemctl status`、`journalctl -u lunheng-app -n 50`、`journalctl -u lunheng-asr -n 50` 检查。
