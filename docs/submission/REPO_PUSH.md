# 代码仓库推送与权限检查

> 官方要求：GitHub 或 Gitee，Public 或向评审开放访问权限；保留完整 Git 提交历史；README 包含项目介绍、技术架构、安装运行、团队信息。

## 一、当前仓库状态（2026-12-24）

- 本地路径：`D:\传智杯国赛项目`
- 分支：`main`
- 现有提交作者：`HUYIHAO-2026 <huyihao2026@users.noreply.github.com>`
- 当前 **没有配置 remote**（等待创建远端后添加）。
- 提交历史从 M0 到 V13 保留；不要 squash。

## 二、推送前检查（PowerShell）

```powershell
cd "D:\传智杯国赛项目"
$env:Path = "C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6;" + $env:Path

# 1. 状态与历史
& "C:\Program Files\Git\cmd\git.exe" status --short
& "C:\Program Files\Git\cmd\git.exe" log --oneline -8

# 2. 确认敏感文件未被跟踪
& "C:\Program Files\Git\cmd\git.exe" ls-files | Select-String -Pattern "\.env|\.db$|\.log$|backups|API_KEY|secret"

# 3. 确认最新文档和构建
Get-Item README.md, docs\submission\TECHNICAL_DOC.pdf | Select-Object Name,Length,LastWriteTime
```

`.gitignore` 已忽略：

- `.env` / `.env.local` / `.env.*.local` / `deploy/.env`
- `*.db` / `*.db-*` / `data/` 数据库文件（以实际 `.gitignore` 为准）
- `backups/`、`shots/` 下的大体积临时产物、`*.log`
- 历史提示词已移动到 `docs/history/prompts/`（可提交，不含 Key）

## 三、创建远端并推送

### 选项 A：GitHub

1. 用 GitHub 网页创建空仓库，例如 `lunheng-ai-web`，**不要**勾选 README/.gitignore/License。
2. 添加 remote 并推送：

```powershell
cd "D:\传智杯国赛项目"
$git = "C:\Program Files\Git\cmd\git.exe"
& $git remote add origin https://github.com/HUYIHAO-2026/lunheng-ai-web.git
& $git push -u origin main
```

3. 仓库 Settings → 确认 Public，或添加评审为只读协作者；记下仓库链接，填入 `TEAM.md` 与提交平台。

### 选项 B：Gitee

```powershell
cd "D:\传智杯国赛项目"
$git = "C:\Program Files\Git\cmd\git.exe"
& $git remote add origin https://gitee.com/HUYIHAO-2026/lunheng-ai-web.git
& $git push -u origin main
```

如需要密码/令牌，使用平台提供的个人访问令牌，不把令牌写入命令历史/文档。

## 四、团队信息与 README

- 填写 `docs/submission/TEAM.md` 与 `README.md` 第九节。
- 多人协作时，在 `TEAM.md` 补充贡献表；不要冒用身份。
- 比赛官方可能核对成员信息，务必真实。

## 五、评审视角验证

1. 用无痕窗口打开仓库链接，确认可见。
2. 检查首页 README：项目介绍、架构、安装、运行、团队信息、在线地址、测试数据。
3. 点开 `docs/submission/TECHNICAL_DOC.pdf` 能在浏览器预览，页数 ≤30。
4. 按 README 复制到新目录执行 `pnpm install`、`pnpm exec prisma db push`、`pnpm db:seed`、`pnpm dev`，确认可跑。
5. 在线地址 <https://lunhengspeech.xyz> 用移动网络再开一次；演示账号可登录。
6. 如仓库仍为 Private 且未加评审权限，视为未提交，务必改为 Public 或邀请评审。

## 六、大文件与环境

- 不要提交 `node_modules/`、`.next/`、`backups/`、测试视频、模型文件、Docker 镜像导出包。
- 如误提交真实 Key：立刻在服务商后台作废/轮换 Key，再清理 Git 历史；仅删除文件不够。
- Docker 运行说明见 `README.md` 与 `docs/ASR.md`；VPS 部署见 `docs/VPS_TUNNEL_DEPLOY.md`、`docs/DEPLOY_HK.md`。

## 七、提交后

- 保存仓库链接、最新 commit hash、在线地址、演示账号、PDF 与视频文件名。
- 在提交平台一次性上传/填写；保留截图与回执。
- 截止前 24 小时冻结功能，只修阻塞性缺陷与文档错误。
