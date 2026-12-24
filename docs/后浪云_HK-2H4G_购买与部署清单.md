# 后浪云 HK-2H4G 购买与部署清单

> 核对日期：2026-12-19。价格与库存以下单页面为准。
> 参考：<https://idc.net/cloud-hk/>、<https://idc.net/docs/31076/>

## 1. 要买的具体套餐

| 项目 | 选择 |
|---|---|
| 商家 | 后浪云（IDC.Net） |
| 套餐名 | **HK-2H4G** |
| 地区 | 中国香港 |
| CPU / 内存 | **2 核 / 4GB** |
| 系统盘 | **60GB SSD** |
| 带宽 | 3Mbps（CN2 GIA + BGP，宣称） |
| 流量 | 不限 |
| 独立 IP | 1 个 IPv4 |
| 系统 | Ubuntu 24.04 x86_64（没有 24.04 就选 22.04） |
| 计费 | **月付 60 元**，先不要年付 |
| 参考测试 IP | `156.224.19.1` |

### 不要买错

- 不要买 HK-2H2G（2 核 2GB）——跑 faster-whisper-small 会 OOM。
- 不要买 Windows、ARM、CentOS。
- 不要选年付 400 元，先用月付测试。
- 不要加购额外 IP（12 元/个）或带宽（15 元/1M）。
- “首月 10 元起”通常是别的入门套餐，结算页必须确认是 **HK-2H4G、2核4G、60GB、3M、月付 60 元**。

## 2. 下单时核对

- 套餐：HK-2H4G
- 区域：香港
- 系统：Ubuntu 24.04 x86_64（或 22.04）
- 周期：月付
- 价格：60 元
- 支付：支付宝
- 记录：服务器 IP、root 密码、SSH 端口（默认 22）

> 不要截图/群发 root 密码；只发给 DSH。

## 3. 买完先做

本机用 PowerShell：

```powershell
ping 156.224.19.1
ssh root@<服务器IP>
```

登录后：

```bash
cat /etc/os-release
uname -m          # 必须是 x86_64
free -h           # 可用内存应约 3.5G+
df -h /           # 可用磁盘应 >= 25G
```

如果内存显示 2G 或架构不是 x86_64，立刻开工单换套餐/退款。

## 4. 域名

浏览器麦克风必须 HTTPS，所以正式地址需要域名。

1. 在阿里云/腾讯云买一个 `.com` 域名（几十元/年）。
2. 完成域名实名认证（1–3 天）。
3. DNS 添加：
   - `A @` → 服务器 IPv4
   - `A www` → 服务器 IPv4
4. **香港服务器不需要 ICP 备案**，不要提交备案。
5. 没有域名时可临时用 `<服务器IP>.sslip.io` 测试，但正式提交比赛建议自有域名。

## 5. 需要交给 DSH 的 4 个值

1. 公网 IPv4
2. root 密码，或 SSH 私钥路径 + 用户名
3. SSH 端口（默认 22）
4. 域名（已解析 A 记录）

## 6. 部署流程（DSH 执行）

```bash
# 1. 加 2G swap，防止构建 OOM
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# 2. 安装 Docker
curl -fsSL https://get.docker.com | sh
docker --version
docker compose version

# 3. 代码放到 /opt/lunheng（clone 或上传）
mkdir -p /opt/lunheng && cd /opt/lunheng

# 4. 下载 faster-whisper-small 模型
python3 -m pip install -U huggingface_hub
HF_ENDPOINT=https://hf-mirror.com huggingface-cli download \
  Systran/faster-whisper-small \
  --local-dir /opt/lunheng/asr-models/faster-whisper-small

# 5. 配置
cp deploy/env.example deploy/.env
chmod 600 deploy/.env
nano deploy/.env
# 填 DOMAIN、AUTH_SECRET、DEMO_PASSWORD；AI_API_KEY 可留空

# 6. 启动
./deploy/deploy.sh up
```

## 7. 上线验收

- [ ] `https://<域名>/login` 证书有效
- [ ] 演示账号能进入 `/practice`
- [ ] `/knowledge` 显示 360 个概念
- [ ] 手机端 `/simulation` 输入框不被底栏挡
- [ ] 真实录音 20 秒能转写；静音 11 秒不出现幻词
- [ ] `./deploy/deploy.sh backup` 能生成备份

## 8. 风险与退款

- 后浪云是小商家；先月付，**3 天无理由退款期内**重点测试国内访问速度、晚高峰延迟、语音上传。
- 如果 3 天内速度/稳定性不行，直接工单退款，改买腾讯云香港轻量 2C4G（约 108 元/月）。
- 不要年付，不要在稳定前迁移数据。
- 比赛前至少提前 2–3 天部署并反复测试。

## 9. 安全加固（上线前必做）

这个站是公开互联网服务，会被扫描器/机器人扫，不需要买高防/WAF，但不能“裸奔”。

### 必做

1. **只开 22 / 80 / 443**
   - 后浪云安全组只放行这三个端口；
   - `3000`、`8000` 不要映射到公网；
   - 登录后运行 `ss -lntp` 确认没有多余的 `0.0.0.0` 监听。
2. **SSH 加固**
   - 用 SSH 密钥登录，关闭密码登录；
   - 安装 `fail2ban` 自动封禁暴力破解 IP；
   - 不要把 root 密码发群/截图/提交到仓库。
3. **强随机密钥**
   - `AUTH_SECRET` 用 `openssl rand -hex 32`；
   - `DEMO_PASSWORD` 改成非默认值；
   - `AI_API_KEY` 只放在 `deploy/.env`，权限 600，绝不提交 Git。
4. **HTTPS 与 Cookie**
   - Caddy 自动证书；确认 `lh_session` 是 `HttpOnly`、`SameSite=Lax`、生产环境 `Secure`；
   - 证书生效后可以加 HSTS，但不要在还没稳定时长期缓存。
5. **登录/接口限流**
   - 登录、注册、演示账号入口加 IP 限流（例如 5 次/分钟，超限 429）；
   - `/api/asr`、AI 相关服务端接口加请求大小/频率限制，防止被刷。
6. **上传与输入边界**
   - 头像只允许 JPG/PNG/WebP，限制大小；
   - 录音接口限制最大时长/大小；
   - 所有表单继续用现有 Zod 校验，不要拼接 SQL（Prisma 已参数化）。
7. **备份**
   - 每天备份 SQLite；至少保留一份到另一块云盘/对象存储；
   - 每月演练一次恢复。
8. **日志与监控**
   - 保留 `docker logs`、Caddy 日志、fail2ban 日志；
   - 磁盘和内存告警，防止 3Mbps/2C4G 被打满。

### 项目已有的安全措施

- 密码用 bcrypt 哈希（cost 10）；
- 会话用 HS256 JWT，放在 `HttpOnly` Cookie；
- 已配置 `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`；
- 生产环境 Cookie 设置 `Secure`。

### 当前缺口（部署时要补）

- 登录/注册没有限流；
- 会话有效期 30 天，没有主动撤销机制；
- 演示账号是公开共享的，任何访问者都能进入；演示库不要放真实个人信息，赛前定期重置；
- 没有 CSP/HSTS/异常告警；
- AI/ASR 接口需要确认鉴权和限流。

### 不需要

- 不需要买高防 IP / WAF / 企业级防火墙；
- 不需要给普通参赛用户上 2FA；
- 不要在比赛前引入 Redis/防火墙面板等新依赖，基础加固足够。
