# V7 密钥与安全检查

> 检查时间：2026-12-08  
> 结论：Key 未进入 Git、客户端 bundle、Docker 镜像历史、文档或截图。密钥只存在于本机 `.env.local` 与服务端进程环境。

## 存放

- 本地：`.env.local` 的 `AI_API_KEY`，已由 `.gitignore` 忽略。
- 服务器（待部署）：Coolify Secret / 服务端环境变量，不写入 Compose 文件。
- `.env.example` 保持空值，仅列变量名。

## 扫描

```text
git check-ignore -v .env.local .env
→ .gitignore:13:.env.local
→ .gitignore:12:.env

git grep -l -I -E "sk-[A-Za-z0-9]{16,}"
→ none

.next/static/** 扫描 sk-...
→ none

docker history --no-trunc lunheng:v7 | grep -i api_key
→ none
```

## 边界

- `AI_API_KEY` 只在服务端 `runAgent` 读取，无 `NEXT_PUBLIC_AI_API_KEY`。
- 错误日志只记录 provider/model/latency/errorCode，不记录 Prompt 或 Key。
- 模型原始输出仅在 `AI_DEBUG=1` 时打印；生产默认关闭。
- 截图与文档不含 Key；终端输出只显示长度是否为 0，不显示值。

## 如果 Key 曾外泄

1. 立即在 DeepSeek 控制台轮换/吊销。
2. 用新 Key 覆盖 `.env.local` 或 Coolify Secret。
3. 若已进入 Git 历史，使用 `git filter-repo` 清理并强推，再全量扫描。
4. 记录“已轮换”，不记录旧 Key。

## 未完成

- GitHub 仓库/远程尚未创建，因此没有公开仓库的最终扫描。
- VPS/Coolify 尚未提供，服务器端 Secret 权限（600）与 HTTPS 无法实测。
