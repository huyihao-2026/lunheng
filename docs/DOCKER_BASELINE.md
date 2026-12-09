# Docker 基线（清理后，2026-12-09 00:2x 生成）

## 容器
```
lunheng`tlunheng:v9`tUp 52 seconds (healthy)`t0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
lunheng-asr`tfedirz/faster-whisper-server:latest-cpu`tUp 52 seconds (healthy)`t0.0.0.0:8000->8000/tcp, [::]:8000->8000/tcp
```

## 资源
```
lunheng`t0.00%`t195.9MiB / 5.79GiB`t3.30%
lunheng-asr`t0.34%`t613.1MiB / 5.79GiB`t10.34%
```

## docker system df
```
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          3         2         5.271GB   1.506GB (28%)
Containers      2         2         34.55MB   0B (0%)
Local Volumes   2         1         2.109MB   0B (0%)
Build Cache     34        0         3.4GB     44.99MB
```

## 镜像
```
lunheng:v9`tc731b5f038b9`t1.85GB`t23 minutes ago
lunheng:v8`t25fcacf2cc3e`t1.85GB`t2 hours ago
fedirz/faster-whisper-server:latest-cpu`t760e5e43d427`t1.92GB`t2 years ago
```

## 卷
```
DRIVER    VOLUME NAME
local     lunheng-whisper-cache
local     lunheng_lunheng-data
```

## 主机
- VM 内存上限：5.79 GiB（.wslconfig: memory=6GB, processors=4, swap=4GB）
- C: 可用 57.87 GB
- D: 可用 71.37 GB
- docker_data.vhdx：43.07 GB（D 盘动态 VHD，已 fstrim + compact）

## 验证结果（2026-12-09）
- /login 200；/ 200；/practice 307（未登录重定向，正常）
- ASR /health 200；中文 20 秒样本转写 HTTP 200，10.9s，文本正确
- 数据库备份：backups/app-before-cleanup.db（2,109,440 字节，与容器内 /app/data/app.db 一致）

## vhdx 压缩记录（2026-12-09 00:35）
- 原始：43.07 GB（内部仅用 8.8 GB）
- 第一次 `diskpart compact vdisk`：43.07 → 36.92 GB（只回收 5.9 GB，因 ext4 未 TRIM）
- VM 内 `fstrim -v /mnt/docker-desktop-disk`：trim 997.9 GiB
- 第二次 compact：36.92 → **10.81 GB**
- D 盘可用：71.37 → **103.62 GB**（+32.2 GB）
- 压缩后校验：app.db md5 accf44c4d4af2805460418c9d8499310 与备份一致；/login 200；ASR 200；转写正常
- 以后若 Docker 又变大：`fstrim` 后再 compact 即可
