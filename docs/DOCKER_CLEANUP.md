# 论衡 Docker 内存与磁盘清理清单

> 交给另一个工作区执行。  
> 先审计、先备份，再清理；**任何带删除的命令都要先确认目标**。  
> 不要执行 `docker system prune -a --volumes`，那会连数据库卷一起删掉。

---

## 0. 当前快照（2026-12-08）

### 容器

| 容器 | 镜像 | 状态 | 内存 |
|---|---|---|---|
| `lunheng` | `lunheng:v8` | healthy | 252 MiB |
| `lunheng-asr` | `fedirz/faster-whisper-server:latest-cpu` | healthy | 1.033 GiB |

- 两个容器合计约 **1.3 GiB**；
- Docker VM 上限 **7.702 GiB**，实际 `vmmem` 约 **2.13 GiB**；
- `docker stats` 里的 `LIMIT 7.702GiB` 是 **WSL2 VM 的上限**，不是当前用了 7.7GB。

### 磁盘

```text
Images          7 个    10.97 GB   可回收 7.151 GB（65%）
Containers      2 个    34.46 MB   可回收 0
Local Volumes   2 个     2.105 MB  可回收 0
Build Cache     215 项  30.3 GB    可回收 21.24 GB
```

### 镜像

```text
lunheng:v8                                1.85 GB   当前使用
lunheng:v7                                1.85 GB   旧
lunheng:v6                                1.83 GB   旧
lunheng:v5                                1.83 GB   旧
lunheng:v4                                1.83 GB   旧
lunheng:v3                                1.83 GB   旧
fedirz/faster-whisper-server:latest-cpu   1.92 GB   ASR 使用
```

### 卷

```text
lunheng_lunheng-data     SQLite 数据库，必须保留
lunheng-whisper-cache    Whisper 模型缓存，可删但会重新下载
```

### 结论

- **内存没有“爆炸”**：容器 1.3GB，VM 实际 2.1GB；高的是 Docker Desktop 的 WSL2 预留上限（8GB）和镜像/构建缓存。
- **磁盘真正占空间的是构建缓存 30.3GB + 旧镜像 7.15GB**；清理后可释放约 **28GB**。
- 不要为了省内存删数据库；SQLite 数据在 `lunheng_lunheng-data` 卷。

---

## 1. 安全原则

1. 先备份数据库，再动 Docker。
2. 只删旧应用镜像 `lunheng:v3`–`v7`；保留 `lunheng:v8` 和 ASR 镜像。
3. 只清构建缓存和 dangling images；**不执行 `volume prune`**。
4. 不删 `lunheng_lunheng-data`。
5. 清理期间站点会短暂停止；先告知用户。
6. 任何“迁移 C 盘 WSL 系统盘”的操作，必须可回滚，不能直接删除。

---

## 2. 第一步：备份数据库

```powershell
cd 'D:\传智杯国赛项目'
New-Item -ItemType Directory -Force -Path '.\backups' | Out-Null

# 停应用，保证 SQLite 文件一致
& 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' compose stop app

# 从容器复制数据库
& 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' cp lunheng:/app/data/app.db '.\backups\app-before-cleanup.db'

# 校验文件存在且非 0
Get-Item '.\backups\app-before-cleanup.db' | Select-Object FullName,Length,LastWriteTime

# 启动应用
& 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' compose start app
```

期望：文件大小与容器内 `app.db` 接近；如果复制失败，**停止，不要继续清理**。

---

## 3. 第二步：只读审计

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'

& $docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
& $docker stats --no-stream --format 'table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}'
& $docker system df
& $docker images --format 'table {{.Repository}}:{{.Tag}}\t{{.ID}}\t{{.Size}}\t{{.CreatedSince}}'
& $docker volume ls
```

把输出保存到 `docs/DOCKER_BASELINE.md`，作为清理前基线。

---

## 4. 第三步：删旧应用镜像

只删这 5 个：

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'

& $docker image rm lunheng:v3 lunheng:v4 lunheng:v5 lunheng:v6 lunheng:v7
```

不要删：

```text
lunheng:v8
fedirz/faster-whisper-server:latest-cpu
```

如果某个镜像被容器占用，先确认没有旧容器在使用；不要 `-f` 强删正在用的镜像。

---

## 5. 第四步：清构建缓存

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'

# 清全部构建缓存；下次构建会慢一点
& $docker builder prune -f

# 如果不想全清，可只清 72 小时前的：
# & $docker buildx prune -f --filter "until=72h"
```

预期：释放约 **21GB**；这是最大的一块。

---

## 6. 第五步：清 dangling 镜像（可选）

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'

& $docker image prune -f
```

只删没有 tag、没有被引用的中间镜像；不会删 `lunheng:v8` 或 ASR 镜像。

---

## 7. 第六步：不要动卷

```text
保留：lunheng_lunheng-data
可选：lunheng-whisper-cache
```

- `lunheng_lunheng-data`：SQLite 数据库，删了学习记录全没；
- `lunheng-whisper-cache`：模型缓存，删了下次启动会重新下载；如果磁盘非常紧，可删，但需要重新拉模型。

**不要执行：**

```powershell
# 禁止
docker system prune -a --volumes
docker volume prune
```

---

## 8. 第七步：限制 Docker Desktop 内存

当前没有 `C:\Users\hyh\.wslconfig`，Docker VM 上限 7.702GB。

### 方案 A：Docker Desktop UI

```text
Docker Desktop → Settings → Resources → Advanced
Memory: 6 GB
CPUs: 4
Swap: 4 GB
Apply & Restart
```

### 方案 B：`.wslconfig`

新建 `C:\Users\hyh\.wslconfig`：

```ini
[wsl2]
memory=6GB
processors=4
swap=4GB
```

然后：

```powershell
wsl --shutdown
```

重新启动 Docker Desktop，等待 `docker ps` 正常。

注意：

- 6GB 是上限，不是实际占用；实际仍约 2GB。
- 如果构建时 OOM，临时调到 8GB；构建完再调回 6GB。
- 不要设 2GB 以下；ASR + Next build 可能 OOM。

---

## 9. 第八步：ASR 容器内存

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'

# 不测试语音时，可以停 ASR，释放约 1GB
& $docker stop lunheng-asr

# 需要语音时再启动
& $docker start lunheng-asr
```

但注意：停了 `lunheng-asr` 后，语音转写不可用；路演/答辩前不要停。

如果希望长期更低内存：

- 使用更小的 Whisper 模型（base/tiny）；
- 或改用外部 ASR API（需要额外 Key）；
- 这会牺牲识别质量，先测再决定。

---

## 10. 第九步：C 盘旧 WSL 系统盘（高风险，先别做）

当前：

```text
D 盘数据盘：D:\Docker Desktop\disk\docker_data.vhdx（约 2GB）
C 盘系统盘：C:\Users\hyh\AppData\Local\Docker\wsl\main\ext4.vhdx（约 9GB）
```

C 盘这块是 Docker Desktop 的 **WSL 系统发行版**，不是数据盘；官方没有“一键迁移”。不要直接删除。

如果 C 盘实在紧张，按下面顺序，且必须可回滚：

1. 退出 Docker Desktop；
2. `wsl --shutdown`；
3. 把 `C:\Users\hyh\AppData\Local\Docker\wsl\main` 改名为 `main.bak`；
4. 启动 Docker Desktop，确认 `docker ps`、站点、ASR 都正常；
5. 确认稳定运行 24 小时后再删除 `main.bak`；
6. 如果启动失败，退出 Docker，把 `main.bak` 改回 `main`。

**不要在没有备份/没有回滚的情况下删除这个目录。**

---

## 11. 第十步：验证

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'

& $docker ps
& $docker stats --no-stream
& $docker system df
Invoke-WebRequest -UseBasicParsing http://localhost:3000/login | Select-Object StatusCode
```

期望：

- `lunheng`、`lunheng-asr` 都 healthy；
- `/login` 200；
- Demo 登录 `/practice` 200；
- 语音测试能正常转写；
- 镜像总量降到约 3.8GB，构建缓存明显下降；
- 内存实际仍在 1.3–2.2GB 左右，上限 6GB。

---

## 12. 回滚

如果清理后站点异常：

```powershell
cd 'D:\传智杯国赛项目'

# 重建应用镜像（缓存已清，会慢）
& 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' compose build app
& 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' compose up -d

# 如果数据库异常，用备份恢复：
# & 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' compose stop app
# & 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' cp '.\backups\app-before-cleanup.db' lunheng:/app/data/app.db
# & 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' compose start app
```

---

## 13. 给执行工作区的一页结论

```text
1. 先备份 app.db。
2. 删旧镜像 lunheng:v3–v7，保留 v8。
3. docker builder prune -f，释放约 21GB。
4. 不删 volume；保留 lunheng_lunheng-data。
5. Docker Desktop 内存上限调到 6GB；实际约 2GB 是正常的。
6. ASR 容器占 1GB；不测试语音时可停，路演前要启动。
7. C 盘 9GB WSL 系统盘不要直接删；改名验证后再删。
8. 清理后验证 /login、Demo、语音、ASR；异常用备份回滚。
```
