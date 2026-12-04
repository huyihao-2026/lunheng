# 论衡 · API 与 Server Actions

> 约定：页面读取走 `lib/queries/*`（server-only）；写入优先用 Server Actions；需要流式/文件下载的用 Route Handlers。

## 1. 通用约定

- 认证：`lh_session` HttpOnly Cookie（JWT，30 天）。所有受保护接口先 `requireUser()`。
- 归属：资源查询必须带当前 `userId`，或先读 `session.userId` 比对。
- 校验：所有写入用 Zod；文本/数组都有长度上限。
- 错误：API 返回 `{ "error": "中文可读信息" }` + 4xx/5xx；Action 返回 `{ ok:false, error }` 或 `redirect()`。
- 幂等：重复开始会复用 2 小时内同主题 `in_progress`；重复存入知识库返回 `already`。
- 不在响应中返回密码哈希、密钥、其他用户隐私。

## 2. Route Handlers

### `POST /api/knowledge/ask`

请求：

```json
{ "question": "程序正义和结果公平有什么区别？" }
```

约束：3–300 字，登录用户。

响应：

```json
{
  "answer": "先给一个直接回答：…… [1]\n再补一句边界：…… [2]",
  "citations": [
    {
      "id": "chunk_x",
      "kind": "note",
      "title": "程序正义：不是结果，是过程",
      "heading": "程序正义：不是结果，是过程",
      "content": "……",
      "href": "/knowledge/notes/note_x",
      "score": 0.82,
      "vectorScore": 0.79,
      "keywordScore": 0.86
    }
  ],
  "retrieval": { "vectorWeight": 0.55, "keywordWeight": 0.45, "count": 3 }
}
```

空库：`answer` 为引导语，`citations: []`。

### `POST /api/simulation/sessions/[id]/turn`

请求：

```json
{
  "answer": "我在上一家公司负责一个留存项目……",
  "durationSec": 48,
  "pauses": [{ "start": 12.2, "end": 13.8, "duration": 1.6 }]
}
```

约束：answer 1–4000 字；pauses ≤200；session 必须属于当前用户且 `in_progress`。

响应：`text/event-stream`

```text
event: start
data: {"round":1}

event: delta
data: {"text":"这个提升里，有多少是"}

event: done
data: {
  "text":"这个提升里，有多少是你说的这个改动带来的？你怎么排除同期活动的影响？",
  "scores":{"logic":72,"stability":80,"clarity":74,"risk":"..."},
  "hint":"先给判断，再给一个对照。",
  "round":1,
  "isFollowUp":true
}
```

副作用：保存 user Turn 与 interviewer Turn；失败时客户端回滚输入。

### `POST /api/simulation/sessions/[id]/finish`

把 session 标记完成，汇总全部 user turns 重新评测，生成 `feedback.simulation`，更新 DailyStat/XP。响应：

```json
{ "id": "session_x", "already": false, "overall": 71, "reportUrl": "/sessions/session_x" }
```

### `GET /api/sessions/[id]/export`

返回 `text/markdown; charset=utf-8`，`Content-Disposition: attachment; filename="lunheng-<id>.md"`。内容：标题、日期、总分/等级、四维、指标、问题、NEXT、逐句改写、完整转写。非本人 404。

### `GET /api/account/export`

返回 `application/json`，`lunheng-learning-records.json`。含 user、sessions、notes、conceptProgress、dailyStats、badges；**不含录音**。

## 3. Server Actions

### 认证

| Action | 入参 | 行为 |
|---|---|---|
| `loginAction(prev, formData)` | email/password | bcrypt 校验，签 Cookie，重定向 `/practice` |
| `registerAction(prev, formData)` | name/email/password/confirm | 建用户，签 Cookie，重定向 `/onboarding` |
| `demoLoginAction()` | — | 确保 demo 用户存在，直接登录 |
| `logoutAction()` | — | 清 Cookie，重定向 `/login` |
| `completeOnboardingAction(prev, formData)` | goals[]/dailyMinutes/level/difficulty/reminder | 更新 User，重定向 `/practice?welcome=1` |

### 练习 / 训练

| Action | 入参 | 行为 |
|---|---|---|
| `startConceptSession(conceptId)` | slug | 复用或创建 training Session，跳转 `/training/[slug]?session=` |
| `startConceptSessionForm(formData)` | conceptId | 表单包装 |
| `saveTrainingNote({sessionId,note,studySec})` | note≤8000、studySec≤7200 | upsert Note；session.studySec 取最大值 |
| `submitTrainingSession({sessionId,transcript,durationSec,pauses,studySec,inputMode})` | transcript 10–8000 | 评测 + 事务落库 + redirect 报告 |

### 随机话题

| Action | 入参 | 行为 |
|---|---|---|
| `startTopicSession(topicId)` | topicId | 复用/创建 training Session（topicId），跳 `/training/topic?session=` |
| `startTopicSessionForm(formData)` | topicId | 表单包装 |
| `submitTopicSession({sessionId,transcript,durationSec,pauses,inputMode})` | transcript 10–8000、duration≤900 | 评测 + 事务；**不更新 streak/weeklyScore**，只记 minutes/xp |

### 模拟面试

| Action | 入参 | 行为 |
|---|---|---|
| `startSimulationSession(formData)` | scenarioId、plannedMinutes? | 创建 simulation Session + 开场 Turn，跳 `/simulation/[id]` |
| `finishSimulationSession(sessionId)` | id | 调 `finalizeSimulationSession`，redirect 报告 |

### 英语

| Action | 入参 | 行为 |
|---|---|---|
| `reviewWord({wordId,quality})` | quality 0/3/5 | SM-2：更新 WordProgress、写 Review、revalidate；返回 status/dueAt/interval |

### 知识库

| Action | 入参 | 行为 |
|---|---|---|
| `importNoteAction(prev, formData)` | title 2–80、body 50–40000、conceptId? | chunkText + mockEmbedding，建 Note/NoteChunk，跳笔记页 |
| `createConceptAction(prev, formData)` | title/titleEn/domain/oneLiner/definition/why | 建 reviewed:false 概念，跳详情 |

### 资料 / 报告

| Action | 入参 | 行为 |
|---|---|---|
| `updateProfileAction(formData)` | name/gender/grade/city/school/major/bio | 更新 User，跳 `/profile?saved=profile` |
| `updateSettingsAction(formData)` | dailyMinutes/englishLevel/conceptDifficulty/reminder/autoReview/publicLeaderboard | 更新 settingsJson + publicLeaderboard |
| `saveSessionToLibrary(sessionId)` | id | 从报告生成 Note；重复返回 `already` |
| `getReportExport(sessionId)` | id | 生成 Markdown 字符串（API 也复用） |

## 4. 主要查询

`lib/queries/`：

- `practice.ts`：今日概念（优先今日已完成概念）、周 7 天、月完成、连续、近 7 天结构/停顿/口头禅。
- `session.ts`：报告数据、同概念/话题/场景上一场、今日场次、turns。
- `knowledge.ts`：概念列表/分类计数/排序、笔记、待复习、最近学习、图谱关联。
- `english.ts`：当前组 20 词、级别 counts、retention、weak。
- `leaderboard.ts`：全量/好友/同水平排名、TOP8、附近、21 天格子、周对比、AI 观察。

## 5. 状态码

| 场景 | 状态 |
|---|---|
| 未登录 API | 401 |
| 参数不合法 | 400 |
| 资源不存在/非本人 | 404 |
| 重复操作（可复用） | 200 + `already/reused` |
| 模型失败 | 200 + mock 回退（页面无感） |
| 服务器异常 | 500 + 中文 `error` |
