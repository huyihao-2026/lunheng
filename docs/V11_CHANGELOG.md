# V11 变更记录：国内入口与手机端

日期：2026-12-10

## 结论

- 手机端 `/simulation/[id]` 与 `/training` 已修复并实测。
- Cloudflare Pages 反代已上线（`https://lunheng-gateway.pages.dev`），登录、Server Action、Cookie、SSE 均通过；AI 追问在该入口回退为 `mock-fallback`，不作为“真实 AI 已上线”宣传。
- 香港 VPS、域名、SSH 凭据均不存在，M4 **BLOCKED_DEPLOY**；`deploy/` 包与采购清单已交付，不伪造正式地址。

## M1 手机端面试

修复前（390×844）：页面 2547px，聊天从约 1050px 开始，textarea 100×48，提交在 1012px，tabbar 盖住输入区。

修复后：

| 视口 | 页面高 | 输入框宽 | 提交按钮 | 横向溢出 |
|---|---|---|---|---|
| 390 | 960px | 300px | top 701，完整可见 | 0 |
| 360 | 916px | 270px | 完整可见 | 0 |
| 430 | 1048px | 340px | 完整可见 | 0 |

- 聊天区优先；面试官/模式收进原生 `<details>`，桌面仍显示完整 aside。
- 手机聊天卡使用 `100dvh` 约束；消息区 `min-h-0 overflow-y-auto`。
- 输入区改为纵向：textarea 全宽，第二行麦克风 + 提示/跳过 + 提交。
- LIVE SCORE / AGENT / RUBRIC 在手机收进“实时评估与评分标准”折叠区。
- 保留桌面三栏布局、SSE、计时、评分和面试逻辑不变。

## M2 手机端训练

- `concept.findMany` 改 `select` 并 `take: 60`；不取 `contentJson`，只取卡片所需字段。
- `conceptProgress` 按用户 + 已练概念查，不再 `include concept`。
- 深读/速览数量用 `count` 单独查询，不再为计数拉全表。
- 新增 `app/(app)/training/loading.tsx` 骨架与 `error.tsx`（含 digest 与重试）。
- 查询用 try/catch，失败时页面显示“训练内容加载失败”，而不是整页白屏。
- 10 次刷新：0.07–0.40s，全部 200，页面高稳定 2475–2480，console error 0。

## M3/M4 部署

### 已上线（免费、非正式）

- Pages 项目 `lunheng-gateway`，反代 `https://lunheng.lunheng.workers.dev`。
- 入口：`https://lunheng-gateway.pages.dev`。
- 已验证：demo 登录 `/practice`、`/settings` Server Action、host-only cookie、SSE `text/event-stream`（8 events，首 delta 191ms）。
- 未验证：国内 4G/5G 全运营商直连、普通邮箱登录、上传、ASR、真实 AI provider。

### 未上线（正式）

- 无香港 VPS、无域名。采购清单与四件套见 `deploy/PURCHASE.md`。
- 部署包：`deploy/docker-compose.prod.yml`、`deploy/Caddyfile`、`deploy/deploy.sh`、`deploy/env.example`。
- 手册：`docs/DEPLOY_HK.md`（含备份/恢复、证书失败、ASR 不健康、回滚 Cloudflare）。

## 验证

- `pnpm typecheck`：通过。
- `pnpm lint`：通过。
- `pnpm test`：63 项通过。
- `pnpm build`：19/19 页面通过，BUILD_ID `CISxlylsuypttj9tNLSWI`。
- Docker：`lunheng:v11` + `lunheng-asr` 双服务 healthy，`http://localhost:3000/login` 200；390/360/430 手机审计与 build 一致（textarea 300/270/340，无 tabbar 遮挡，console 0）。
- Playwright：12/12 通过（含 360/390 宽无横向滚动、主操作首屏、资料/设置流程）。桌面 + 390/360/430 手机截图；`shots/v11/`。
- 训练页 10 次刷新：HTTP 200，0.07–0.40s，页面高 2475–2480；console error 0。
- Git：本文件所在提交。

## 不做

- 不改产品名、选题、七 Agent 设定、演示账号数据、训练评分算法。
- 不删除 Cloudflare Workers/D1 备份配置。
- 不把 Pages 预览地址写成正式参赛地址。
