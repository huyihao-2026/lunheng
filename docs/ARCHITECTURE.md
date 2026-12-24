# 论衡 · 架构设计（当前版本 V13）

> 目标不是做一个「聊天框套壳」，而是一个可复现、可验收、无 Key 也能完整跑通的表达训练系统。
>
> 同步日期：2026-12-24。当前规模与测试数字以根目录 [README](../README.md) 和 [技术文档](submission/TECHNICAL_DOC.md) 为准；历史版本见 Git 提交记录。

## 1. 约束与取舍

| 约束 | 实现 |
|---|---|
| Next.js 15 App Router + React 19 + TS strict | 全仓 strict，禁用 `any`（ESLint error） |
| 零密钥可完整演示 | `AI_MOCK=auto` + 确定性评测 + 本地种子；不发任何外部请求 |
| 有 Key 走真实模型 | `lib/ai/provider.ts` OpenAI 兼容调用 + Zod 校验 + mock 回退 |
| 密钥只在服务端 | 仅 `process.env`，无 `NEXT_PUBLIC_` AI 变量；客户端只调自己的 API/Action |
| 录音不落盘 | MediaRecorder 只在内存生成 `audioUrl`，刷新即释放；服务端只收转写 |
| 中文优先 | 全部界面中文；英文只在英语模块与代码标识 |
| 不伪造数据 | 演示数据统一标注；AI 输出标注模型/规则；引用可回跳 |
| 可部署 | 普通 `next build` + `next start`，Docker 多阶段构建 |

## 2. 技术栈

- **框架**：Next.js 15.5（App Router、Server Actions、Route Handlers）
- **UI**：React 19、Tailwind CSS 3.4、Radix/shadcn 风格基元、lucide、framer-motion、sonner、recharts
- **状态/表单**：Zustand（局部）、React Hook Form + Zod
- **数据**：Prisma 6 + SQLite；`data/app.db`
- **认证**：jose HS256 JWT + HttpOnly Cookie + bcryptjs
- **AI**：openai SDK（服务端，可选）+ 确定性 mock
- **测试**：Vitest + Playwright（本机 Chrome）
- **字体**：自托管 Noto Serif SC / Noto Sans SC（`public/fonts`）

## 3. 路由地图

| 路由 | 类型 | 说明 |
|---|---|---|
| `/` | 公开 | 营销页，今日练习样张 |
| `/login` `/register` | 公开 | 登录 / 注册；Demo 一键登录 |
| `/onboarding` | 登录 | 三步：目标、时长/水平、提醒 |
| `/practice` | 登录 | 首页：今日概念、15 分钟说明、周/月/连续、表达指标 |
| `/training` | 登录 | 训练入口：360 概念（60 深读 + 300 速览）+ 随机话题 + 待复习 |
| `/training/[conceptId]` | 登录 | 精讲/复述/复盘三步（`conceptId` 为 slug） |
| `/training/topic` | 登录 | 随机话题 30 秒准备 + 3 分钟陈述 |
| `/simulation` | 登录 | 8 个面试场景选择 |
| `/simulation/[sessionId]` | 登录 | 三栏面试房间，SSE 追问 |
| `/english/vocabulary` | 登录 | 词汇三栏 + SM-2 + 小测 |
| `/english/shadowing` | 登录 | 跟读句、音素、修正、评分 |
| `/knowledge` | 登录 | 知识库三栏 + 图谱 + RAG 问答 |
| `/knowledge/[slug]` | 登录 | 概念详情 |
| `/knowledge/notes/[id]` | 登录 | 我的笔记 + 分块 |
| `/knowledge/import` | 登录 | 笔记导入、切块 |
| `/knowledge/new` | 登录 | 自建概念 |
| `/leaderboard` | 登录 | 排行 + 连续 + 周对比 |
| `/profile` | 登录 | 资料、学习设置、徽章、导出 |
| `/settings` | 登录 | 学习设置：目标级别、每日目标、提醒、词书组大小、主题 |
| `/sessions/[id]` | 登录 | 统一报告；按 mode 渲染概念/话题/面试 |
| `/api/knowledge/ask` | 登录 | RAG 问答 |
| `/api/simulation/sessions/[id]/turn` | 登录 | 面试 SSE 追问 |
| `/api/simulation/sessions/[id]/finish` | 登录 | 结束并生成报告 |
| `/api/sessions/[id]/export` | 登录 | 报告 Markdown 下载 |
| `/api/account/export` | 登录 | 学习记录 JSON 导出 |

## 4. 分层

```
app/            路由、页面装配、Route Handlers
features/       领域交互 + Server Actions（auth/practice/training/topic/
                simulation/english/knowledge/profile/onboarding/session）
lib/
  ai/           真实模型边界、7 Agent 提示、Judge 增强
  evaluation/   确定性指标、四维/六维评分、问题与改写
  rag/          chunk、mock embedding、混合检索、抽取式回答
  simulation/   面试官引擎、追问策略、报告生成
  queries/      server-only 读取（practice/session/knowledge/english/leaderboard）
  auth/jwt/session/srs/utils
components/     UI 基元与 Shell
prisma/         schema、seed、seed-data
tests/          unit + e2e
```

**依赖方向**：`app → features → lib`；`lib/queries` 只读，`features/*/actions` 只写。页面不直接写库（除只读查询），客户端不直接访问 Prisma。

## 5. 关键数据流

### 5.1 概念训练

```
/practice → startConceptSession → Session(in_progress)
→ /training/[slug]?session=…
→ 精讲（笔记 1.2s debounce 保存到 Note）
→ 复述（浏览器 STT 或文字）
→ submitTrainingSession
   → evaluateTranscript（本地确定性）
   → [有 Key] Judge 增强 summary/rewrite
   → $transaction: Session completed + Turn + ConceptProgress + Note
                   + DailyStat + User(streak/weeklyScore/xp) + Badge
→ redirect /sessions/[id]
```

### 5.2 模拟面试

```
/simulation → Scenario → Session + 开场 interviewer Turn
→ Room → POST /turn（保存 user Turn）
→ nextInterviewerReply（短答追问/压力数字/下一题）
→ SSE start → delta... → done(scores/hint/round)
→ 结束 → finishSimulationSession → finalizeSimulationSession
→ buildSimulationFeedback（雷达/逐轮/重来动作）→ 报告
```

### 5.3 RAG

```
导入笔记 → chunkText(300–500, overlap 70) → mockEmbedding(256)
提问 → vector(0.55) + keyword(0.45) 混合排序
→ 取 Top5（笔记分块 + 概念卡）
→ buildExtractiveAnswer：只重组原句，逐句 [n]
→ API 返回 answer + citations
```

## 6. 数据模型（SQLite）

`User`、`Session`、`Turn`、`Concept`、`ConceptProgress`、`Topic`、`Scenario`、`Note`、`NoteChunk`、`Review`、`Word`、`WordProgress`、`DailyStat`、`Badge`、`AiCallLog`、`Feedback`、`Friend`。

- SQLite 不支持 enum/数组：枚举用 String + Zod，结构用 JSON 字符串。
- 唯一约束：`ConceptProgress(userId, conceptId)`、`WordProgress(userId, wordId)`、`DailyStat(userId, date)`、`Badge(userId, type)`、`Friend(userId, friendId)`。
- 级联：Session 删除级联 Turn；Note 删除级联 NoteChunk；用户删除级联学习数据。

## 7. 认证与安全

- 注册：bcrypt(10) 存哈希；登录签发 30 天 JWT（`lh_session`，HttpOnly、SameSite=Lax、生产 Secure）。
- 中间件只做「有无有效 token」的粗粒度拦截；每个页面/Action 仍用 `requireUser()` 二次校验并校验资源归属。
- Server Action 全部 Zod 校验；文本长度、数组长度、枚举值都有上限。
- 所有查询带 `userId`（或先查 session.userId 比对），防 IDOR。
- 导出只导出当前用户；笔记详情非本人 404。
- 安全头：nosniff、Referrer-Policy、X-Frame-Options、Permissions-Policy `microphone=(self)`。
- 不在客户端存密钥；AI 调用只在 Node 运行时。

## 8. 可访问性与响应式

- 语义化 `main/nav/header/section`、`aria-label`、skip link、`aria-current`。
- 键盘可达：所有按钮/链接有 focus-visible；Dialog 用 Radix。
- 动效遵守 `prefers-reduced-motion`。
- 断点：`<1280` 使用底部 6 tab；`≥1280` 使用悬浮顶部导航；1440/1024/768/390 均截图验证。
- 颜色对比：正文 `#2B2723` on `#F2EBDD`；橙色只用于强调与 CTA。

## 9. 部署

```bash
pnpm build
pnpm start
```

Docker：`Dockerfile` 多阶段（deps → builder → runner），`docker compose up -d`，首次 `docker compose exec app pnpm db:seed`。数据库 volume `lunheng-data`。

不使用 `output: "standalone"`：Windows 构建机复制 trace symlink 会 `EPERM`；容器内用普通构建 + `next start` 更稳。

## 10. 已知边界

- 口语评分为「文本 + 时长 + 规则」，不是声学评测；报告已明示。
- RAG embedding 为 256 维确定性 hash，语义泛化弱于真实 embedding；有 Key 时可替换。
- SQLite 适合单机演示，不适合高并发多实例。
- 演示排行榜为合成数据；不作真实排名承诺。
