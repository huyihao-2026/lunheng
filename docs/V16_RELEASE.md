# 论衡 · V16 发布记录（国赛提交版）

> 日期：2026-12-26。V16 的目标是把“本机 Docker + SSH 隧道”的线上方案迁到单台香港 VPS 原生运行，并把国赛代码仓/技术文档/演示材料同步到当前真实状态。

## 1. 线上拓扑

```text
浏览器
  └─ HTTPS → 香港 VPS Caddy（lunhengspeech.xyz / www）
       └─ 127.0.0.1:3001  Next.js 15 standalone（systemd: lunheng-app）
            └─ 127.0.0.1:8000  原生 faster-whisper（systemd: lunheng-asr）
```

- 应用：`/root/lunheng-vps`，Node 18，`server.js`，SQLite `data/app.db`。
- ASR：`/root/faster-whisper-server`，Python 3.12，模型 `/root/asr-model`，`ENABLE_UI=false`，CPU int8。
- 主站不再依赖本机开机、联网或 SSH 隧道；本地 Docker/隧道保留为应急回滚。
- 回滚：恢复 `/root/Caddyfile.pre-vps.bak`，Caddy 反代回 `127.0.0.1:3000`（本机隧道入口）。

## 2. 语音链路关键修复

- 4 秒 PCM 分片、1.2 秒重叠；异步 VAD；短段不提交、静音不硬转写。
- 停止后对整段音频再转写，合并时去重，优先采用整段结果。
- 移除 ASR 提示词中的指令性内容，修复“请使用简体中文”等提示词被转写进结果的问题；增加提示词泄漏后处理。
- Whisper 固定 `language=zh`、`condition_on_previous_text=false`；分片 `vad_filter=false`，整段复核 `vad_filter=true`。
- 简体中文、标点合并与错误/设备回退在服务端和前端双层处理。

## 3. 功能与体验

- 每日概念页增加“标准答案”卡片：默认展开，可收起，浏览器本地朗读（跟读），不参与评分。
- 环境音重构：雨声（雨滴 + 窗沿低频）与慢钢琴（柔和和弦、长衰减、长混响），按需开始/暂停/音量，默认静音。
- V15 去 AI 味文案与版式清理已完成并保留。

## 4. 测试与验证

- TypeScript strict：通过。
- Vitest：72 passed / 10 files。
- Playwright 核心回归：16 passed / 5 specs；ASR 真实录音：3 specs。
- 线上直传 `/api/asr`：20 秒中文音频 200，简体、有标点、无提示词泄漏，服务端耗时约 4.6 秒。
- 线上主站 `/login` 200；登录、今日、训练、知识库、英语等页面在 VPS 原生环境完成实测。

## 5. 国赛材料同步

- `README.md`、`docs/submission/TECHNICAL_DOC.md`、`REVIEW_MAPPING.md`、`SUBMISSION_CHECKLIST.md`、`DEMO_SCRIPT.md`、`docs/README.md`、`docs/TEST_PLAN.md` 已更新到 V16 数字与 VPS 原生拓扑。
- 新增 `deploy/vps-native/` 与 `docs/VPS_NATIVE_DEPLOY.md`，服务器真实 systemd/Caddy/env 模板已脱敏整理。
- 仍需提交前完成：填真实团队信息、录 5–8 分钟视频、推送 GitHub/Gitee。
