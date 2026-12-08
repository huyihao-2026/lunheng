# Docker 构建与运行记录

> 环境：Windows + Docker Desktop / Docker Engine 29.10.1（Linux 容器）  
> 当前版本：`lunheng:v9` + `lunheng-asr`（本地验收；外部 Coolify 部署未执行）

## 0. V9：app + ASR 双服务，静音可拦截

```text
NAME          IMAGE                                  STATUS
lunheng       lunheng:v9                             Up (healthy)
lunheng-asr   fedirz/faster-whisper-server:...       Up (healthy)
```

| 项 | 值 |
|---|---|
| app 镜像 | `sha256:c731b5f038b960d0c309136395640b0d6b8d4ef884991853fd3922990567adbb` |
| app BUILD_ID | `2DcInf5Xc8MpJewZqfIcQ` |
| ASR | faster-whisper-small，CPU，约 484MB，`/models` 只读挂载 |
| 构建 | app 46.4s；ASR 使用官方镜像 |
| 实测 | 11s 静音 0 字/无幻听；20s 正常语音转写并提交 |

模型不进入 app 镜像，下载方式见 [ASR.md](ASR.md)。`docker compose up -d` 会同时启动 app 与 asr；asr 首次加载约 5s。


## 1. 镜像结构

- 基础镜像：`node:22-bookworm-slim`
- builder：安装 `pnpm@11.28.5`、`openssl`、`ca-certificates`，执行 `prisma generate` 与 `next build`
- runner：只保留运行依赖，安装 `openssl`、`ca-certificates`
- 启动：`docker-entrypoint.sh` 先 `prisma db push`，空库时播种，再 `next start -p 3000`
- 数据：命名卷 `lunheng-data` → 容器 `/app/data/app.db`
- 不使用 Next standalone（Windows 复制 trace symlink 会 EPERM）；Docker 内使用普通 `next start`

## 2. 构建与启动

```powershell
docker compose build
docker compose up -d
docker compose ps
```

2026-12-07 V6 实测：

```text
Image lunheng:v6 Built
Container lunheng Recreated
Container lunheng Started
NAME      IMAGE        STATUS
lunheng   lunheng:v6   Up 8 seconds (healthy)
```

| 项 | 值 |
|---|---|
| build 耗时 | 44.9s |
| 镜像 ID | `sha256:cf36941833679325bedb5338ad9720b8d0d03de49276813857eb5bf3f4df0110` |
| 容器内 BUILD_ID | `VAbi44Pc07Ga6eJ7CNLxEUp` |
| 健康检查 | healthy |
| `/login` | 200 |

## 3. 构建中实际修复过的问题

1. **空项目名**：compose 增加 `name: lunheng`。
2. **registry / credential helper**：Docker Desktop 的 `docker-credential-desktop` 不在 PATH，构建前把 `C:\Program Files\Docker\Docker\resources\bin` 加入 PATH。
3. **builder 无 pnpm**：显式 `npm install -g pnpm@11.28.5`，不依赖 corepack 网络。
4. **runner 无 Prisma openssl**：安装 `openssl` / `ca-certificates`，generator 增加 `binaryTargets = ["native", "debian-openssl-3.0.x"]`。
5. **entrypoint 找不到 CLI**：用 `node node_modules/prisma/build/index.js` 与 `node node_modules/next/dist/bin/next`，不依赖全局 bin。

## 4. 数据与健康检查

- 首次空库自动播种：360 概念、60 深度、30 话题、8 场景、120 词、1 个官方 Demo。
- 访问 `/knowledge` 显示 360 概念；Demo 登录后 `/practice` 正常。
- `docker compose restart` 后容器再次 healthy，数据卷保留。
- 需要 440 演示赛季时，在容器内或挂载的数据文件上执行 `pnpm db:seed:demo`；默认不生成，避免真实排行混入演示数据。

## 5. 本机生产模式

Docker 占用 3000 时，可用：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1 -Port 3002
```

脚本自动定位 `C:\Users\hyh\.workbuddy\binaries\node\versions\*\node.exe`，占用端口时先提示，不盲目 kill。

## 6. 验证记录

| 版本 | 镜像 | 结果 |
|---|---|---|
| V3 | `lunheng:v3` | build/up、healthy、login 200 |
| V4 | `lunheng:v4` | build 49.2s、healthy、360 播种、restart 数据保留 |
| V5 | `lunheng:v5` | build 44.9s、healthy、login 200 |
| V6 | `lunheng:v6` | build 44.9s、healthy、login 200、E2E 12/12 |
| V7 | `lunheng:v7` | 7 Agent、healthy、login 200 |
| V8 | `lunheng:v8` | 本地 ASR + 分块，20s 转写 |
| V9 | `lunheng:v9` | VAD/静音门控/幻听拦截，静音 0 字，healthy |
| V7 | `lunheng:v7` | `sha256:45ccc89560aa…`、容器 BUILD_ID `FJkPy8…`、healthy、login 200、容器内 DeepSeek/7 Agent 可用 |

## 7. 已知边界

- 镜像包含完整 `node_modules`（约 1.8 GB），优先保证离线运行与 Prisma CLI 可用，未做多阶段瘦身。
- Docker 默认只有 1 个官方 Demo；440 演示赛季是显式 seed 选项。
- `ASR_PROVIDER=browser` 时，容器只提供 Web Speech 降级；配置 `WHISPER_API_KEY` 并重启后才启用服务端转写。
