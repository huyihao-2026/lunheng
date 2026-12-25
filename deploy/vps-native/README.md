# 香港 VPS 原生部署（当前线上方式）

当前主站不依赖本机 Docker、SSH 隧道或 Cloudflare：

```text
浏览器 → https://lunhengspeech.xyz → Caddy(443，自动 HTTPS)
       → 127.0.0.1:3001 Next.js standalone（lunheng-app.service）
       → 127.0.0.1:8000 faster-whisper（lunheng-asr.service）
```

## 文件

| 文件 | 用途 |
|---|---|
| `lunheng-app.service` | Next.js 生产应用，工作目录 `/root/lunheng-vps` |
| `lunheng-asr.service` | 原生 faster-whisper ASR，模型 `/root/asr-model` |
| `Caddyfile` | 主站与 `www` 反向代理、HTTPS 安全头 |
| `env.example` | 应用环境变量模板（真实值只放服务器） |

## 应用目录

```text
/root/lunheng-vps/
  server.js            Next.js standalone 入口
  .next/               完整构建产物（不要只替换单个 route 或 chunk）
  node_modules/        standalone 运行时依赖
  public/              静态资源与上传文件
  prisma/              schema、迁移/种子（可选）
  data/app.db          SQLite 数据库
  .env                 仅服务器保存
```

## ASR

```text
/root/faster-whisper-server/   faster-whisper-server 源码与 Python 依赖
/root/asr-model/               faster-whisper-small 本地模型
```

ASR 服务通过 `uvicorn --factory faster_whisper_server.main:create_app` 启动，使用
`WHISPER__MODEL=/root/asr-model`、`WHISPER__COMPUTE_TYPE=int8`、
`WHISPER__INFERENCE_DEVICE=cpu`、`ENABLE_UI=false`。

## 安装步骤

1. 准备 Ubuntu 24.04、Node.js 18.18+（当前 VPS 为 18.19.1）、Python 3.12、Caddy。
2. 在本机或 Linux 构建环境执行 `next build`（`next.config.ts` 已启用 `output: "standalone"`），将 complete `.next`、`server.js`、`node_modules`、`public` 打成 tar 上传到 `/root/lunheng-vps`。
3. 上传 SQLite 数据库到 `/root/lunheng-vps/data/app.db`，配置 `.env`。
4. 上传 ASR 源码、安装 Python 依赖，上传 faster-whisper-small 模型到 `/root/asr-model`。
5. 安装两个 systemd 单元并 `systemctl enable --now lunheng-app lunheng-asr`。
6. 将 `Caddyfile` 放入 `/etc/caddy/Caddyfile`，`caddy validate` 后 reload。
7. 验证：
   - `curl -s http://127.0.0.1:8000/health`
   - `curl -s http://127.0.0.1:3001/login`
   - `curl -s https://lunhengspeech.xyz/login`
8. 用真实浏览器跑 `tests/asr/streaming.spec.ts`（fake media 20 秒中文音频），确认录音→转写→提交复盘全链路。

## 已知坑

- VPS 为 Node 18 时没有全局 `File`，应用 ASR 路由不能使用 `instanceof File`；当前已改为检测 `arrayBuffer` 的兼容写法。
- standalone 运行时，`.next` 的 `build-manifest.json`、`app-build-manifest.json`、chunks/static 必须与 `server.js` 同一批次构建；只替换一个 `route.js` 会导致 JS 404 或 `MODULE_NOT_FOUND`。
- faster-whisper-server 与 PyAV 19.1.0 不兼容（`metadata_errors`），需 `av<19`（当前 18.1.1）。
- 必须给应用设置 `ASR_MODEL=/root/asr-model`，否则请求会尝试加载云端模型名并触发联网下载。

## 回滚

- 备份 `/root/Caddyfile.pre-vps.bak`；把主站 `reverse_proxy` 指回 `127.0.0.1:3000` 即可回到旧的本机隧道方案（需要本机隧道在线）。
- 本地 Docker 仍可作为开发和应急回滚环境。
