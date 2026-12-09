# 论衡 V10：麦克风设备修复 + 信息简化 + Cloudflare 部署

> 交给同工作区另一条 DSH 会话执行。  
> 本轮三件事：**修麦克风“明明说话却 0 峰值”**、**全站信息简化**、**部署到 Cloudflare**。  
> 不重写产品，不伪造部署成功，不用旧的 VPS/Docker 部署方式。

---

## 0. 执行契约

1. 工作目录：`D:\传智杯国赛项目`。
2. 当前本地生产栈：
   - `lunheng`：`lunheng:v8`，`http://localhost:3000`；
   - `lunheng-asr`：本地 faster-whisper，`http://localhost:8000/v1`；
   - V9 已加入设备选择、VAD、静音 chunk 门控、幻觉拦截。
3. 先读代码、先复现，再改；不要先问用户。
4. 三项任务按 M0–M6 执行，每步可回滚；本地 Docker 版本必须继续可用。
5. 不删数据库学习记录；不改评分维度；不删 V8/V9 已完成的语音安全逻辑。
6. 所有“已部署”结论必须有真实 URL、HTTP 响应、截图、日志；没有就如实写“未部署，缺什么”。
7. 完成后写 `docs/V10_AUDIT.md`、`docs/V10_UI_AUDIT.md`、`docs/CLOUDFLARE_DEPLOY.md`，并提交 Git。

---

## 1. 麦克风问题：先定性，不要继续调 VAD

### 1.1 截图事实

用户截图：

- 录音 `00:08`；
- 音频约 `2 KB`；
- `已录 8.1s / 人声 0.0s / 输入峰值 0%`；
- `已跳过静音 3 段`；
- 设备：`麦克风 (iKF-V11 Pro) (365...)`；
- 状态：`没有检测到人声`；
- 用户明确说“我明明说了话”。

### 1.2 结论

- **不是 VAD 阈值太高**：`peak=0%` 表示 AnalyserNode 收到的时域样本全是 128，即**流本身是数字静音**；VAD 只是正确拒绝了静音。
- **不是“用户没说话”**：是**浏览器拿到的这条 MediaStream 没有声音**。
- 2 KB / 8 秒也说明 Opus 基本没编码到语音，接近纯静音。
- 当前文案把“设备没有输入信号”误写成“没有检测到人声”，用户会以为是自己表达的问题；必须区分。

### 1.3 最可能的原因（按概率）

1. 选中的 `iKF-V11 Pro` 是蓝牙耳机的**输出/免提端**，不是可用麦克风；Windows 暴露了多个同名端点。
2. 耳机麦克风硬件静音，或 Windows 输入设备被禁用。
3. Chrome 站点麦克风权限选错设备；系统默认与页面选择不一致。
4. `getUserMedia` 的 `deviceId: { exact }` 命中了错误端点；或蓝牙切换后 track 已 `muted`。
5. `AudioContext` 被挂起，或 `MediaStreamTrack.enabled=false`。
6. 极少数：`echoCancellation:false / noiseSuppression:false / autoGainControl:false` 与蓝牙驱动组合导致无输入；需要降级 constraints。

### 1.4 必须实现的设备诊断

在 `features/training/use-recorder.ts` 与录音卡片中增加：

#### A. 设备状态

```ts
type MicDeviceState = {
  label: string;
  deviceId: string;
  readyState: MediaStreamTrackState;
  muted: boolean;
  enabled: boolean;
  settings: MediaTrackSettings;
  contextState: AudioContextState;
};
```

录音开始后显示/记录：

- `track.label`（实际设备名，不是用户选择项的名字）；
- `track.readyState`、`track.muted`、`track.enabled`；
- `track.getSettings()` 的 `deviceId`、`sampleRate`、`channelCount`；
- `AudioContext.state`；
- 监听 `track.onmute` / `onunmute`。

#### B. 设备静音状态

新增独立状态，不要混用：

```ts
type RecorderIssue = "none" | "device-silent" | "no-speech" | "permission" | "unsupported";
```

- `device-silent`：`peak < 0.005` 且已录 ≥ 1.5 秒；
- `no-speech`：`peak >= 0.01` 但 `voicedRatio < 0.05`；
- 文案必须不同：
  - `device-silent`：**“当前麦克风没有输入信号”**，不是“你没有说话”；
  - `no-speech`：**“检测到环境声，但没有检测到人声”**。

#### C. 录音前/录音中自检

- “测试麦克风 3 秒”必须实际录音并回放，不能只显示按钮；
- 测试结果给 `peak`、`voicedRatio`、实际设备名；
- `peak=0` 时给出四步检查：
  1. Windows 设置 → 系统 → 声音 → 输入；
  2. 耳机/麦克风硬件静音键；
  3. Chrome 地址栏左侧 → 网站设置 → 麦克风；
  4. 是否有多个 `iKF-V11 Pro` 端点，改用“耳机麦克风”或系统默认。
- 录音中如果 `peak` 持续 1.5 秒为 0：
  - 暂停发送 chunk；
  - 在录音卡片内显示一条黄色提示；
  - 提供“切到系统默认麦克风”按钮；
  - 不自动切换，不静默继续。

#### D. 设备切换与降级

- 设备下拉列出所有 `audioinput`，包括 `default` 和 `communications`；
- “使用系统默认”按钮；
- `getUserMedia` 先尝试：

```ts
{
  audio: {
    deviceId: selected ? { exact: selected } : undefined,
    channelCount: 1,
    sampleRate: 48000,
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
  },
}
```

- 失败或 `peak=0` 时，允许用户切默认；不要偷偷切换；
- 如果蓝牙设备在 `getSettings().deviceId` 与选择不一致，显示实际 deviceId 后四位，帮助定位。

#### E. 录音回放

- 录音结束后保留“播放本次录音”；
- 如果回放也没有声音，说明采集端就是静音，不是 ASR 的锅；
- 在“检查麦克风”面板里放回放，不要在主界面堆叠。

### 1.5 验收

- 用户选择错误/静音的 `iKF-V11 Pro` 时，界面明确显示“当前麦克风没有输入信号”，并给出切换按钮；
- 切到正确设备后，正常说话 `peak > 0`、`人声 > 0s`、能转写；
- 不再出现“明明说话但显示 0% 却只提示没有检测到人声”的误导；
- 不能用“放宽 VAD 阈值”来让静音通过；宁可提示设备问题。

---

## 2. 信息简化：一屏只回答一个问题

### 2.1 当前问题

截图和现有页面存在：

- 同一页多个 eyebrow / 标题 / 副标题 / 状态条；
- “15 分钟 / 3–5 分钟 / 自动复盘”在 hero、卡片、底部、侧栏重复；
- `TODAY'S PRACTICE`、`ONE SESSION`、`RETELL`、`MIC`、`NOTES`、`PROMPTS` 等标签叠在一起；
- 录音页同时出现：设备、电平、峰值、已录、人声、跳过静音、录音卡、隐私说明、错误条、三个按钮、重复“重录”；
- 部分 V5/V6 改版残留（“规则选题”“演示模式”“本周 0/7”等）仍然出现；
- 手机端把桌面侧栏/说明全部堆到主内容后面。

### 2.2 简化原则

每页只保留：

1. **一个 H1**（页面任务）；
2. **一句副标题**（最多一行，手机两行）；
3. **一个主操作**；
4. **一个状态**（当前进度/错误，只出现一次）；
5. **一个主内容区**；
6. 其余解释收进 `details` / “怎么练”抽屉 / 帮助弹层。

### 2.3 今日页

保留：

- 问候 + 日期（一行）；
- 今日概念标题、一句定义、一个开始按钮；
- 右侧只保留“本周主题 / 连续 / 近 7 天”中的一个主卡片，其余折叠；
- `COACH'S NOTE` 只保留一句，完整三条放 `details`。

删除/合并：

- `MON · 12/07` 与“晚上好”重复 → 合并成一行；
- `规则选题` 与“今天没有待练概念”重复 → 只留一条；
- `TODAY'S PRACTICE` 与“今天这一次”重复 → 只留一个；
- `ONE SESSION / 15 分钟怎么用` 与 hero 的 15 分钟重复 → 合并成一行“15 分钟：精讲 → 复述 → 复盘”；
- `本周 0/7` 如果未开始，直接不显示；
- 侧栏“继续 0 天/本月 0/31”只保留一个连续卡。

### 2.4 训练/复述页

保留：

- 概念名 + `RETELL`；
- 一句“合上笔记，说给一个没听过的人”；
- 计时、电平、转写框；
- 一个主按钮（开始/停止/提交）；
- 一个次按钮（改用文字）；
- 一个“麦克风有问题？”折叠面板。

删除/合并：

- `MIC / 输入设备` 默认折叠；
- `已跳过静音 3 段` 只在调试模式显示，不进入主界面；
- 两个“重录”只保留一个；
- “提交后会给出四维评分…”只保留一行，放在按钮下；
- “录音与转写不会写入数据库”只保留一次；
- 错误条只保留一个 `StatusBanner`，不要同时有红色 badge、黄色提示、灰色 footer 三处说同一件事。

### 2.5 模拟/英语/知识库/排行/资料

- 模拟：首屏只保留标题、一句说明、第一张场景卡；右侧 “HOW IT WORKS / LAST / DEMO” 收进“怎么练”抽屉；手机端首卡 CTA 必须在 844px 内。
- 英语：只保留“词书 + 今日 20 词 + 开始测试”；右侧记忆保持/易错词/词形搭配收进 tab 或折叠；手机端先显示单词卡和三个按钮。
- 知识库：保留“360 概念 + 搜索 + 新建”；分类/图谱/待复习放侧栏或折叠；手机端先显示搜索和列表，图谱不占首屏。
- 排行：保留“我的排名 + 前三 + 我的行”；规则说明折叠；AI 观察只在有数据时显示。
- 资料：只保留“头像 + 昵称 + 保存”；徽章/设置收进 tab；不要在首屏堆统计。
- 手机端与桌面共用同一套内容，不用 `hidden lg:block` 藏关键操作。

### 2.6 必做审计

写 `docs/V10_UI_AUDIT.md`，表格：

| 页面 | 现有重复/冗余 | 删除/合并 | 保留的唯一主操作 | 手机首屏 |
|---|---|---|---|---|

并在改完后用 `grep` 检查残留：

```text
规则选题
演示模式
本周 0/7
已跳过静音
TODAY'S PRACTICE
ONE SESSION
提交后会给出四维
```

不是所有都要删；只删重复和误导性的。

---

## 3. Cloudflare 部署：不要照搬 Docker/VPS

### 3.1 目标站点事实

`https://heartlandzjh.pages.dev/` 的响应头：

```text
Server: cloudflare
x-opennext: 1
x-nextjs-cache: MISS
x-nextjs-prerender: 1
x-powered-by: Next.js
```

说明目标站是 **Next.js + OpenNext 部署在 Cloudflare**，不是普通静态 Pages。

### 3.2 当前项目的硬阻塞

当前应用不能直接 `wrangler deploy`：

- `prisma/schema.prisma` 使用 SQLite 文件 `data/app.db`；
- `lib/db.ts` / `prisma` 依赖本地文件系统；
- `Dockerfile`、`docker-entrypoint.sh`、`lunheng-asr` 是本地 Docker 方案；
- `app/api/asr` 调 `http://asr:8000/v1` / `localhost:8000`；
- 头像 base64 存 SQLite，Cloudflare 需要 R2；
- 可能还有 `fs`、`path`、`child_process`、`process.cwd()` 等 Node-only 调用。

**不能只加一个 `wrangler.jsonc` 就宣布部署成功。**

### 3.3 目标架构

优先按目标站的同一条路径：**Next.js 15 + OpenNext for Cloudflare**。

- 部署适配器：`@opennextjs/cloudflare`（不要用已弃用的 `@cloudflare/next-on-pages`）；
- 构建/部署：`opennextjs-cloudflare build` + `wrangler deploy`；
- 数据库：Cloudflare **D1**；
  - Prisma 6 使用 `@prisma/adapter-d1`（Preview）；
  - `driverAdapters` preview；
  - D1 不支持交互式事务，先审计现有 transaction；
  - 迁移用 `wrangler d1 migrations` 或 `wrangler d1 execute`；
- 文件：头像/上传改 **R2**；不要把大 base64 塞 D1；
- ASR：**Cloudflare Workers AI**；
  - 模型优先 `@cf/openai/whisper-large-v3-turbo`，备选 `@cf/openai/whisper`；
  - 通过 `env.AI.run(...)` 调用；
  - 保留客户端 VAD、chunk、guard；服务端只做转写；
  - 不再依赖本地 `lunheng-asr`；
- 密钥：`AUTH_SECRET`、`AI_API_KEY` 用 `wrangler secret put`；不要提交 `.env`；
- 定时/文件/Node API：逐项替换或删除。

### 3.4 部署前检查

```powershell
npx wrangler whoami
```

- 如果未登录：不要伪造 URL；完成代码/配置后写 `docs/CLOUDFLARE_DEPLOY.md`，把“需要用户完成的登录/授权”放在最上面，停止在部署前。
- 如果有 `CLOUDFLARE_API_TOKEN`：直接创建 D1/R2、应用迁移、播种、部署。
- 如果没有，但用户已在本机浏览器登录 Cloudflare：尝试 `npx wrangler login`，但不要卡住等待；超时就记录。

### 3.5 部署步骤（有权限时）

```powershell
# 1. 安装适配器
pnpm add -D @opennextjs/cloudflare wrangler
pnpm add @prisma/adapter-d1

# 2. 创建 D1 / R2
npx wrangler d1 create lunheng
npx wrangler r2 bucket create lunheng-uploads

# 3. 配置 wrangler.jsonc（D1/R2/AI 绑定）
# 4. 生成/应用 D1 schema
npx wrangler d1 migrations apply lunheng --remote

# 5. 播种 360 概念/120 词/演示账号
# 6. 构建 + 部署
npx opennextjs-cloudflare build
npx wrangler deploy
```

部署后必须验证：

```text
GET /                    200
GET /login               200
Demo 登录 → /practice    200
录音 → Workers AI 转写   有文字
/knowledge               200，360 概念
/leaderboard             200
手机 390 宽               无横向溢出
```

### 3.6 如果 OpenNext 当前只支持 Workers

- 不要退回已弃用的 `next-on-pages`；
- 用 Workers 部署，绑定自定义域名；
- 最终给用户一个可访问 HTTPS URL；
- 在 `docs/CLOUDFLARE_DEPLOY.md` 说明“目标站是 Pages/OpenNext，本项目用 Workers/OpenNext”，不要假装是 `pages.dev`。
- 如果用户坚持 `pages.dev`，先验证当前 OpenNext/Pages 支持矩阵；不支持就明确说，不要硬编。

### 3.7 部署失败的边界

允许失败，但不允许假成功：

- 记录真实命令、退出码、错误；
- 如果是账号/权限/额度问题，写清楚“需要用户做什么”；
- 本地 Docker 版本仍要能跑；
- 不能为了部署把核心功能删成静态壳，然后说“已部署”。

---

## 4. 测试与验收

### 4.1 麦克风

- 错误设备（静音/蓝牙输出）→ `device-silent`，文案是“当前麦克风没有输入信号”；
- 正确设备说话 → `peak > 0`、`人声 > 0`、转写正常；
- 录音回放能听到自己的声音；
- 切换设备后不需要刷新页面；
- 手机端录音卡片不溢出，主按钮首屏可见。

### 4.2 信息简化

- 每页只有一个 H1、一个主操作；
- 同一页不出现两处“15 分钟/3–5 分钟/自动复盘”；
- 不出现“规则选题/演示模式/本周 0/7”等残留；
- 手机 390/360/430 截图；主操作在 844px 内；
- 文字不重复、不互相矛盾。

### 4.3 Cloudflare

- 真实 URL；
- `curl -I` 200；
- 演示登录；
- 真实语音转写（Workers AI）；
- 手机端可打开；
- 控制台无 error；
- 如未部署，明确阻塞原因，不写“已完成”。

### 4.4 质量门

```powershell
node node_modules/typescript/bin/tsc --noEmit
node node_modules/vitest/vitest.mjs run
node node_modules/next/dist/bin/next build
```

Cloudflare 构建另跑：

```powershell
npx opennextjs-cloudflare build
```

---

## 5. 实施顺序（M0–M6）

### M0 审计（0.5 天）

- 复现麦克风 0 峰值；
- 记录设备 label、track settings、AudioContext state；
- 审计全站重复文案；
- 审计 Cloudflare 阻塞点（SQLite、fs、ASR、R2）；
- 写 `docs/V10_AUDIT.md`。

### M1 麦克风（0.5 天）

- 设备状态、`device-silent`、测试录音回放；
- 设备切换/默认回退；
- 文案区分；
- 单测/手动测试。

### M2 信息简化（1 天）

- 今日、训练/复述、模拟、英语、知识库、排行、资料；
- `docs/V10_UI_AUDIT.md`；
- 手机端同步；
- 截图。

### M3 Cloudflare 数据层（1 天）

- D1 schema/migrations；
- Prisma D1 adapter；
- 种子；
- R2 头像；
- 删除 `fs`/SQLite 文件依赖。

### M4 Cloudflare ASR（0.5 天）

- Workers AI Whisper；
- 替换 `/api/asr` provider；
- 保留 VAD/guard；
- 真实语音测试。

### M5 部署（0.5 天）

- OpenNext 构建；
- wrangler 部署；
- 真实 URL 验证；
- 失败则记录边界。

### M6 回归（0.5 天）

- 本地 Docker 全链路；
- Cloudflare 全链路；
- 手机端；
- 提交 Git + 文档。

---

## 6. 交付物

- `docs/V10_AUDIT.md`
- `docs/V10_UI_AUDIT.md`
- `docs/CLOUDFLARE_DEPLOY.md`
- `shots/v10/` 截图（麦克风错误/正确、简化前后、手机端、Cloudflare URL）
- 代码提交
- 如果部署成功：真实 URL + `curl -I` 输出
- 如果部署失败：失败命令、退出码、所需权限

---

## 7. 启动语（复制给执行会话）

```text
请完整读取 DeepSeek_Harness_V10_麦克风信息简化与Cloudflare部署_提示词.md，按 §0 开始执行。
不要先问我，不要重写项目。先复现“明明说话但 peak=0%”，修设备诊断和文案；
再做全站信息简化（手机端同步）；最后按 OpenNext + D1 + Workers AI 迁移到 Cloudflare。
部署必须有真实 URL；没有权限就如实记录，不要伪造成功。
```
