# 论衡 V6 修复提示词

> 给 DeepSeek Harness 的第六版执行提示词。  
> 工作目录：`D:\传智杯国赛项目`。  
> 目标：修复个人资料保存、学习设置保存白屏，并把手机端改成“标题不压人、关键操作首屏可达”的版本。  
> 不要重做项目；语音、Agent、RAG、概念库、主题系统都不在本次范围。

---

## 0. 执行契约

1. **先复现，再改代码。** 不要只看用户描述就猜。
2. **不要先问用户。** 直接审计、修复、测试、截图。
3. **不要重写项目。** 保留现有路由、组件、数据和 Docker。
4. **不要伪造通过。** 没跑通的测试、没截到的图、没复现的故障，必须写真实原因。
5. 先建 `docs/V6_AUDIT.md`，记录：
   - `git status`、`git log -5`；
   - 当前 Docker 容器/镜像（应为 `lunheng:v5`，`http://localhost:3000`）；
   - 三条故障的复现步骤、浏览器 console、服务端日志、涉及文件:line；
   - 390×844 下各页标题字号、主 CTA 的 `getBoundingClientRect()`。
6. 每个里程碑跑：
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm build
   ```
   当前 shell 可能没有 pnpm，可直接用：
   ```bash
   node node_modules/typescript/bin/tsc --noEmit
   node node_modules/vitest/vitest.mjs run
   ```
7. 视觉验收：1440×900 + 390×844 + 360×800 + 430×932；截图存 `shots/v6-acceptance/`。
8. 本次不修语音实时转写，不改 Agent/RAG，不扩概念库；只做下面三块。

---

## 1. 事故复现与根因

### 1.1 个人资料“保存修改”一直转

涉及文件：

- `app/(app)/profile/page.tsx:52-57`：顶部“取消 / 保存修改”在 `<form>` 外。
- `app/(app)/profile/page.tsx:142`：真正的 `<form id="profile-form">` 在右栏。
- `features/profile/save-button.tsx:18-26`：
  ```tsx
  const [pending, setPending] = React.useState(false);
  React.useEffect(() => {
    const form = document.getElementById(formId);
    const onSubmit = () => setPending(true);
    form.addEventListener("submit", onSubmit);
  }, [formId]);
  ```
- 问题：
  1. `setPending(true)` 之后**没有任何 `setPending(false)`**；
  2. 按钮不在 `<form>` 内，拿不到 `useFormStatus`，只能自己猜；
  3. 服务端 action 无论成功 `redirect("/profile?saved=profile")` 还是失败 `redirect("/profile?error=...")`，都是软导航；客户端组件状态可能被保留，于是按钮永久“保存中…”；
  4. 浏览器原生校验失败时可能只触发 `invalid`，不触发 `submit`，状态逻辑更不可靠；
  5. 按钮禁用后用户无法重试，只能刷新。
- 结论：**必须改成由表单真实 pending 状态驱动，不能用“提交时置 true”的手写状态。**

### 1.2 “资料已保存”不消失

- `app/(app)/profile/page.tsx:62-66` 还有一条服务端渲染的绿色提示条：
  ```tsx
  {sp.saved ? <div role="status">资料已保存。</div> : null}
  ```
- 同时 `features/profile/profile-toast.tsx:8-11` 又弹一次 `toast.success("资料已保存")`。
- `sp.saved` 来自 URL `?saved=profile`，只要 URL 不变，提示条就一直在；刷新也还在。
- 结论：**同一次保存出现了两个反馈，其中一个永久存在。** 保留一个自动消失的 toast，并清掉 query。

### 1.3 学习设置“保存设置”白屏

涉及文件：

- `app/(app)/settings/page.tsx:45`：`<form action={updateSettingsAction}>`。
- `app/(app)/settings/page.tsx:149/160`：两个普通 `<button type="submit">`，没有 pending/error 状态。
- `features/profile/actions.ts:74-102`：
  - `:80` `JSON.parse(user.settingsJson)` **没有 try/catch**；历史数据只要不是合法 JSON，就抛异常。
  - `:81-96` `prisma.user.update` **没有 try/catch**；任何 DB/字段错误都会变成 500。
  - `:97-101` `revalidatePath` + `redirect`；如果前面抛错，永远到不了 redirect。
- 目前没有 `app/(app)/settings/error.tsx`，服务端异常时没有友好兜底，用户看到白屏。
- 结论：**白屏不是“保存慢”，是服务端 action 抛了未捕获异常。** 必须同时做“防御式 action + 路由级 error boundary + 可重试 UI”，不能只加 spinner。

### 1.4 手机端现状

390×844 实测截图（`shots/v5-acceptance/final-*.png`）：

| 页面 | 当前问题 |
| --- | --- |
| `/practice` | 标题 30px；“什么是”34px + 概念 46px；主 CTA“开始这 15 分钟”在 844px 首屏之外，必须下滑 |
| `/profile` | 页头姓名 42px；保存按钮在顶部可见，但表单字段在首屏之外 |
| `/settings` | 标题 42px；保存条固定在底部，但压住“概念难度”内容；页面底部空间不足 |
| `/training` | 标题 34px，两行；“从今日练习开始”约在 700px，勉强可见 |
| `/simulation` | 标题 44px，两行；场景卡标题 24px；首张卡 CTA 可见，但页面很长 |
| `/training/topic` | 标题 34px；题目 42px；背景段落很长，“开始陈述”远在首屏之外 |
| `/english/vocabulary` | 标题 40px；单词卡从约 650px 开始，单词 58px；“不认识/模糊/认识”在更下面 |
| `/knowledge` | 标题 38–44px；“360 个概念”占很大一块，列表被推下去 |

共同问题：

- 手机端把桌面 display 字号直接搬过来，标题过大；
- 主操作放在内容末尾，违反“首屏可达”；
- 底部导航 `fixed inset-x-3 bottom-3`，没有 safe-area；
- `main` 只有 `pb-28`，没有为固定操作条预留空间；
- 设置页的 sticky 保存条和底部 tab 叠在一起。

---

## 2. 任务 A：个人资料保存

### A1. 把表单和按钮变成同一个提交上下文

推荐结构（二选一，优先 A）：

**A. 让 `<form>` 包住页头和内容**

- 把 `app/(app)/profile/page.tsx:142` 的 `<form id="profile-form" ...>` 上移到页头之前，包住：
  - 顶部“取消 / 保存修改”；
  - `ProfileToast`；
  - `AccountTabs`；
  - 左右两栏（头像/徽章 + 基本信息）。
- 把 `ProfileSaveButton` 改成 `<SubmitButton pendingText="保存中…">保存修改</SubmitButton>`，直接渲染在 `<form>` 内，用 `useFormStatus`。
- 取消按钮保留 `<Link href="/profile">`；它是链接，不参与提交。
- `AvatarUpload` 的隐藏字段仍用 `form="profile-form"` 关联，保持不变。

**B. 如果不想移动大块 JSX**

- 保留按钮在顶部，但改用 `useActionState(updateProfileAction, initialState)` + `useFormStatus` 的隐藏提交按钮；
- `updateProfileAction` 改成返回 `{ ok, error }` 而不是直接 redirect；客户端根据结果 toast + `router.replace("/profile")`；
- 不要让按钮自己监听 `submit`。

无论 A/B，都必须：

- pending 时 `disabled + aria-busy + spinner`；
- action 结束（成功、失败、校验失败）后 pending 必须复位；
- 失败时按钮可再次点击；
- 不要用 `setTimeout` 假装复位。

### A2. 去掉永久提示

- 删除 `app/(app)/profile/page.tsx:62-66` 的服务端绿色提示条。
- 删除 `app/(app)/profile/page.tsx:67-71` 的重复错误条，或改成只由客户端 toast 负责。
- `ProfileToast` 只保留一个作用：
  - 成功：`toast.success("资料已保存")`，默认 3 秒消失；
  - 失败：`toast.error(...)`，默认 5 秒消失；
  - 挂载后 `router.replace("/profile", { scroll: false })` 清掉 `?saved` / `?error`，延迟 2.5–3 秒，确保 toast 已出现。
- 刷新 `/profile` 时不能再出现“资料已保存”。
- 不要把 toast 放在底部导航后面；设置 `position="top-center"` 或 `bottom` 偏移 `calc(80px + safe-area)`。

### A3. 错误与边界

- `updateProfileAction` 的 `redirect` 保留，但校验失败要带明确 `?error=`；
- 新增 `app/(app)/profile/error.tsx`（client）：标题“资料没有保存成功”，说明“内容还在，可以重试”，按钮“重新加载 / 返回资料”；
- 头像超限、昵称空、简介超长分别有可读错误，不要统一成“有字段不符合要求”。

### A4. 验收

- 点击“保存修改”：
  - 按钮立即变“保存中…”并禁用；
  - 3 秒内恢复“保存修改”，或跳转后新页面按钮可用；
  - 不出现永久 spinner；
- 保存成功：
  - 只出现一次“资料已保存”；
  - 3–5 秒后消失；
  - URL 变为 `/profile`，刷新不再提示；
- 保存失败（昵称清空）：
  - 按钮恢复；
  - 出现明确错误；
  - 页面不白屏；
- 连续点两次不会重复提交。

---

## 3. 任务 B：学习设置保存白屏

### B1. 防御式 Server Action

`features/profile/actions.ts` 的 `updateSettingsAction` 改成：

```ts
const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
if (!parsed.success) redirect("/settings?error=validation");

const raw = safeParseJson<Record<string, unknown>>(user.settingsJson, {});

try {
  await prisma.user.update({ ... });
} catch (error) {
  console.error("[settings] update failed", error);
  redirect("/settings?error=save");
}

revalidatePath("/settings");
revalidatePath("/profile");
revalidatePath("/practice");
revalidatePath("/english/vocabulary");
redirect("/settings?saved=1");
```

要求：

- 不再直接 `JSON.parse`；用现有 `safeParseJson`。
- `try/catch` 只包 DB 写入，不要把 `redirect` 包进 catch；否则会吞掉 `NEXT_REDIRECT`。
- catch 里记录真实错误（不要只 `console.log("error")`）。
- 失败 redirect 用 `?error=save`，页面显示“设置没有保存成功，请重试”。
- 校验失败用 `?error=validation`，显示具体字段。
- 不要删除 `revalidatePath`。

### B2. 路由级 error boundary

新增：

- `app/(app)/settings/error.tsx`
- `app/(app)/profile/error.tsx`

要求：

- client component，接收 `error` 和 `reset`；
- 标题“这一页没有加载出来”；
- 说明“你的数据没有丢，可以重试”；
- 按钮“重试”调用 `reset()`，“返回今日”链接 `/practice`；
- 不要再出现纯白页面。

### B3. 可重试 UI

- 两个“保存设置”按钮都改成 `SubmitButton`（`components/ui/submit-button.tsx`），pendingText“保存中…”。
- pending 时禁用 + `aria-busy`；action 结束后复位。
- 保存成功：
  - URL `/settings?saved=1`；
  - 只出现一条“学习设置已保存”，3 秒后消失；
  - `router.replace("/settings")` 清 query；
- 保存失败：
  - URL `/settings?error=...`；
  - 页面顶部显示可读错误，不白屏；
  - 按钮恢复可点。
- 移动端保存条：
  - 固定在底部 tab 上方：`bottom: calc(64px + env(safe-area-inset-bottom))`；
  - 页面内容增加 `padding-bottom: calc(150px + env(safe-area-inset-bottom))`；
  - 不能压住“概念难度”的最后一个选项；
  - 桌面端保留右上/底部保存按钮，不要重复出现两个可见主按钮。

### B4. 复现测试

必须实际复现并记录：

1. 正常保存：改每日目标 18 分钟 → 保存 → 不白屏，URL 正确，DB 更新。
2. 非法输入：清空每日目标 → 保存 → 页面显示校验错误，不白屏。
3. 脏 `settingsJson`：把 demo 的 `settingsJson` 改成 `"{bad"` → 保存 → 页面显示“设置没有保存成功”，不白屏；测试后恢复。
4. 在 1440 和 390 各跑一次；记录 console/pageerror 为空。
5. 提交后按钮必须从“保存中…”恢复，不允许永久禁用。

---

## 4. 任务 C：手机端“标题不压人、操作首屏可达”

### C1. 手机字号表

只改手机断点（`< 768px`），桌面保持现有设计：

| 元素 | 手机目标 | 当前问题 |
| --- | ---: | --- |
| 页面 H1（今日/资料/设置/知识库/训练/模拟/排行） | **28px / 1.15** | 38–44px 太大 |
| 今日问候语 | **26px / 1.3** | 30px 可略降 |
| 概念大标题“什么是「X」” | **34px / 1.15**；“什么是”20px | 46px 压屏 |
| 随机话题题目 | **34px / 1.2** | 42px 太大 |
| 单词主词 | **44px / 1.05** | 58px 太大 |
| 区块 H2 | **20px / 1.3** | 保持 |
| 正文 | **16px / 1.75** | 不要小于 16 |
| 辅助说明 | **15px / 1.6** | 不要 13/14 |
| 按钮 | **16px** | 保持 |
| 底部 tab | **15px** | 当前 16 可略降 |

要求：

- 用 `text-[28px] md:text-[42px]` 这种“手机小、桌面大”的写法，不要全局缩字号。
- 标题最多 2 行；超过用 `line-clamp-2` 或缩短文案。
- 页面顶部 `pt-2`，标题与说明间距 8–12px，不要大留白。

### C2. 壳层与底部导航

- `components/shell/app-header.tsx:147-172` 的 `MobileTabBar`：
  - `bottom: 0`，`padding-bottom: env(safe-area-inset-bottom)`；
  - 高度 60px；图标 20px；文字 15px；
  - 6 个 tab 保持；360 下每个约 60px，必须不换行；
  - 当前项用 accent 图标 + 2px 顶部指示条；
  - 背景 `bg-card/95` + `backdrop-blur`，不要透明到看不清。
- `components/shell/app-chrome.tsx:20`：
  - 手机 `pb-[calc(92px+env(safe-area-inset-bottom))]`；
  - 有固定操作条的页面再加 `pb-[calc(160px+env(safe-area-inset-bottom))]`。
- 不要在手机端显示桌面侧栏/固定三栏；所有主内容单列。
- 手机端顶部 header 保持 52px，不再加高；标题区不要重复“ACCOUNT / 个人资料”两行。

### C3. 固定操作条（按需）

新增 `components/shell/mobile-action-bar.tsx`：

- 仅 `<lg` 显示；
- `fixed left-0 right-0 bottom-[calc(60px+env(safe-area-inset-bottom))]`；
- 背景 `bg-card/95` + 上边框 + 阴影；
- 内部一个主按钮（可带一个次按钮）；
- 页面内容底部留出 150px；
- 同一页面最多一个固定操作条，不要和底部 tab 重叠。

使用页面：

| 页面 | 固定操作 | 说明 |
| --- | --- | --- |
| `/practice` | “开始这 15 分钟” | 也可把 CTA 直接上移到“今天要回答”之前；二选一，不能两处都显示 |
| `/training/topic` | “开始陈述 / 提交回答” | 首屏必须能看到 |
| `/english/vocabulary` | “不认识 / 模糊 / 认识” | 三个按钮等分，高度 ≥48 |
| `/settings` | “保存设置” | 现有 sticky 条改造，不要压内容 |
| `/profile` | “保存修改” | 顶部已可见时可不用；若用，隐藏顶部按钮 |
| `/english/shadowing` | “开始录音 / 再读一次” | 首屏可见 |

模拟、训练列表、知识库、排行不需要全局固定条；它们的首个卡片操作必须在首屏可见。

### C4. 各页“首屏可达”要求

#### `/practice`

- 手机端顺序：页头 → 概念卡标题/定义 → **主 CTA** → 今天要回答 → 教练提示 → 底部结构。
- 主 CTA 的 `getBoundingClientRect().bottom <= 780`（390×844，减底部 tab 60 + 余量）。
- 如果保留 CTA 原位置，必须加固定操作条；两者只能出现一个。
- `TODAY'S PRACTICE` 标签可保留，但不要占两行。

#### `/training/topic`

- 顺序：页头 → 题目 → 规则（30 秒准备/3 分钟陈述）→ **开始陈述** → 背景/脚手架。
- “开始陈述”首屏可见；不要放在长背景之后。
- 题目字号 34px，背景 16px；长背景可折叠“查看背景”。

#### `/english/vocabulary`

- 单词卡上移；顶部词书/级别压缩成一行。
- “不认识/模糊/认识”固定在底部操作条；单词卡底部留出空间。
- 单词 44px；释义 20px；例句 16px。
- 词表改为“本组词表”抽屉，不要占首屏。

#### `/profile` 与 `/settings`

- 页头 H1 28px；头像/统计区压缩，表单上移。
- 保存操作首屏可见：profile 顶部按钮或底部固定条；settings 底部固定条。
- 资料页“公开信息会出现…”说明缩成一行，避免占三行。
- `AccountTabs` 保持全宽，但高度 40px，不要太大。

#### `/simulation`、`/training`、`/knowledge`、`/leaderboard`

- 页头 H1 28–32px；说明 16px；不要 44/52px。
- 首张卡片/首个 CTA 在首屏内；卡片内边距 16px。
- 知识库列表首条必须在 844 内出现；搜索/新建不要占三行。

### C5. 安全区与键盘

- 所有固定底部元素加 `env(safe-area-inset-bottom)`。
- 输入框 `font-size: 16px`，避免 iOS 自动放大。
- 表单页在键盘弹起时，保存按钮不能被键盘完全遮住；至少 390×844 下可见。
- 不允许用 `100vh`；用 `100dvh`。
- 禁止横向滚动；`scrollWidth === clientWidth`。

### C6. 手机验收

- 390×844、360×800、430×932 三档。
- 每页记录：
  - H1 实际字号/行数；
  - 主 CTA `top/bottom`；
  - `document.documentElement.scrollWidth/clientWidth`；
  - 底部 tab 是否遮挡最后一个可点元素。
- 截图存 `shots/v6-acceptance/mobile-*.png`。
- 关键页首屏截图必须能直接看到主操作；不能只截全页。

---

## 5. 回归与测试

必须新增/更新 Playwright：

1. **Profile pending**
   - 点击保存 → 按钮出现“保存中…”→ 5 秒内恢复；
   - `?saved=profile` 在 4 秒内被清掉；
   - 刷新不再出现“资料已保存”；
   - 连续点击不会双提交。
2. **Profile error**
   - 清空昵称 → 保存 → 按钮恢复、错误可见、不白屏。
3. **Settings 正常**
   - 改 18 分钟 → 保存 → URL `/settings?saved=1`、无 pageerror、按钮恢复。
4. **Settings 异常**
   - 脏 `settingsJson` 或模拟 DB 错误 → 显示错误页/错误条，不白屏。
5. **Mobile CTA**
   - 390×844：practice/topic/vocabulary/settings 的主 CTA 在首屏；
   - 360/390/430 无横向溢出；
   - 底部 tab 不遮挡主 CTA。
6. **视觉**
   - 手机 H1 ≤ 32px（概念页 ≤ 36px）；
   - 页面标题最多 2 行。

回归：

- `/practice /training /simulation /knowledge /english/vocabulary /english/shadowing /leaderboard /profile /settings` 全 200；
- `pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build` 通过；
- Docker 重新 build/up 后 `/settings` 仍可保存。

---

## 6. 里程碑

- **M0 复现**：`docs/V6_AUDIT.md` + 三条故障的 console/服务端日志 + 390 截图 before。
- **M1 资料保存**：表单上下文、pending、toast/清 query、error.tsx。
- **M2 设置保存**：防御式 action、error.tsx、SubmitButton、移动保存条。
- **M3 手机字号/壳层**：H1 28、底部 tab safe-area、内容 padding。
- **M4 手机操作首屏**：practice/topic/vocabulary/settings 的 CTA 上移或固定条。
- **M5 回归**：全量测试 + Docker build + 三档截图。
- **M6 交付**：文档、截图、Git 提交。

每个里程碑真实测试后再提交；不要最后一次性提交。

---

## 7. 交付物

- `docs/V6_AUDIT.md`：复现、根因、日志、截图 before；
- `docs/V6_CHANGELOG.md`：改动、文件、测试、剩余风险；
- `shots/v6-acceptance/`：1440 + 390 + 360 + 430；
- 更新 `docs/UI_V5.md`（或新建 `docs/UI_V6.md`）中的手机字号/操作条说明；
- 不删除 V5 文件，不修改语音/Agent/RAG。

---

## 8. 启动语

```text
请完整读取 DeepSeek_Harness_V6_修复提示词.md，按 §0 开始执行。
不要先问我，不要重写项目；先复现资料保存转圈、资料提示不消失、设置保存白屏，
写 docs/V6_AUDIT.md，再按 M0–M6 修复，并把手机端标题和首屏操作按 §4 重排。
每一步真实测试、截图、提交 Git。不要动语音/Agent/RAG 的既有逻辑。
```
