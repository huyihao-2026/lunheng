# 论衡临时上线方案（VPS 入口 + 本地应用隧道）

## 当前入口

- 线上地址：<https://lunhengspeech.xyz>
- 备选：<https://www.lunhengspeech.xyz>
- 演示账号：打开登录页后点击“直接体验演示账号”
- VPS：`154.49.158.32`（后浪云香港 HK-2H4G-3M，Ubuntu 24.04）
- 域名 DNS：`@` 与 `www` 均 A → `154.49.158.32`

## 当前架构

```text
评委浏览器
  → https://lunhengspeech.xyz (VPS Caddy, 443, Let's Encrypt)
  → 127.0.0.1:3000 (VPS 上的 SSH 反向隧道)
  → 本地电脑 127.0.0.1:3000 (Docker lunheng)
  → 本地 127.0.0.1:8000 (Docker lunheng-asr / faster-whisper)
```

这条链路目前是**可用的临时方案**，已实测：

- 域名 HTTPS 登录页 200
- 演示账号登录进入 `/practice` 200
- `/api/asr/health` 返回 `{"provider":"whisper","ok":true}`
- 桌面与 390px 手机视口均能打开

## 必须保持的条件

1. 本地电脑必须开机、联网、不能睡眠。
2. Docker Desktop 保持运行，以下两个容器保持 Up：
   - `lunheng`（镜像 `lunheng:budget`，端口 3000）
   - `lunheng-asr`（镜像 `fedirz/faster-whisper-server:latest-cpu`，端口 8000）
3. SSH 反向隧道保持运行。
4. 本地项目 `.env` 里的 AI Key 可用。

检查命令（PowerShell）：

```powershell
docker ps
try { (Invoke-WebRequest http://localhost:3000/login -UseBasicParsing).StatusCode } catch { $_.Exception.Message }
try { (Invoke-WebRequest http://localhost:3000/api/asr/health -UseBasicParsing).Content } catch { $_.Exception.Message }
```

## 隧道

当前由独立启动脚本维持，不依赖 DSH 会话；DSH 里的旧隧道任务已停止。脚本会自动重连：电脑换网或短时断网后，SSH 会在几秒到约 45 秒内重新连上，不需要手动操作。若仍打不开，可手动重启：

```powershell
powershell -ExecutionPolicy Bypass -File "D:\传智杯国赛项目\deploy\start-vps-tunnel.ps1"
```

已把 `deploy\start-vps-tunnel.vbs` 的快捷方式放入当前用户的启动文件夹（`shell:startup`），登录后会隐藏启动隧道。创建系统计划任务时被 Windows 拒绝（需要管理员），所以改用启动文件夹；它只对当前登录用户生效。

VPS 侧检查：

```powershell
ssh -i "D:\传智杯国赛项目\.tools\ssh\lunheng_deploy_ed25519" root@154.49.158.32 "systemctl is-active caddy; curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3000/login; ss -lntp | grep -E ':80|:443'"
```

## 为什么没把应用直接装到 VPS

VPS 实测下载带宽约 100–125 KB/s；Docker 镜像、Node 依赖、faster-whisper 模型（约 483MB）拉取/构建时间过长，已中止。VPS 上只保留了 Caddy 和入口反代。

## 后续更稳的迁移

- 提升 VPS 带宽或换更高配置/更大带宽的香港或国内节点
- 在 VPS 上用 Docker 原生运行 app + ASR + Caddy
- 或迁到有正式备案域名的国内云服务器，彻底去掉“本地电脑必须开机”的限制

## 安全清理

- VPS 上 `/root/lunheng`、源码压缩包、下载的 Caddy 安装包和部署环境已删除。
- 临时公钥目前仍保留，用来维持/恢复隧道；比赛结束后请删除 `/root/.ssh/authorized_keys` 中 `lunheng-temp-deploy-2026-12-23` 这一行，并删除本地 `.tools\ssh` 与启动文件夹中的 `Lunheng VPS Tunnel.lnk`。
- 不要在聊天或代码仓库中粘贴 root 密码、AI Key、AUTH_SECRET。
