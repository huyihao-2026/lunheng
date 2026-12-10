# Cloudflare 入口状态（V11，2026-12-10）

## 当前可用

- Workers：`https://lunheng.lunheng.workers.dev`（D1 + OpenNext，已部署，`/login` 200）。
- Pages 代理：`https://lunheng-gateway.pages.dev`（`_worker.js` 反向代理到 Workers）。
- 已验证：Demo 登录、`/practice`、`/settings` Server Action、host-only Cookie、SSE `text/event-stream`（8 个事件，首 delta 约 191ms）。
- D1：18 张表已迁移，种子约 2.35MB（440 用户 / 360 概念 / 120 词 / 39 会话）。
- 本机 Docker：`http://localhost:3000`，app + ASR 均 healthy。

## 已知限制

- Pages 入口的 AI 追问当前回退为 `mock-fallback`，**不宣传为真实 AI 已上线**。
- 国内 4G/5G 未做全运营商实测；Pages 仅作为预览，不是正式参赛地址。
- Workers 新版本曾因构建/密钥配置返回 500，当前保留最后一个可用版本；修改 Worker 前先备份并小步发布。
- 正式入口仍需要香港 VPS + 域名，见 `deploy/PURCHASE.md`、`docs/DEPLOY_HK.md`；当前 `BLOCKED_DEPLOY`。

## 重新发布（仅预览）

1. 在项目根目录确认 `.env.local` 存在 `AI_API_KEY` 与 `AUTH_SECRET`（不输出、不提交）。
2. Workers：`pnpm exec opennextjs-cloudflare build && pnpm exec opennextjs-cloudflare deploy`。
3. Pages：在 `deploy/pages-proxy/` 执行 `wrangler pages deploy . --project-name lunheng-gateway`。
4. 发布后用 `scripts/v11-pages-test.mjs` 验证登录/设置/SSE；失败立即回滚到上一个可用版本。
5. 不要把 Workers/Pages 预览地址写成正式参赛地址。

> 账号邮箱、Account ID、D1 ID 等部署标识不再写入仓库；只保留本机 `wrangler` 登录状态。
