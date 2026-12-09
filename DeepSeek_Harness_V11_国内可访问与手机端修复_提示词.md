# 论衡 V11：国内可直连部署 + 手机端修复提示词

> 这份提示词只解决两件事：**让国内网络不挂梯子也能打开**，以及**让手机端不再错乱、不再整页加载失败**。
> 不要改产品选题，不要重做视觉，不要删除已有功能。

---

## 0. 执行契约（先读，再动手）

1. 工作目录：`D:\传智杯国赛项目`。
2. 先读代码、先跑现有项目、先写审计，再改。审计写到 `docs/V11_AUDIT.md`。
3. 不要先问用户“要不要做”；只在该要服务器/域名/账号时停下来要，且一次问清。
4. **不得伪造上线**：没有真实服务器、没有真实 HTTPS URL、没有从国内网络验证通过，就不准写“已上线”。
5. 不得把 `workers.dev` 作为参赛主地址；不得要求评委挂梯子；不得用“临时隧道 + 你的电脑必须开着”的方案冒充部署。
6. 不得把 API Key、AUTH_SECRET、服务器密码写进仓库、文档、截图、日志、Git commit。
7. 每完成一个里程碑：`typecheck` → `lint` → `test` → `build` → 截图 → commit。
8. 现有 Cloudflare 部署保留为备份，不要删除；但参赛地址必须是新的国内可直连地址。
9. 如果用户没有服务器/域名：写到 `BLOCKED_DEPLOY`，给出**最低成本采购清单 + 一键部署包 + 需要用户提供的 4 个值**，不要假装完成。

**完成的定义（Definition of Done）**

- 一个 `https://` 地址，在中国大陆手机 4G/5G（不挂代理）能直接打开登录页。
- 该地址不是 `*.workers.dev`，不是 `localhost`，不是只有本机/局域网能开的隧道；如果是 `*.pages.dev`，必须在中国大陆三网实测通过。
- 390×844 手机端：`/simulation/[id]` 输入区完整可见、可输入、可提交；`/training` 首屏不报错。
- `curl -I` 从国内网络返回 200/307，TLS 证书有效。
- Demo 账号能直达 `/practice`；`/knowledge` 能显示 360 个概念；D1/SQLite 数据不丢。

---

## 1. 先读这些文件

```text
app/(app)/training/page.tsx
app/(app)/error.tsx
app/layout.tsx
features/simulation/simulation-room.tsx
features/training/training-workspace.tsx
components/shell/mobile-tab-bar.tsx
components/shell/app-header.tsx
app/globals.css
docker-compose.yml
Dockerfile
docker-entrypoint.sh
docs/CLOUDFLARE_DEPLOY.md
prisma/seed.ts
data/app.db
```

先跑：

```powershell
# 本地现有服务（若未运行）
docker compose ps
# 或
node node_modules/next/dist/bin/next dev
```

不要先改代码。先复现两个问题，把截图/日志写进 `docs/V11_AUDIT.md`。

---

## 2. 当前事实（不要重复踩坑）

### 2.1 国内访问

- 当前线上：`https://lunheng.lunheng.workers.dev`。
- `workers.dev` 在中国大陆部分运营商被阻断/不稳定；用户已实测“别人需要挂梯子才能进”。
- 但 `pages.dev` 是另一个免费子域，省赛站 `https://heartlandzjh.pages.dev/` 已实测可直连；不能把 Cloudflare 一刀切判定为“必须梯子”。
- 因此：`workers.dev` 不能作为参赛主地址；`pages.dev` 可先做反向代理测试，通过三网实测才可作为主地址；失败再上 VPS。
- 不要尝试“换个 workers.dev 子域”解决；同一域名体系，仍可能被墙。
- 不要用 Cloudflare 免费隧道依赖用户电脑开机；比赛现场电脑一关就失效。

### 2.2 手机端

已确认：

- `features/simulation/simulation-room.tsx:182` 外层 `px-5 pb-10 pt-7`，没有给底部 tab 留空间。
- `:215` 三栏只在 `xl` 生效：`xl:grid-cols-[280px_minmax(0,1fr)_304px]`；手机按文档流先渲染左侧“面试官/模式/岗位”长 aside，再渲染聊天区。
- `:277` 聊天卡 `min-h-[620px] flex-col overflow-hidden xl:max-h-[660px]`；手机没有正确高度约束，`flex-1` 消息区被压扁。
- `:349` 输入区 `border-t px-5 py-3`；`:357` 一行 `flex items-end gap-2` 把麦克风、textarea、提交按钮挤在 390px 内。
- `:383-425` “提示 1/1 / 跳过”与输入区挤在一起；`:427` 提交按钮在右侧，实际截图出现重叠。
- `:440` 右侧 LIVE SCORE 在手机聊天之后，页面很长。
- `app/(app)/training/page.tsx:19-30` 四个并行查询；`concept.findMany({ orderBy: { order: "asc" } })` **没有 select/take**，一次拉 360 条含 `contentJson`；手机端错误编号 `3620129045`，整页错误。

---

## 3. 任务 A：国内可直连部署（最高优先级）

### A1. 方案选择（先做 0 成本 Pages 验证，再决定要不要买服务器）

#### 先做：Cloudflare Pages 反向代理（`*.pages.dev`）

省赛站点 `https://heartlandzjh.pages.dev/` 已证明：**`pages.dev` 和 `workers.dev` 不是一回事**，前者在当前网络可直连，且同样是免费子域、不需要买域名。不要因为它是 Cloudflare 就一并否定。

先创建一个 **Pages 反向代理**，让浏览器访问 `https://lunheng-gateway.pages.dev`，由 Pages Function 转发到现有 Worker：

```js
// deploy/pages-proxy/_worker.js
export default {
  async fetch(request) {
    const url = new URL(request.url);
    url.hostname = "lunheng.lunheng.workers.dev";

    const headers = new Headers(request.headers);
    headers.set("x-forwarded-host", "lunheng-gateway.pages.dev");
    headers.set("x-forwarded-proto", "https");

    const init = {
      method: request.method,
      headers,
      redirect: "manual",
    };
    if (request.method !== "GET" && request.method !== "HEAD") {
      init.body = request.body;
    }
    return fetch(new Request(url.toString(), init));
  },
};
```

部署：

```bash
wrangler pages project create lunheng-gateway --production-branch main
wrangler pages deploy deploy/pages-proxy --project-name lunheng-gateway
```

得到 `https://lunheng-gateway.pages.dev`。

必须测试：

- 登录页、Demo 直进、`/practice`、`/training`、`/simulation/[id]`；
- POST/Server Action 是否被 Next 的 Origin 校验拦截；若被拦，代理里把 `Origin` 改写为 `https://lunheng.lunheng.workers.dev`，并设置 `x-forwarded-host`；
- Cookie 是否落在 `pages.dev`；若 Cookie 的 Domain 写死，改成 host-only；
- SSE/流式响应是否正常（`text/event-stream` 不要被缓冲）；
- 中国大陆手机 4G/5G 不挂代理打开。

**如果 `pages.dev` 三网实测可直连：直接用它作为参赛地址，不买服务器。**  
**如果 `pages.dev` 也被墙/不稳定：再上香港 VPS。** 不要把 VPS 当成唯一答案。

#### 备选：香港轻量云服务器 + Docker Compose + Caddy + HTTPS

适用条件：Pages 代理实测失败，或比赛现场要求更高稳定性。

理由：

- 香港节点不需要 ICP 备案，国内多数网络可直连；
- 现有项目就是 Docker + SQLite，迁移成本最低；
- 可用免费 `sslip.io` 主机名先拿到 HTTPS，不必先买域名；
- 后续有域名时只换 Caddy 的站点地址，不改业务代码。

**不允许作为主方案：**

- `*.workers.dev`；
- ngrok / localtunnel / Cloudflare Quick Tunnel（依赖电脑、URL 随机、评委打不开）；
- “让用户自己挂梯子”；
- 只给部署文档、不给真实 URL 就宣布完成。

注意：`pages.dev` 不是“绝对不被墙”，它是**当前可用的免费候选**；必须以中国大陆手机 4G/5G 实测为准，不能只看你本机或代理网络。

### A2. 采购/前置（没有就停，不要编）

最低配置：

- 2 vCPU / 4GB RAM / 40GB SSD；
- Ubuntu 22.04 或 24.04；
- 香港地域；
- 开放 22、80、443；
- 不需要域名也能先用 `sslip.io`。

成本参考（只写区间，不替用户下单）：

- 香港轻量 2C4G：约 ¥24–60/月，按厂商活动浮动；
- 域名：可选，约 ¥30–80/年；
- 不买域名时用 `sslip.io` 的免费解析，HTTPS 证书仍由 Caddy 自动申请。

需要用户提供（一次问清）：

```text
1. 服务器公网 IP
2. root 密码或 SSH 私钥
3. SSH 端口（默认 22）
4. 是否有域名（没有就回答“没有”，用 sslip.io）
```

没有这些，写 `BLOCKED_DEPLOY`，交付：

- `deploy/` 一键部署包；
- `deploy/PURCHASE.md` 采购清单；
- 一条 `ssh root@IP` 后可直接执行的命令；
- 不要伪造 URL。

### A3. 服务器部署

在服务器上：

```bash
# 1. 基础环境
apt update && apt upgrade -y
apt install -y ca-certificates curl git ufw

# 2. Docker
curl -fsSL https://get.docker.com | sh
systemctl enable --now docker

# 3. 防火墙
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# 4. 代码
mkdir -p /opt/lunheng
cd /opt/lunheng
git clone <你的仓库地址> .
```

如果服务器拉 GitHub 慢，用部署包 `scp` 上传，不要在服务器上反复重试。

创建 `.env`（权限 600）：

```dotenv
NODE_ENV=production
DATABASE_URL=file:/app/data/app.db
AUTH_SECRET=<32字节以上随机值>
AI_API_KEY=<DeepSeek Key>
AI_BASE_URL=https://api.deepseek.com
AI_MODEL=deepseek-chat
AI_MOCK=0
ASR_PROVIDER=whisper
WHISPER_BASE_URL=http://asr:8000/v1
WHISPER_API_KEY=local
NEXT_PUBLIC_APP_URL=https://<你的域名或IP.sslip.io>
```

注意：

- `NEXT_PUBLIC_APP_URL` 是 **build-time** 变量；改了要重新 build，不是只重启。
- `AUTH_SECRET` 用 `openssl rand -base64 48` 生成。
- 不要把 `.env` 提交 Git。

生产 compose 要求：

- `app` 只暴露给 Caddy，不直接暴露 3000；
- `asr` 只在内部网络，不暴露 8000；
- `app` 挂载 `lunheng-data:/app/data`；
- Caddy 暴露 80/443；
- `app` healthcheck 请求 `/login`；
- `asr` healthcheck 请求 `/health`；
- `restart: unless-stopped`；
- 日志 `json-file`，`max-size: 10m`。

启动：

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f app
```

首次启动必须自动建库/播种；如果 entrypoint 没有播种，手动执行一次：

```bash
docker compose -f docker-compose.prod.yml exec app \
  node node_modules/prisma/build/index.js db push --skip-generate
docker compose -f docker-compose.prod.yml exec app \
  node node_modules/tsx/dist/cli.mjs prisma/seed.ts
```

不要重复播种导致重复数据；seed 必须幂等。

### A4. Caddy 与 HTTPS

`deploy/Caddyfile`：

```caddyfile
{
  email admin@example.com
}

{$SITE_ADDRESS} {
  encode gzip zstd
  reverse_proxy app:3000
}
```

`SITE_ADDRESS` 二选一：

- 有域名：`lunheng.example.com`；
- 没域名：`<IP用横杠>.sslip.io`，例如 `1-2-3-4.sslip.io`。

启动：

```bash
docker compose -f docker-compose.prod.yml up -d caddy
docker compose -f docker-compose.prod.yml logs -f caddy
```

验收：

```bash
curl -I https://<SITE_ADDRESS>/login
# 期望 200，证书有效
```

如果 80 端口被云厂商安全组挡住，Caddy 无法完成 HTTP-01；先去控制台放行 80/443，不要直接改成 HTTP。

### A5. 数据迁移

- 现有 Cloudflare D1 是线上数据；本地 `data/app.db` 是完整种子。
- 迁移前先备份：
  - D1：`wrangler d1 export lunheng --remote --output backup-d1.sql`；
  - 本地：复制 `data/app.db` 到 `data/backup-app-YYYYMMDD.db`。
- 如果 D1 只有 Demo/种子数据：直接用本地 `data/app.db` 或重新 seed，简单可靠。
- 如果有真实用户：导出用户/进度/会话，写一次性迁移脚本；不要直接覆盖。
- 迁移后核对：用户数、概念数 360、Demo 账号、最近会话。

### A6. 国内网络验收（必须做）

用手机 4G/5G，关闭 Wi-Fi 和代理：

1. 打开 `https://<SITE_ADDRESS>/login`；
2. 登录 Demo；
3. 进入 `/practice`；
4. 进入 `/training`，确认首屏不报错；
5. 进入 `/simulation/[id]`，输入一句话并提交；
6. 打开 `/knowledge`，确认 360 个概念。

再用另一台不在同一网络的设备测一次。记录：

```text
测试时间：
网络：中国移动/联通/电信 4G/5G
是否代理：否
HTTP 状态：
首屏时间：
截图：
```

只有这些通过，才能说“国内可直连”。

---

## 4. 任务 B：手机端修复

### B1. `/simulation/[id]`：先聊天，后信息

目标：390×844 下，用户进入房间先看到面试官的问题和输入框，不是先看三段说明。

移动端顺序：

```text
[紧凑会话头] 面试官 · 岗位 · 第 N 题 · 剩余时间
[消息列表]   面试官/我的消息，独立滚动
[输入区]     麦克风 + textarea + 提交
[辅助行]     提示 / 跳过 / 字数
[底部 tab]   固定，带 safe-area
```

具体：

1. `aside`（面试官/模式/岗位）桌面保留；手机改为 `<details>` 或底部 sheet“面试官信息”，默认收起，不占首屏。
2. 聊天卡手机高度：
   ```css
   height: calc(100dvh - 52px - 60px - env(safe-area-inset-bottom) - 24px);
   min-height: 520px;
   ```
   用 `flex flex-col`；消息区 `flex-1 min-h-0 overflow-y-auto`；输入区 `shrink-0`。
3. 输入区改纵向：
   ```text
   [textarea 全宽，min-h 72px]
   [麦克风] [提示] [跳过]        [提交回答]
   ```
   提交按钮 `min-h-11`；390 宽不得被挤成窄条。
4. 辅助行“提示 1/1 / 跳过”不能绝对定位盖住 textarea；放到按钮行，或“提示”用 popover。
5. 底部增加 `pb-[calc(60px+env(safe-area-inset-bottom))]`；tab bar 不能盖提交按钮。
6. 手机上 LIVE SCORE 放到“面试官信息”sheet 里，或折叠到消息上方一行，不放在聊天之后拉长页面。
7. 录音按钮 44×44 以上；按住说话/点击开始要有明确状态；录音时 textarea 仍可编辑。

验收：

- 390×844、360×800、430×932 三种宽度；
- 输入框可见宽度 ≥ 220px；
- 提交按钮完整可见，不与 tab 重叠；
- 页面无横向滚动；
- 键盘弹起时输入区不被遮（`visualViewport` 或 `dvh`）。

### B2. `/training`：查询瘦身 + 错误兜底

1. `app/(app)/training/page.tsx:19-30` 改为：
   ```ts
   const concepts = await prisma.concept.findMany({
     orderBy: { order: "asc" },
     take: 60,
     select: {
       id: true,
       slug: true,
       title: true,
       oneLine: true,
       domain: true,
       difficulty: true,
       order: true,
     },
   });
   ```
   不要一次取 360 条 `contentJson`；深度卡只取 60，速览/搜索另做分页。
2. `ConceptProgress` 只取 `conceptId, mastery`，不要 `include concept`。
3. 所有查询加 `try/catch`；失败时返回空数组 + `queryError`，页面显示“训练数据暂时不可用，重试”，不要抛到整页 error。
4. 新增 `app/(app)/training/loading.tsx`：骨架屏，至少 3 张卡。
5. 新增 `app/(app)/training/error.tsx`：`digest` 显示可复制的错误编号；提供“重试 / 回今日”；`reset()` 只重试当前段。
6. `app/(app)/error.tsx` 保留全局兜底，但训练页要有自己的 error boundary；错误编号 `3620129045` 必须能在服务端日志定位。
7. 手机端：深度卡单列；`DEEP DIVE` 的筛选横向滚动；速览卡在手机隐藏或折叠到“更多概念”，不要 8 张长卡堆叠。

验收：

- 手机冷启动 `/training`，首屏 ≤ 3 秒出现内容或骨架；
- 断网/接口失败时显示可重试错误卡，不白屏；
- 连续刷新 10 次不出现整页错误；
- 360 个概念仍可通过“知识库/更多”访问，不是删数据。

### B3. 全局手机壳层

- `app/layout.tsx` 的 viewport 加 `viewportFit: "cover"`。
- `MobileTabBar` 高度 60px + `padding-bottom: env(safe-area-inset-bottom)`；不要 `bottom-3` 悬浮导致盖内容。
- 所有 `(app)` 页面 main 底部 padding ≥ `calc(76px + env(safe-area-inset-bottom))`。
- 固定底栏页面（simulation、vocabulary、topic、settings）单独加 `pb`，不能用全局 padding 一刀切。
- 输入框聚焦时用 `scrollIntoView({ block: "center" })`，不要被键盘遮住。
- 禁止 `overflow-x-hidden` 掩盖布局错误；必须做到真实无横向溢出。

---

## 5. 修改边界

允许改：

- `app/(app)/training/page.tsx`
- `app/(app)/training/loading.tsx`、`error.tsx`（新增）
- `features/simulation/simulation-room.tsx`
- `components/shell/mobile-tab-bar.tsx`
- `app/globals.css` 的移动端安全区/底栏变量
- `docker-compose.prod.yml`、`deploy/Caddyfile`、`deploy/deploy.sh`
- `docs/`、`README.md`

不要改：

- 产品名“论衡”、选题、七 Agent 设定；
- 演示账号数据/密码；
- 训练评分算法；
- 已有 Cloudflare 备份配置（可保留，不删）。

---

## 6. 验收矩阵

| 项目 | 通过标准 |
|---|---|
| 国内直连 | 手机 4G/5G 不挂代理打开 HTTPS 登录页 |
| 非 workers.dev | 地址是 `pages.dev` / 自有域名 / sslip.io，且国内网络实测 |
| Pages 代理 | 若使用，登录/Server Action/SSE/Cookie 全通过 |
| TLS | 证书有效，无“不安全”提示 |
| Demo | 一键进入 `/practice` |
| 知识库 | 360 个概念可见 |
| simulation 390 | 输入框宽 ≥220px，提交按钮完整，无重叠 |
| simulation 360/430 | 无横向滚动，输入区可用 |
| training | 首屏不整页报错，有骨架/错误重试 |
| training 查询 | 不再一次拉 360 条 contentJson |
| 错误编号 | 服务端日志可按 digest 查到 |
| 回归 | `typecheck`、`lint`、`test`、`build` 全过 |
| 截图 | 1440 桌面 + 390/360/430 手机，存 `shots/v11/` |

---

## 7. 里程碑

### M0 审计（不改代码）

- 复现 `/simulation/[id]` 手机重叠、`/training` 错误；
- 记录当前 Cloudflare URL、DNS、服务器现状；
- 写 `docs/V11_AUDIT.md`；
- 判断 `BLOCKED_DEPLOY` 还是可部署。

### M1 手机端 simulation

- 重排、输入区、safe-area、三宽度截图；
- 不改面试逻辑。

### M2 手机端 training

- 查询瘦身、loading/error、骨架；
- 验证 10 次刷新。

### M3 部署包

- `docker-compose.prod.yml`、`Caddyfile`、`deploy.sh`、`PURCHASE.md`；
- 本地 `docker compose config` 通过；
- 服务器可用则部署，不可用则 `BLOCKED_DEPLOY`。

### M4 上线与迁移

- HTTPS、D1/SQLite 备份、seed、Demo；
- 国内网络验收。

### M5 回归与交付

- 桌面 + 手机截图；
- `README` 更新参赛地址；
- `docs/V11_CHANGELOG.md`；
- Git commit。

---

## 8. 交付物

```text
docs/V11_AUDIT.md
docs/V11_CHANGELOG.md
docs/DEPLOY_HK.md
deploy/docker-compose.prod.yml
deploy/Caddyfile
deploy/deploy.sh
deploy/PURCHASE.md
deploy/env.example
shots/v11/desktop-*.png
shots/v11/mobile-390-*.png
shots/v11/mobile-360-*.png
shots/v11/mobile-430-*.png
README.md（参赛地址）
```

`DEPLOY_HK.md` 必须包含：

- 服务器配置、系统、开放端口；
- 从零到 HTTPS 的完整命令；
- 数据备份/恢复；
- 常见错误（Caddy 证书失败、80 被安全组挡、ASR 不健康、D1 迁移）；
- 回滚到 Cloudflare 的步骤。

---

## 9. 启动语（复制到另一条对话）

```text
请完整读取 DeepSeek_Harness_V11_国内可访问与手机端修复_提示词.md，按 §0 开始执行。
不要先问我，不要重写项目，不要改选题。
先读代码、跑现有项目、复现两个问题，写 docs/V11_AUDIT.md；
然后按 M0–M5 修手机端、做香港 VPS + Caddy 部署包。
如果没有服务器/域名，停在 BLOCKED_DEPLOY，给我采购清单和需要我提供的 4 个值，不要伪造上线 URL。
每步运行 typecheck/lint/test/build，截图存 shots/v11/，提交 Git。
```
