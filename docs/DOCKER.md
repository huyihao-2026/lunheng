# Docker 实跑记录（V4，已跑通）

> 本文件只写真实发生的事。  
> 2026-12-06：Docker Desktop 安装完成，`lunheng:v3` 镜像真实 build 成功，容器 `lunheng` 已启动并通过健康检查。  
> 早期“无 Docker 权限、未实跑”的记录已作废，不再作为当前状态。

## 1. 当前结果

| 项目 | 实际值 |
| --- | --- |
| Docker Desktop | 4.101.0 |
| Docker Engine | 29.10.1 |
| 镜像 | `lunheng:v3` |
| 容器 | `lunheng`，`docker compose ps` 显示 `Up (healthy)` |
| 端口 | `http://localhost:3000` |
| 数据卷 | `lunheng_lunheng-data` → `/app/data` |
| 登录页 | `GET /login` → 200 |
| 演示账号 | `demo@lunheng.app` / `Lunheng2026!`，显示名「演示账号01」 |
| 演示入口 | 登录页/落地页点「直接体验演示账号」直达 `/practice` |
| 路由 smoke | `/settings`、`/training/topic`、`/english/shadowing`、`/simulation`、`/knowledge` 全部 200 |
| 首启种子 | users=1、concepts=128、deep=24、topics=30、scenarios=8、words=120、sessions=12 |

## 2. 复现命令

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'

# 1) 构建
cd 'D:\传智杯国赛项目'
& $docker compose build

# 2) 启动（先停掉宿主机 3000 端口的 next start）
& $docker compose up -d

# 3) 等健康检查
& $docker compose ps
& $docker compose logs --tail 120
```

预期日志末尾：

```text
[entrypoint] prisma db push
[entrypoint] bootstrap seed check
[bootstrap] empty database detected, running prisma/seed.ts
...
[entrypoint] starting next server
✓ Ready in 704ms
```

首次启动会自动建库并播种；第二次启动会跳过播种，数据保留在 `lunheng_lunheng-data`。

## 3. 本次真实踩坑与修复

### 3.1 项目名为空

工作目录含中文，Compose 推不出项目名：

```text
project name must not be empty
```

修复：`docker-compose.yml` 顶部加 `name: lunheng`。

### 3.2 Docker Hub 超时

`registry-1.docker.io:443` 超时。配置镜像加速：

```json
{
  "registry-mirrors": [
    "https://docker.m.daocloud.io",
    "https://docker.1ms.run"
  ]
}
```

写入 `C:\Users\hyh\.docker\daemon.json` 后 `docker desktop restart`，`docker info` 能看到两个 mirror。

### 3.3 credential helper 找不到

```text
error getting credentials - err: exec: "docker-credential-desktop": executable file not found
```

原因：当前 PowerShell 的 `PATH` 没有 Docker bin。把  
`C:\Program Files\Docker\Docker\resources\bin` 加进 `PATH` 后重新执行。

### 3.4 builder 阶段没有 pnpm

```text
/bin/sh: 1: pnpm: not found
```

原因：pnpm 只装在 deps 阶段，builder 是独立阶段。修复：

```dockerfile
FROM node:22-bookworm-slim AS builder
RUN npm install --global pnpm@11.28.5 \
  && apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
```

### 3.5 Prisma 引擎平台不匹配

容器报：

```text
Prisma Client could not locate the Query Engine for runtime "debian-openssl-3.0.x".
This happened because Prisma Client was generated for "debian-openssl-1.1.x"
```

修复两层：

1. builder 阶段安装 `openssl`，让 `prisma generate` 识别 Debian 12 / OpenSSL 3；
2. `prisma/schema.prisma`：

```prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "debian-openssl-3.0.x"]
}
```

### 3.6 runner 没有 pnpm

入口不再调用全局 pnpm，直接调用：

```sh
node node_modules/prisma/build/index.js db push --skip-generate
node scripts/docker-bootstrap.mjs
exec node node_modules/next/dist/bin/next start
```

## 4. 健康检查

`docker-compose.yml` 的健康检查请求容器内 `/login`：

```yaml
healthcheck:
  test:
    [
      "CMD",
      "node",
      "-e",
      "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/login').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))",
    ]
  interval: 20s
  timeout: 5s
  start_period: 60s
  retries: 5
```

## 5. 数据与重置

- 数据在命名卷 `lunheng_lunheng-data`，`docker compose down` 不删数据；
- 要彻底重置：`docker compose down -v`，再 `docker compose up -d`；
- SQLite 单文件 `/app/data/app.db`，适合比赛演示，不适合多实例并发写。

## 6. 常用排障

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'
& $docker compose ps
& $docker compose logs --tail 200
& $docker compose exec app sh
& $docker compose restart
```

如果 `ps` 一直是 `health: starting`，先看日志里的 `[bootstrap]` 是否失败；最常见是 Prisma engine 平台不匹配或种子脚本抛错。
