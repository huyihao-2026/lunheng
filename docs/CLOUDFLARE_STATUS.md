# Cloudflare 上线状态

更新时间：2026-12-09

## 已完成

- D1 `lunheng` 已创建：`46aed881-89aa-48b7-b2d7-aefdc7908b53`。
- 迁移已执行：18 张表，`prisma/d1/0001_init.sql` 47 条命令成功。
- 种子已写入：27 个分片，D1 约 2.35 MB；核验 `User=440`、`Concept=360`、`Word=120`、`Session=39`（共 959 行）。
- OpenNext 构建已完成：`.open-next/worker.js`、`.open-next/assets`，Next 15.5.29，exit 0。
- `wrangler.jsonc` 已配置 D1、Workers AI、Assets、`AI_BASE_URL=https://api.deepseek.com/v1`、`AI_MODEL_FAST=deepseek-chat`。
- 本地 Docker 应用仍 healthy：`http://localhost:3000`；`lunheng-asr` 在 8000 healthy。

## 唯一阻塞

Cloudflare 账号邮箱未完成验证。`wrangler secret put` / `wrangler deploy` 均返回：

```text
A request to the Cloudflare API (/accounts/2e5f72adae74afe35dabd89052926b2b/workers/scripts/lunheng) failed.
You need to verify your email address to use Workers.
[code: 10034]
```

账号：`3624319453@qq.com`（Account ID `2e5f72adae74afe35dabd89052926b2b`）。
`GET /client/v4/user` 当前返回 `email_verified: null`。

## 用户只需做一步

1. 用 `3624319453@qq.com` 登录 https://dash.cloudflare.com/
2. 打开 https://dash.cloudflare.com/profile （或账号首页的验证横幅）
3. 点 **Send verification email**（如果已有邮件，找最新一封）
4. 在邮箱里打开 `noreply@notify.cloudflare.com` 的邮件，点验证链接
5. 页面显示 **Email verified / 邮箱已验证** 后，回到本项目

> 只点开邮件不算完成；必须在打开的页面里完成确认，并看到“已验证”。

## 验证后如何部署

双击：

```text
D:\部署用环境需求\deploy-cloudflare.bat
```

或在 PowerShell 里：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\部署用环境需求\deploy-cloudflare.ps1"
```

脚本会：

1. 用 `D:\部署用环境需求\npm-global\wrangler.cmd` 检查登录；
2. 从 `.env` / `.env.local` 读取 `AUTH_SECRET`、`AI_API_KEY`，写入 Worker secrets（不回显）；
3. 执行 `opennextjs-cloudflare deploy`；
4. 输出 `https://lunheng.<subdomain>.workers.dev`。

如果仍报 10034，脚本会停在错误处；不要反复重试，先完成邮箱验证。

## 备注

- Cloudflare 账号验证邮件有时被 QQ 邮箱拦截；检查垃圾箱，并把 `noreply@notify.cloudflare.com` 加入白名单。
- 若页面没有“Send verification email”，在 Account Home 的验证提示里操作，或更换一个可收信邮箱后再验证。
- `NEXT_PUBLIC_APP_URL` 需要等首次部署拿到 workers.dev 域名后再设置并重新部署；不影响首屏和登录。
