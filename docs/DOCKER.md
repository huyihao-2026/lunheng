# Docker 实跑记录（V3 / M5）

> 本文只写**真实发生**的事。本机 Docker 未能启动，因此没有 `docker build` / `docker compose up` 的成功记录，
> 也没有任何 Docker 截图。下面逐条给出阻塞证据、已完成的镜像侧修复、以及在无 Docker 条件下做过的等价验证。
> 最后附管理员权限下一键复现的完整命令。

- 记录时间：2026-12-06
- 宿主：Windows（`desktop-ojn2384\hyh`），可用磁盘与网络正常
- 结论：**Docker Desktop 未能安装**（无管理员权限 + WSL2 功能未启用），因此 V3 的「Docker 实跑」一项为**阻塞**，未伪造。

## 1. 环境探测（原始输出）

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| docker CLI | `where docker` | 无输出（未安装） |
| Docker Desktop 目录 | `Test-Path "C:\Program Files\Docker"` | `False` |
| 安装包 | 搜索 Downloads / Desktop 的 `Docker Desktop Installer.exe` | 未找到 |
| 当前用户 | `whoami` | `desktop-ojn2384\hyh` |
| 是否管理员 | `([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole("Administrator")` | `False` |
| WSL 功能 | `Get-WindowsOptionalFeature -Online -FeatureName Microsoft-Windows-Subsystem-Linux` | `InstallState = 2`（Disabled） |
| WSL 服务 | `Get-Service LxssManager`、`Get-Service vmcompute` | 服务不存在 |
| WSL 发行版 | `wsl -l -v` | 只打印帮助，无发行版 |
| winget 包 | `winget show --id Docker.DockerDesktop -e` | 成功，版本 `4.101.0` |

## 2. 真实尝试与失败原因

```powershell
# 1) 直接安装 Docker Desktop：安装器要求提权，本会话无 UAC 应答
winget install --id Docker.DockerDesktop -e --accept-package-agreements --accept-source-agreements --disable-interactivity
# → 下载、校验安装包后输出「安装程序将请求以管理员身份运行。期待提示。」
# → 安装程序失败，退出代码 4294967291（0xFFFFFFFB）

# 2) 先启用 WSL2（Docker Desktop 的前置条件）：未提权直接失败
wsl --install
# → exit 1（无法启动服务）

dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
# → Error: 740 Elevated permissions are required to run DISM.

# 3) 期望的静默安装方式（需管理员终端）
Start-Process -FilePath "<Docker Desktop Installer.exe>" -ArgumentList "install","--quiet","--accept-license" -Verb RunAs -Wait
```

**根因**：本会话审批提示被禁用，无法请求提权；WSL2 内核功能处于 Disabled 且 `LxssManager`/`vmcompute` 服务缺失，
即使拿到安装包也需要管理员权限 + 一次重启才能跑容器。因此 `docker build` 无法在本机真实执行。

## 3. 已完成：镜像侧的真实修复（这些改动在有权重的机器上会直接生效）

### 3.1 `pnpm 11` 构建阻塞（这是会让 `docker build` 必然失败的 bug）

症状（干净目录也能复现）：

```
[ERR_PNPM_IGNORED_BUILDS] Ignored build scripts: @prisma/client@6.19.3, @prisma/engines@6.19.3,
esbuild@0.28.2, prisma@6.19.3
Run "pnpm approve-builds" to pick which dependencies should be allowed to run scripts.
exit=1
```

原因：pnpm 11 移除了 `onlyBuiltDependencies`，改用 `allowBuilds` 映射，并且 `strictDepBuilds` 默认 `true`
（见 [pnpm 11 发布说明](https://pnpm.io/zh/blog/releases/11.0)、[错误码说明](https://pnpm.io/errors)）。
原 `pnpm-workspace.yaml` 仍写 `onlyBuiltDependencies`，于是 Prisma 的 postinstall 被跳过并让 install 以 1 退出。

修复后的 `pnpm-workspace.yaml`：

```yaml
packages:
  - "."

allowBuilds:
  "@prisma/client": true
  "@prisma/engines": true
  prisma: true
  esbuild: true
  "@tailwindcss/oxide": true
  sharp: true
  unrs-resolver: true
```

验证（干净副本，`$env:TEMP\lh-pnpm-test2`）：

```
pnpm install --frozen-lockfile
...
.../node_modules/@prisma/engines postinstall: Done
.../node_modules/esbuild postinstall: Done
Done in 23.7s using pnpm v11.28.5
exit=0
```

### 3.2 Dockerfile 修正

| 问题 | 修正 |
| --- | --- |
| `corepack enable` 无版本来源（`package.json` 无 `packageManager`） | `RUN npm install --global pnpm@11.28.5` |
| runner 未 COPY `next.config.ts`，`next start` 读不到配置 | 显式 COPY `next.config.ts`、`tsconfig.json` |
| 空 volume 只有 `prisma db push`，没有内容与演示账号 | 新增 `docker-entrypoint.sh` + `scripts/docker-bootstrap.mjs`：`db push` 后若用户数为 0 则运行 `prisma/seed.ts`（幂等） |
| 没有镜像级健康检查 | Dockerfile 增加 `HEALTHCHECK`（容器内 `node -e fetch('/login')`） |
| `pnpm install` 会因 allowBuilds 缺失失败 | 见 3.1 |
| `.dockerignore` 未排除大体积素材与文档 | 增加 `主题背景图`、`docs`、三个提示词 md |

`docker-compose.yml` 同步：固定 `image: lunheng:v3`、`init: true`、健康检查 `start_period: 60s`、SQLite 落在命名卷 `lunheng-data:/app/data`。

### 3.3 无 Docker 条件下的等价验证（**不是** Docker 实跑）

在 `%TEMP%\lh-image-build` 里按 Dockerfile 的 builder 阶段复刻：复制仓库（排除 `node_modules/.next/data/.tools/shots/docs/主题背景图/.git`）→
`pnpm install --frozen-lockfile` → `prisma generate` → `next build`，结果记录在本次提交的 `docs/V3_CHANGELOG.md` §M5。

运行阶段用独立数据库目录模拟 `/app/data`：

```powershell
$env:DATABASE_URL = "file:D:\传智杯国赛项目\.tmp-docker-data\app.db"
node node_modules/prisma/build/index.js db push --skip-generate
node scripts/docker-bootstrap.mjs          # users=0 → seed（128 概念 / 8 场景 / 120 词 / 演示账号01）
node node_modules/next/dist/bin/next start  # 生产模式
```

实测结果：

- `db push` 在空目录建库成功；
- `docker-bootstrap.mjs` 首次运行播种成功，之后再次运行输出 `database already initialised, skip seeding`；
- 数据库计数：`users=1（仅 demo）/ demoUsers=1 / concepts=128 / scenarios=8 / topics=30 / words=120`；
- `/login` 200；演示账号一键进入 `/practice` 200；新注册用户全页 0 数据；
- 停止进程后重新读取同一个 `.db` 文件，数据仍在（对应命名卷 `lunheng-data` 的持久化语义）。

> 以上验证的是**镜像内的启动脚本与构建命令**，不包含容器隔离、端口映射、卷挂载本身。
> 因此不能算作「Docker 实跑」，V3 该项如实标记为阻塞。

## 4. 管理员权限下的一键复现（供评审机执行）

```powershell
# 0) 管理员 PowerShell
# 1) 启用 WSL2 与虚拟机平台（需重启）
dism.exe /online /enable-feature /featurename:Microsoft-Windows-Subsystem-Linux /all /norestart
dism.exe /online /enable-feature /featurename:VirtualMachinePlatform /all /norestart
wsl --update
wsl --set-default-version 2
# 重启后
wsl --install -d Ubuntu

# 2) 安装 Docker Desktop（或 winget）
winget install --id Docker.DockerDesktop -e --accept-package-agreements --accept-source-agreements
# 启动并等待引擎
& "C:\Program Files\Docker\Docker\Docker Desktop.exe"
docker version   # 直到 Client/Server 都返回
```

```powershell
cd D:\传智杯国赛项目
docker compose build            # 期望：deps/builder/runner 三阶段全部成功
docker compose up -d
docker compose ps               # 期望：STATUS = Up (healthy)
```

验收命令与期望输出：

```powershell
docker compose ps
# NAME      IMAGE        COMMAND                  SERVICE   STATUS
# lunheng   lunheng:v3   "/app/docker-entrypoint…" app       Up (healthy)

Invoke-WebRequest http://localhost:3000/login -UseBasicParsing | % StatusCode   # 200
docker compose exec app ls -l /app/data/app.db                                  # 存在
docker volume ls | Select-String lunheng-data                                   # 存在

# 数据持久化：重启容器 → 记录仍在；删容器留卷 → 记录仍在
docker compose restart app
docker compose rm -sf app
docker volume ls
docker compose up -d
```

关闭宿主 `next start` 后（本项目验证时已关闭），容器内 3000 端口仍应可访问，证明运行不依赖宿主
`node_modules` / `.next`。

## 5. 待补的 Docker 截图（当前**不存在**，不得伪造）

管理员机器上实跑成功后应补：

- `shots/v3-acceptance/v3-docker-ps.png`（`docker compose ps` 显示 healthy）
- `shots/v3-acceptance/v3-docker-login.png`（容器内 /login 页面）
- `shots/v3-acceptance/v3-docker-practice.png`（容器内演示账号 /practice）

## 6. WSL 内 Docker Engine 备选路径（同上需管理员）

```powershell
wsl -d Ubuntu -u root -- bash -lc "apt-get update && apt-get install -y docker.io docker-compose-v2 && service docker start"
wsl -d Ubuntu -- bash -lc "cd '/mnt/d/传智杯国赛项目' && docker compose up -d --build"
```

注意：`/mnt/d` 跨文件系统的 bind mount 会让 SQLite 变慢，命名卷方案（compose 默认）更快。
