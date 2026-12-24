# 论衡：香港单机部署（含语音，先不买域名）

先用固定公网 IPv4 验证。目标是评委可以随时用手机打开链接、进入练习和录音，不需要比赛电脑一直开机。本地生产镜像已经验证，公网证书和国内不同运营商的速度需要买到机器再测。

## 1. 先选一个月

[后浪云香港产品页](https://idc.net/cloud-hk/) 月付表列出 2 核 4GB、60GB、3Mbps、1 个 IP 为 60 元/月，结算时重新核对。建议 Ubuntu 24.04 x86_64，固定独立公网 IPv4；确认商家允许公网 Web 服务并开放 TCP 80、443 和你的 SSH 端口。3000、8000 只走容器内网。这里不包含模型 API 用量费。先不年付，不承诺跨网延迟。

浏览器麦克风需要可信 HTTPS。[Let's Encrypt 已支持公网 IP 短期证书](https://letsencrypt.org/2026/01/15/6day-and-ip-general-availability/)。脚本为 IPv4 选择 Caddy 2.11.9 的 `shortlived` 配置，有效期约 160 小时，由 Caddy 自动续期；保持 80/443 可达、系统时间正确、`caddy-data` 卷持久化。域名模式使用默认签发策略。如果比赛要求域名、微信内置浏览器限制 IP 链接或 IP 证书签发失败，改用已解析域名。

## 2. 上传部署包

本机已生成 `dist/lunheng-hk.tar` 和 `.tar.sha256`。后续改源码后在 Windows 项目根目录运行 `powershell -ExecutionPolicy Bypass -File deploy/pack.ps1` 重新构建。包内有 Linux amd64 镜像、模型及转写样本，不含 `.env`、个人数据库或 D1 数据。**只上传这两个文件，不要传整个项目目录。**

服务器需先装 [Docker Engine 和 Compose 插件](https://docs.docker.com/engine/install/ubuntu/)、curl、openssl。下例把 `hk` 当作本机已配置的 SSH 主机别名，登录账户可运行 Docker 并写入目标目录。不要在聊天中发送密码或私钥。

```powershell
scp dist/lunheng-hk.tar dist/lunheng-hk.tar.sha256 hk:~/
ssh hk
```

以下在服务器上运行，先把 `SITE` 的示例地址换成自己的固定公网 IPv4。也可以填已解析的域名，不带协议或端口。

```bash
set -e
SITE=203.0.113.42
cd ~
docker compose version
sha256sum -c lunheng-hk.tar.sha256
mkdir -p ~/lunheng
tar -xf lunheng-hk.tar -C ~/lunheng
cd ~/lunheng
docker load -i images.tar
bash deploy/deploy.sh init "$SITE"
# 如需真实 AI，在服务器上编辑 deploy/.env 的 AI_API_KEY；留空时用规则，语音仍可用。
bash deploy/deploy.sh up --no-build
```

`init` 仅首次运行，自动生成会话密钥及演示密码；升级只需重新解包、`docker load` 和 `up --no-build`。首次空库执行 `prisma db push` 并播种，已有库保留。一键演示是公开入口，勿写入个人资料。后续切域名：将 A 记录指向服务器，删除错误的 AAAA，修改 `deploy/.env` 的 `DOMAIN` 后再次运行 `up --no-build`。请始终经脚本启动，让证书策略自动匹配。

若用源码部署：先复制 `asr-models/faster-whisper-small` 的四个模型文件，或运行 `HF_ENDPOINT=https://huggingface.co bash scripts/download-asr-model.sh` 获取；`init` 后运行 `bash deploy/deploy.sh up`。低配机优先导入预构建包，避免编译占用内存。

## 3. 验收与排查

`bash deploy/deploy.sh check` 检查本机 Caddy HTTPS 登录页、应用到 Whisper 的健康接口，并用 20 秒中文样本实际转写。`/health` 返回 200 不能证明模型成功加载。首次启动慢时等服务就绪后再执行 `check`。

用朋友上次卡住的手机流量、校园网及另一家运营商分别复测，记录网络、时间和卡在哪个按钮。建议无痕窗口冷启动，每个网络测三次：

1. 用系统浏览器打开 `https://公网IP/login`，确认没有证书警告；点击演示账号进入 `/practice`。建议目标：首屏 3 秒内、点击到练习页 2 秒内。
2. 进入 `/training` 打开概念，测试一次文字提交、一次面试追问；需要真实 AI 时确认结果不是规则回退。
3. 手机允许麦克风，录音 20 秒并核对文本；再试两人同时使用。如果只在并发录音时慢，先查 CPU；若打开页面就慢，检查网络与带宽。

```bash
bash deploy/deploy.sh ps
docker logs --tail 80 lunheng-caddy
docker logs --tail 80 lunheng
docker logs --tail 80 lunheng-asr
docker stats --no-stream
```

证书错误先查公网 IP、80/443 入站、出站 ACME 连接与 Caddy 日志。页面 502 先查 app 的建库/启动日志。语音失败查模型校验、容器内存与 ASR 日志。Caddy 为流式面试设置了 `flush_interval -1`。

## 4. 备份和回退

生产 SQLite 数据卷是 `lunheng-prod_lunheng-data`。升级前先停止写入，再在 `~/lunheng` 运行 `bash deploy/deploy.sh backup`（首次需拉取 alpine），将 `deploy/backups/` 里的备份另存。恢复会覆盖数据库，先备份当前版本，再停止服务，运行 `bash deploy/deploy.sh restore deploy/backups/文件名.tar.gz`，然后 `bash deploy/deploy.sh up --no-build`。不要删除数据卷。

若公网路由不稳定，现场可直接用参赛电脑 `http://localhost:3000` 演示。旧 [Pages 预览](https://lunheng-gateway.pages.dev/login) 使用另一份 D1 数据库，不能同步本机或 VPS 数据，且本次实测语音接口为 503。
