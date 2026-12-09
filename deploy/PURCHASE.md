# 香港 VPS 采购清单（V11 BLOCKED_DEPLOY）

当前没有服务器、没有域名、没有 SSH 凭据，因此不能给出真实上线地址。
下表是可直接下单的最低配置，目标是 2C4G 跑 app + faster-whisper-small。

## 推荐配置

| 项目 | 建议 | 说明 |
|---|---|---|
| 地区 | 香港（CN2/CMI 优先） | 国内三网延迟通常 30–80ms |
| CPU/内存 | 2 核 / 4 GB | 2 GB 会在 whisper-small 与 Next 同时运行时 OOM |
| 磁盘 | 40–60 GB SSD | 模型 0.5GB + 镜像 2GB + 数据/日志 |
| 系统 | Ubuntu 24.04 LTS x86_64 | 本项目只在 x86_64 验证 |
| 带宽 | 3–5 Mbps 起，建议 10 Mbps | 语音上传与首屏 |
| 流量 | ≥ 500 GB/月 | 演示期足够 |
| 架构 | x86_64（不要 ARM） | faster-whisper CPU 镜像按 x86 验证 |
| 价格 | 约 ¥60–120/月 | 以商家实时价为准 |

## 必须提供的 4 个值

1. **服务器公网 IPv4**
2. **root 密码，或 SSH 私钥路径 + 用户名**
3. **SSH 端口**（默认 22；改过端口必须说明）
4. **域名**（已把 A 记录指向上面 IP；没有域名可先用 `sslip.io`，但参赛地址建议自有域名）

可选：云厂商安全组截图（需放行 22/80/443）。

## 购买后检查

```bash
ssh root@<IP>
uname -m                  # 必须是 x86_64
free -h                   # 可用内存 >= 3.5G
df -h /                   # 可用磁盘 >= 25G
curl -I https://api.deepseek.com   # 出站可达
```

## 域名 DNS

| 类型 | 主机记录 | 值 | TTL |
|---|---|---|---|
| A | @ | <服务器 IPv4> | 600 |
| A | www | <服务器 IPv4> | 600 |

DNS 生效后再启动 Caddy；否则 Let's Encrypt 签发会失败。
