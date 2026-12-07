# Docker 部署与实测（V4 / V5）

> 本文只记录实际执行结果，不引用历史结论。V4 镜像 `lunheng:v4` 与 V5 镜像 `lunheng:v5` 均已真实 build / up / restart，并通过登录与数据校验。

## V5（2026-12-07）

| 项 | 值 |
|---|---|
| 镜像 | `lunheng:v5` |
| 镜像 ID | `8bf649659e86`（完整 manifest `sha256:8bf649659e865234adb83d6d7d5874df4898ce786eb327b441375f77597808c8`） |
| 构建 | `docker compose build --progress plain`，DONE 38.6s |
| 容器 | `lunheng`，`healthy`，`0.0.0.0:3000->3000/tcp` |
| 容器内 BUILD_ID | `lAPU48WcnNmFdijJzp6Bj` |
| Host BUILD_ID | `G06KrMGxB4AKGFgePOuOp` |
| 登录 | `GET /login` → 200 |
| 数据 | 容器卷保留，`[bootstrap] users=2 concepts=360`，未重复播种 |

```powershell
$env:PATH = "C:\Program Files\Docker\Docker\resources\bin;C:\Program Files\Docker\Docker\resources;$env:PATH"
docker compose build --progress plain
docker compose up -d
docker compose ps
docker compose exec -T app cat .next/BUILD_ID
```

日志：`shots/v5-acceptance/docker-build.log`。

---

## V4（2026-12-06）

## 环境

| 项 | 值 |
|---|---|
| Docker Engine | 29.10.1 |
| Docker CLI | `C:\Program Files\Docker\Docker\resources\bin\docker.exe` |
| Compose 项目名 | `lunheng` |
| 镜像 | `lunheng:v4` |
| 镜像 ID | `e95d2fa607b7`（完整 manifest `sha256:e95d2fa607b7f8e255b0a6e5a901354142d9bb71c1eb4a1c6fc02b0e6265e44d`） |
| 体积 | 1.83 GB |
| 容器构建 ID | `ifdwLyR4j0iLemYu-DQos` |
| 容器 | `lunheng`，`healthy`，`0.0.0.0:3000->3000/tcp` |
| 数据卷 | `lunheng_lunheng-data` → `/app/data` |

## 构建

```powershell
$env:PATH = "C:\Program Files\Docker\Docker\resources\bin;D:\传智杯国赛项目\.tools\git\cmd;$env:PATH"
docker compose down -v
docker compose build --progress plain
```

实测日志（`shots/v4-acceptance/docker-build.log`）：

```text
#16 43.00  ✓ Compiled successfully in 20.3s
#31 naming to docker.io/library/lunheng:v4 done
#31 DONE 49.2s
 Image lunheng:v4 Built
```

首次构建曾失败：

```text
#3 ERROR: error getting credentials - err: exec: "docker-credential-desktop":
executable file not found in %PATH%
```

根因：`~/.docker/config.json` 的 `credsStore=desktop`，但当前进程 PATH 不含 Docker Desktop 的 `resources\bin`。将 Docker 目录加入 PATH 后构建成功；未修改 Docker 配置文件。

## 启动

```powershell
docker compose up -d
docker compose ps
docker compose logs --tail 40
```

实测：

```text
NAME      IMAGE        STATUS                    PORTS
lunheng   lunheng:v4   Up 12 seconds (healthy)   0.0.0.0:3000->3000/tcp
```

容器首次启动会自动：

1. `prisma db push` 建表；
2. 检测空库并执行 `prisma/seed.ts`；
3. `next start` 启动。

真实种子日志：

```text
[bootstrap] users=0 concepts=0
[bootstrap] empty database detected, running prisma/seed.ts
种子完成： { concepts: 360, deep: 60, topics: 30, scenarios: 8, words: 120, users: 1, notes: 4, chunks: 13, sessions: 12 }
分类计数：政治哲学52 / 逻辑与论证52 / 经济学52 / 心理学52 / 英语表达52 / 语言学50 / 社会学50
✓ Ready in 668ms
```

容器内校验：

```text
{"concepts":360,"users":1,"words":120}
```

## 页面验证

- `GET http://localhost:3000/login` → **200**（24,519 bytes）。
- 演示账号登录 → `/practice`，练习首页正常，无 console error。
- `/knowledge` 显示 **360 个概念**，无 console error。
- 截图：`shots/v4-acceptance/v4-docker-login.png`、`v4-docker-practice.png`、`v4-docker-knowledge.png`。

## 重启与数据持久化

```powershell
docker compose restart
docker compose ps
docker exec lunheng node -e "...Prisma count..."
```

实测：

```text
lunheng   lunheng:v4   Up 10 seconds (healthy)
{"concepts":360,"users":1,"words":120}
login after restart: 200
```

`docker compose down` 保留命名卷；只有 `docker compose down -v` 才删除数据。本次为验证首次播种，使用过 `down -v` 清空旧 V3 数据。M6 最终重建镜像后再次 `up -d`，复用同一命名卷，容器仍 healthy，计数保持 360/1/120。

## 本机非 Docker 启动

Docker 占用 3000 时，可用脚本在 3002 启动本机生产版本：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1 -Port 3002
```

实测返回 `200`，Node 自动定位到 `C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6\node.exe`。

## 已知边界

- 镜像包含完整 `node_modules`（1.83 GB），优先保证离线可运行与 Prisma CLI 可用，未做多阶段瘦身。
- 容器首次播种只创建官方内容与 **1 个演示账号**，不创建 440 位演示学员；需要演示赛季时在宿主机执行 `pnpm db:seed:demo` 后，容器读取同一数据库文件。
- 语音 ASR 在容器内默认 `ASR_PROVIDER=browser`，仅浏览器 Web Speech 可用；配置 `WHISPER_API_KEY` 后重启容器才启用服务端转写。
