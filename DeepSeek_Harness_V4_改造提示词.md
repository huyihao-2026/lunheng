# 论衡 V4 改造提示词

> 给 DeepSeek Harness 的第四版执行提示词。  
> 目标不是“重做一版”，而是在 V3 代码上修复真实问题、补强演示体验。  
> 工作目录：`D:\传智杯国赛项目`。  
> 写于 2026-12-06，依据 V3 代码、V3 验收截图和本轮真实审计。

---

## 0. 执行契约（先读，不要跳过）

1. **不要先问用户。** 先读代码、先跑项目、先复现问题；能自己判断的不要停在提问。
2. **不要重写项目。** 保留 V3 的信息架构、七 Agent、mock-first、Docker、40+ 页面/组件；只做本提示词列出的改造。
3. **不要伪造任何结果。** 没有跑通的 Docker、没有通过的测试、没有截到的图，必须如实写“未完成/阻塞原因”，禁止写“已完成”。
4. **先写审计，再改代码。** 第一步创建 `docs/V4_AUDIT.md`，记录：
   - 当前 `git status`、`git log -5`；
   - 本地启动方式与实际端口；
   - 六类问题的复现步骤、根因、涉及文件:line；
   - 哪些是 V3 已有、哪些是本轮新增。
5. **每完成一个里程碑**：`pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build` 至少跑受影响的部分；提交 Git，commit message 用 `M0: ...` 到 `M6: ...`。
6. **视觉验收**：每页 1440×900 + 390×844 截图，存 `shots/v4-acceptance/`；同时记录 console error / pageerror / 404 请求为 0。
7. **当前环境**（不要假设）：
   - 站点当前生产模式跑在 `http://localhost:3000`。
   - Node 可执行文件：`C:\Users\hyh\.workbuddy\binaries\node\versions\22.23.4-6\node.exe`（旧 22.22.2 已被 WorkBuddy 更新删除，不要再写死旧路径）。
   - Docker Desktop 已安装，引擎 29.10.1；CLI 在 `C:\Program Files\Docker\Docker\resources\bin\docker.exe`；`docker` 不在当前 shell PATH。
   - `docker-compose.yml` 顶部已加 `name: lunheng`；Docker 已配置 registry mirror（`https://docker.m.daocloud.io`、`https://docker.1ms.run`）。
   - 本会话审批被禁用，**不要请求提权**；Docker 构建/运行用当前用户权限完成。
8. **已知已修的根会话改动**（先验证，不要重复改）：
   - `app/(app)/settings/page.tsx` 新增，`/settings` → `/profile#settings` 重定向；
   - `app/(app)/profile/page.tsx` 的 `/api/account/export` 由 `next/link` 改为原生 `<a>`，避免 RSC prefetch 挂起；
   - `app/(app)/training/[conceptId]/page.tsx` 面包屑“练习”改为“今日”；
   - `app/(app)/simulation/page.tsx` metadata 改为 `title: "模拟面试"`，避免“论衡 · 论衡”。
   如果这些改动不在工作树，按上面描述补回。

---

## 1. 本轮必须解决的六件事

| # | 用户原话 | 验收 |
|---|---|---|
| 1 | 安装 Docker 后“论衡”网页打不开了；帮弄 | 本地/Docker 都有可重复启动方式；Docker 实跑成功，或如实记录唯一阻塞 |
| 2 | 核心语音识别无法实时转写，甚至感觉没录到音 | 录音一定可见、可回放；实时转写有明确状态；失败自动文字输入；服务端 ASR 兜底 |
| 3 | 导航和说明文字还是偏小 | 全站最小字号规则；`text-[13px]` 461 处、`text-[14px]` 47 处清理；导航 16px+ |
| 4 | 主题多、滚轮切换不自然；主题面板要一屏全见；小页面只能靠侧边滑轨 | 桌面 10 主题一屏全见；无内部滚动条；滚轮切换有过渡、不闪、不抖；移动端不横向溢出 |
| 5 | 查隐藏 BUG（某个 tab 打不开） | 路由/标签矩阵全绿；console/pageerror/404 为 0；修复本轮发现项 |
| 6 | 128 个概念太少 | 官方概念库 ≥360；7 类；60 deep + 300 brief；所有页面数字动态读取 |

---

## 2. P0：语音录制与实时转写

### 2.1 现状与根因（先复现）

当前核心文件：

- `features/training/use-recorder.ts`
- `features/training/training-workspace.tsx`

现状：

- `start()` 会 `getUserMedia({ audio: true })` + `MediaRecorder`，录音本身大概率是成功的；
- 实时转写只依赖 `window.SpeechRecognition ?? window.webkitSpeechRecognition`（Web Speech API，Chrome 走 Google 服务，中国网络/Edge 策略下经常不可用）；
- `SR` 不存在时只 `setError(...)`，**没有真正 `setInputMode("text")`**；
- `rec.onerror` 只处理 `not-allowed` / `service-not-allowed`，没有处理 `network`、`no-speech`、`audio-capture`、`aborted`；
- `rec.start()` 抛错只显示错误，不切换；
- `stop()` 立即 `abort`，可能丢掉最后一段 final transcript；
- UI 只有“正在听你说…”，没有实时音量、没有计时波形、没有录音回放、没有“已捕获多少 KB”的证据，所以用户“感觉没录到音”；
- `.env` 有 `WHISPER_API_KEY` / `WHISPER_BASE_URL` / `ASR_PROVIDER="browser"`，但代码里没有 `/api/asr`，`ASR_PROVIDER` 完全没用上。

### 2.2 目标状态

把录音与转写拆成两个独立状态机，任何一步失败都不能让 UI 卡在“正在听你说”。

```ts
type RecorderState =
  | "idle"
  | "requesting"
  | "recording"
  | "stopping"
  | "recorded"
  | "error";

type TranscriptState =
  | "idle"
  | "connecting"
  | "listening"
  | "finalizing"
  | "done"
  | "unsupported"
  | "error";
```

### 2.3 录音（必须始终可用）

1. 用户点麦克风：
   - 先显示“正在请求麦克风…”，再 `getUserMedia`；
   - 失败按 `DOMException.name` 给出具体中文：
     - `NotAllowedError`：浏览器/系统拒绝了麦克风，请在地址栏权限里允许；
     - `NotFoundError`：没有检测到麦克风；
     - `NotReadableError`：麦克风被其他程序占用；
     - 其他：显示原始 name + 建议。
   - 失败时**自动切到文字输入**，并保留“重试麦克风”按钮。
2. 成功后：
   - `MediaRecorder` 开始，`start(1000)` 收集 chunk；
   - `AudioContext + AnalyserNode` 计算 RMS，驱动 12–16 根实时音量条；
   - 显示 `录音中 · 00:12`、`已捕获 48 KB`；
   - 计时上限 300 秒，最后 30 秒提示，自动停止。
3. 停止后：
   - 生成 `audioUrl`，显示原生 `<audio controls>`；
   - 显示“录音已捕获 · 12.4s · 96KB”，让用户能确认真的有声音；
   - 音频只存在内存，默认不落盘；提交后按现有策略处理。
4. 任何时刻“停止/重录”都不能丢 blob；`onstop` 后再清理 stream。

### 2.4 实时转写（三级降级）

按以下顺序，不允许静默失败：

**A. Web Speech 可用时**

- `continuous=true`、`interimResults=true`、`lang=zh-CN`；
- `onstart` → `TranscriptState="listening"`；
- `onresult`：final 追加到 `committedRef`，interim 只做灰色预览；
- `onerror`：
  - `not-allowed` / `service-not-allowed` → 停止识别，提示“浏览器实时转写被禁用；录音继续，停止后可服务端转写”，**不要停止录音**；
  - `network` → 提示“实时转写网络不可用；录音继续，停止后自动重试”；
  - `no-speech` → 提示“没有听到人声，请靠近麦克风再说一次”，继续录音；
  - `audio-capture` → 提示麦克风被占用；
  - 其他 → 记录 `error`，不阻塞录音。
- `onend`：只有用户还在录音且没有 fatal error 时才 restart；用户 stop 后不要 restart。

**B. Web Speech 不可用或失败时**

- 录音继续；
- 停止后自动调用服务端 ASR；
- 显示“正在转写这段录音…”，有明确 spinner 和超时；
- 成功则填入 transcript；失败则保留录音 + 自动切文字输入，并显示“转写失败，可重试/手动输入”。

**C. 服务端 ASR（新增）**

新增 `POST /api/asr`：

- `multipart/form-data`，字段 `audio`；支持 `audio/webm`、`audio/wav`、`audio/mpeg`；
- 鉴权：必须登录；限流：每用户 10 次/分钟；
- 大小 ≤25MB，时长 ≤300s；
- `ASR_PROVIDER`：
  - `browser`：默认；服务端接口返回 501 `ASR_NOT_CONFIGURED`，前端不调用；
  - `whisper`：调用 OpenAI-compatible `POST {WHISPER_BASE_URL}/audio/transcriptions`，`model=whisper-1`（可用 `WHISPER_MODEL` 覆盖），`language=zh`，`response_format=json`；超时 60s；
  - `mock`：只允许 `NODE_ENV!=="production"` 或 `DEMO_MODE=1`；返回明确 `provider:"mock"`，不得伪装真实转写。
- 返回：`{ text, provider, durationMs }`；
- 错误：`{ code: "ASR_NOT_CONFIGURED" | "ASR_TIMEOUT" | "ASR_FAILED" | "AUDIO_TOO_LARGE", message }`；
- 安全：音频不写磁盘、不进日志、不进数据库；只转发到配置的 ASR 服务；请求结束删除临时对象。

**准实时（如果 Whisper 可用）**

- 可选但推荐：用 `AudioContext` 采集 PCM，每 4 秒生成 16k mono WAV，带 0.5 秒重叠，POST `/api/asr`；前端按时间戳合并，去重后追加；
- 不要用 `MediaRecorder` 的任意中间 chunk 直接转写（WebM 头不完整会失败）；
- 服务端失败时保留已转写文本，继续录音，最后再整体重试一次；
- 延迟目标：3–6 秒内出现第一段文字。

### 2.5 UI 要求

- 麦克风/文字输入两个 tab 必须真正切换，不能只改错误文案；
- 录音状态：音量条 + 计时 + KB + 停止按钮；
- 转写状态：`连接中/正在听/正在整理/已完成/不可用`，不要只写“正在听你说…”；
- transcript 是 `textarea`，可编辑；字数、停顿次数实时更新；
- 错误提示 `role="alert"`，成功 `aria-live="polite"`；
- 提供“重录”“试听”“重试转写”“切文字输入”；
- 提交前校验：transcript ≥10 字；如果只有录音没有文字，引导“先转写或手动输入”，不要直接生成空洞报告。

### 2.6 测试

- 单测：状态机（权限拒绝、Web Speech 不存在、network、no-speech、stop 丢失 final、ASR 失败）；
- 组件测：麦克风按钮 → requesting → recording → recorded；textarea 可编辑；
- Playwright（fake mic）：
  - `--use-fake-ui-for-media-stream` + `--use-fake-device-for-media-stream`；
  - 断言 `录音中` 出现、计时增加、`audio` 元素出现、blob size >0；
  - 用 route mock `/api/asr` 返回固定文本，断言 transcript 填入；
- 不允许测试依赖真实 Google 语音服务。

### 2.7 验收

- Chrome/Edge 下点麦克风 2 秒内出现“录音中”和音量条；
- 停止后一定出现可播放 audio；
- Web Speech 失败时自动进入“服务端转写/文字输入”，不卡死；
- 无 Key 时明确提示“未配置转写服务”，不伪造文字；
- 录音回放、重录、文字修改均可用。

---

## 3. 全站字号：从“局部放大”改为“最小字号规则”

### 3.1 审计事实

当前仍有：

- `text-[13px]`：461 处（这是“还是偏小”的主因）；
- `text-[14px]`：47 处；
- `text-[12px]`：7 处；
- `text-[11px]`：1 处；
- 顶栏导航 `text-[15px]`，主题触发按钮 `text-[13px]`。

### 3.2 目标 token

在 `app/globals.css` 或 Tailwind theme 中定义并强制使用：

```css
--text-nav: 16px;       /* 顶栏/底栏导航 */
--text-body: 17px;      /* 正文 */
--text-body-sm: 16px;   /* 副标题、说明、卡片描述 */
--text-label: 12px;     /* 英文 eyebrow，仅大写短标签 */
--text-button: 16px;
--text-legal: 12px;     /* 仅页脚法律/版权 */
```

规则：

- 任何正文、说明、卡片描述、表单帮助文字 **≥16px**；
- 导航 **≥16px**，图标 17–18px；顶栏高度 76–80px；
- 按钮 **≥16px**；输入框 **≥16px**（移动端避免 iOS 自动缩放）；
- 只有 `label-caps` 英文小标签允许 12px；
- 不允许 9/10/10.5/11px；`text-[13px]` 和 `text-[14px]` 全量清理；
- 行高：正文 1.65，说明 1.6，标题 1.15；
- 字号放大后必须重新检查换行、卡片高度、按钮、表格、顶栏是否溢出；
- 不要用 `transform: scale()` 伪造放大。

### 3.3 执行方式

1. 先全局统计：`rg -n "text-\[(9|10|10\.5|11|12|13|14)px\]" app components features`；
2. 用 codemod/脚本批量替换：
   - `text-[13px]` → `text-[15px]` 或 `text-[16px]`（正文优先 16）；
   - `text-[14px]` → `text-[16px]`；
   - `text-[12px]` 只保留在 `label-caps`；
   - `text-[11px]` 删除或改 12；
3. 逐页人工检查：练习、训练、模拟、知识库、英语、排行、资料、登录、落地；
4. 重点检查：顶栏导航、侧栏说明、卡片副标题、按钮、表单 label、toast、空态；
5. 1440/390 截图对比，确保没有文字被截断/挤压。

### 3.4 验收

- 浏览器 computed style 抽查：导航 16px、正文 17px、说明 16px；
- 页面无横向滚动；
- 顶栏在 1280/1440 不换行、不遮挡；
- 390 宽下按钮文字不溢出；
- Lighthouse/axe 不因字号产生可读性问题。

---

## 4. 主题面板：一屏全见 + 自然切换

### 4.1 现状

- `components/theme/theme-switcher.tsx` 当前主题行约 61px，10 行 + 3 个分组标题 + 上传区 + footer，`scrollHeight≈926`，面板 `clientHeight≈530`，桌面首屏只能看到 7 个；
- 滚轮直接 `stepTheme`，每个主题的背景/颜色差异大，切换时闪、跳、布局抖动；
- 移动端依赖侧边滚动条，用户觉得“只能靠滑轨”。

### 4.2 目标

**桌面 1440×900：10 个主题全部在一屏内，无内部滚动条。**

推荐尺寸：

- 面板宽 460–480px；
- 面板最大高 680px；
- 每行 44px：缩略图 32×32、名称 15px、右侧选中态 16px；
- 分组标题 12px，上下 10px；
- 10 行 ×44 = 440；3 个分组标题 + 间距 ≈70；header 64；footer 64；总计 ≈638px，可放进 900 高；
- 描述最多一行 12px，或者去掉描述，hover/focus 时显示 tooltip；不要为了描述把行高撑到 60+。

结构：

```
HEADER 64
基础主题 3 × 44
底图 6 × 44
自定义 1 × 44 + 上传按钮 40
FOOTER 64
```

移动端：

- 底部 sheet，宽 100%，最大高 `92dvh`；
- 10 行同样 44px；header/footer sticky；
- 只有内容超过视口才允许内部纵向滚动；出现可见滚动条/渐隐提示；禁止横向滚动；
- 安全区 `padding-bottom: env(safe-area-inset-bottom)`。

### 4.3 自然切换

1. **主题只改 token，不改布局**：字体、间距、圆角、网格、组件结构在主题间保持一致；只变颜色、背景图、玻璃透明度。
2. **预加载**：打开面板前 `new Image()` 预加载 6 张底图；切换时不等图片。
3. **交叉淡入**：背景层用两层绝对定位，旧层 opacity 1→0，新层 0→1，220ms；颜色用 CSS transition；不要瞬间换 `background-image`。
4. **避免布局抖动**：不要在切换时重挂载页面；用 `startTransition` 或 CSS 变量；保留滚动位置。
5. **滚轮**：
   - 只在指针位于面板内时拦截；
   - 阈值 20px、debounce 260ms；
   - 一次滚动只切一个主题；
   - 切换时面板不滚动、不跳行；
   - 当前主题行保持可见但不要 `scrollIntoView` 造成跳动。
6. **过渡期间**：
   - 显示 `aria-live` “已切换到 竹影”；
   - 不关闭面板；
   - `prefers-reduced-motion` 时 0ms。
7. **键盘**：↑↓ 移动焦点，Enter/Space 选择，Esc 关闭并回到触发按钮。
8. **上传**：只接受 jpg/png/webp ≤8MB；IndexedDB 存；预览；清除需确认；不上传服务器。

### 4.4 验收

- 1440×900 打开面板：10 个主题全部可见，无内部滚动条；
- 390×844：无横向滚动；所有主题可达；不靠“侧边滑轨”；
- 滚轮切换 10 次：无白闪、无布局跳动、无页面滚动；
- 切换后刷新，主题保持；
- 深色主题文字对比度 ≥4.5:1，背景不抢内容；
- `prefers-reduced-motion` 下无动画。

---

## 5. 隐藏 BUG 审计与修复

### 5.1 已发现（先验证，再修）

1. **`/settings` 404**：V3 没有这个路由；应 307 → `/profile#settings`。根会话已加 `app/(app)/settings/page.tsx`。
2. **个人资料“导出学习记录”挂起**：`app/(app)/profile/page.tsx:277` 用 `next/link` 指向 `/api/account/export`，Next 会 RSC prefetch 一个 API 路由，导致请求永不结束、`networkidle` 超时。已改原生 `<a>`；确认下载响应头为 `Content-Disposition: attachment`。
3. **面包屑仍写“练习”**：`app/(app)/training/[conceptId]/page.tsx:77` 已改“今日”。
4. **模拟页标题重复**：`模拟面试 · 论衡 · 论衡`，metadata 已改。
5. **主题面板首屏 7/10**：见 §4。
6. **语音无兜底**：见 §2。

### 5.2 全路由矩阵

用 Playwright 登录 Demo 后逐页访问，记录 status、title、h1、console/pageerror、横向 overflow：

```
/
/login
/register
/onboarding
/practice
/training
/training/topic
/training/procedural-justice
/simulation
/simulation/[新建 session 后的 id]
/knowledge
/knowledge/procedural-justice
/knowledge/new
/english/vocabulary
/english/shadowing
/leaderboard
/profile
/settings          -> 307 /profile#settings
/sessions/[已有报告 id]
```

API：

```
/api/account/export  -> 200 attachment，不是 RSC
/api/asr             -> 401 未登录；登录后按 provider 返回
```

### 5.3 标签/交互矩阵

- 训练：概念训练 / 随机话题；
- 模拟：行为面 / 技术面 / 压力面 / 群面（P1 可 disabled 但要有说明）；开始一场 → 房间 → 结束 → 报告；
- 知识库：全部 / 最近复习 / 按掌握度；分类筛选；搜索；新建概念；
- 英语：词汇 / 跟读；四级/六级；上一组/下一组；换词书；
- 排行：全部用户 / 仅好友 / 同水平；
- 资料：基本信息 / 学习设置 / 头像上传 / 导出 / 退出；
- 所有 tab 均可键盘操作，刷新后不 404。

### 5.4 其他必须检查

- 顶栏通知红点是否永远亮；无通知时应消失；
- 新用户 0 数据页面是否显示 `—` 而不是假 8%；
- Demo 与新用户是否仍隔离（`isDemo`）；
- 刷新/后退/前进是否保持登录与主题；
- 移动端底部导航是否遮挡内容；
- 所有 `<Link>` 指向 API 的都要改 `<a>`；
- 所有动态数字（128、24、8、100、440）是否从 DB/常量读取，避免概念扩容后仍显示 128。

### 5.5 验收

- 路由矩阵全 200/预期 307；
- console error、pageerror、404 请求均为 0；
- 页面标题不重复品牌；
- 无横向滚动（390/768/1440）；
- 新增 Playwright smoke，纳入 `pnpm test:e2e`。

---

## 6. 概念库：128 → 360

### 6.1 目标

官方概念库从 128 扩到 **360**，保持质量，不堆占位：

| 分类 | 数量 |
|---|---:|
| 政治哲学 | 52 |
| 逻辑与论证 | 52 |
| 经济学 | 52 |
| 心理学 | 52 |
| 英语表达 | 52 |
| 语言学 | 50 |
| 社会学 | 50 |
| **合计** | **360** |

- `depth="deep"`：60 条（完整 13 字段精讲卡，15 分钟可读）；
- `depth="brief"`：300 条（1 句定义 + 例子 + 常见误解 + 1 个问题 + 来源）；
- 现有 128 条全部保留；新增 232 条；
- 不重复 title/slug；每条必须有来源，不能编造书名/作者。

### 6.2 数据与种子

- 保留 `Concept` 模型；`depth`、`oneLiner`、`contentJson`、`sourcesJson`、`tagsJson` 已够用；
- 把 `prisma/seed-data/concepts.ts` 拆成：
  - `concepts/politics.ts`
  - `concepts/logic.ts`
  - `concepts/economics.ts`
  - `concepts/psychology.ts`
  - `concepts/english.ts`
  - `concepts/linguistics.ts`
  - `concepts/sociology.ts`
  - `concepts/index.ts`
- 用 `upsert({ where: { slug } })` 保证幂等；已有 128 条不重建 id；
- 启动/seed 时校验：
  - 总数 ≥360；
  - 7 类计数符合；
  - deep ≥60；
  - slug/title 无重复；
  - 每条 `sourcesJson` 非空；
- 失败时 seed 直接报错，不要静默跳过。

### 6.3 内容标准

Brief 每条：

```json
{
  "definition": "80–140 字，准确、可复述，不用形容词堆砌",
  "example": "50–100 字，具体场景/人物/选择",
  "misconception": "40–80 字，指出一个常见误读",
  "question": "一个能用于 3 分钟复述的问题",
  "source": "作者《书名》/ 论文 / 可靠百科，年份"
}
```

Deep 每条沿用 V3 的 13 字段：定义、它解决什么问题、与相近概念的分野、引用、经典例证、一句话记住、例子、反例、常见误解、相关概念、3 个复述问题、表达骨架、来源。

禁止：

- “Lorem ipsum”、空字符串、TODO；
- 用 AI 生成后不校对的人名/书名/年份；
- 把同一概念换标题重复计数；
- 用 128 条旧数据充数。

### 6.4 UI 与查询

- 首页统计、知识库标题、训练页计数、登录页演示说明、README、docs 中所有“128”改为动态/360；
- 知识库列表分页/游标：首屏 60，加载更多；搜索走服务端；
- 图谱只渲染当前用户练过的前 40 个节点，空态正常；
- 每日推荐/复习从 360 中取，不写死前 128；
- Demo 用户保留 36 条进度即可，不要给 360 全进度。

### 6.5 验收

- DB `count=360`，7 类计数正确，deep=60；
- 知识库首屏显示“360 个概念”，分类计数正确；
- 搜索一个新增概念能打开详情；
- 随机抽 10 条 brief 检查来源/定义/例子；
- 构建时间、首屏时间不明显恶化；列表分页正常。

---

## 7. Docker 实跑（本次必须给出真实结果）

### 7.1 现状

- Docker Desktop 已安装，引擎运行；
- 已配置镜像加速；
- `docker-compose.yml` 已有 `name: lunheng`；
- 2026-12-06 根会话已完成一次真实 build/up：镜像 `lunheng:v3`，容器 `lunheng` healthy，`/login` 200，Demo 登录直达 `/practice`，`/settings`、`/training/topic`、`/english/shadowing`、`/simulation`、`/knowledge` 均 200；执行时仍要复跑确认，不要只引用这段。
- 之前失败点：项目名为空、registry 超时、credential helper PATH、builder 没有 pnpm、runner 无 pnpm、Prisma 缺 openssl、Prisma engine 平台不匹配；已分别修/配置：
  - `docker-compose.yml` 顶部 `name: lunheng`；
  - `Dockerfile` builder 阶段显式 `npm install -g pnpm@11.28.5` 并安装 `openssl ca-certificates`；
  - runner 阶段 `apt-get install -y --no-install-recommends openssl ca-certificates`；
  - `prisma/schema.prisma` 的 generator 加 `binaryTargets = ["native", "debian-openssl-3.0.x"]`，避免容器里报“Prisma Client could not locate the Query Engine for runtime debian-openssl-3.0.x”；
  - runner 入口不再依赖全局 pnpm，改用 `node node_modules/prisma/build/index.js` 与 `node node_modules/next/dist/bin/next`。
- **不要假设成功，必须重新 build + up + 验证。**

### 7.2 步骤

```powershell
$docker = 'C:\Program Files\Docker\Docker\resources\bin\docker.exe'
& $docker version
& $docker compose config
& $docker compose build
```

构建成功后：

1. 停掉宿主 `next start`（否则 3000 端口冲突）；
2. `& $docker compose up -d`；
3. `& $docker compose ps`；
4. `Invoke-WebRequest http://localhost:3000/login` 200；
5. 浏览器 Demo 登录 → `/practice` 200；
6. `& $docker compose logs --tail 100` 无 Prisma/启动错误；
7. `& $docker compose restart` 后数据仍在；
8. 截图 `shots/v4-acceptance/v4-docker-*.png`；
9. `docs/DOCKER.md` 写实际命令、镜像 ID、容器状态、耗时、日志、失败与修复。

如果失败：

- 记录完整错误、退出码、`docker version`、`docker compose config`；
- 不要写“已完成”；
- 给出用户可复现的一条命令；
- 不要请求提权。

### 7.3 本地启动脚本

新增 `scripts/start-local.ps1`：

- 不写死 Node 版本；
- 在 `C:\Users\hyh\.workbuddy\binaries\node\versions\*\node.exe` 中找最新可用版本；
- `node node_modules/next/dist/bin/next start -p 3000`；
- 若 3000 已占用，先提示并给出 `Get-NetTCPConnection` 命令，不盲目 kill；
- 输出实际 Node 路径和 PID。

这样 WorkBuddy 再更新 Node 也不会“网页打不开”。

---

## 8. 交互反馈（大厂感，但不过度）

- 所有异步按钮：pending 文案 + spinner + `aria-busy` + disabled，防重复提交；
- 保存/上传/删除/开始训练：成功 toast、失败 inline error；
- 页面切换：`loading.tsx` 骨架屏，不白屏；
- 卡片/行 hover：轻抬升或边框变化；press：1px 下沉；focus-visible：2px 可见环；
- 主题切换：见 §4；
- 录音：电平、计时、状态、回放；
- 空态：一句解释 + 一个行动按钮；
- 错误：`error.tsx` + 重试；
- `prefers-reduced-motion`：关闭位移/缩放，保留 opacity；
- 对比度：正文 ≥4.5:1，按钮 ≥4.5:1；
- 不要加入与产品无关的炫技动画。

---

## 9. 里程碑

- **M0 审计**：`docs/V4_AUDIT.md`；复现六类问题；记录基线；提交。
- **M1 语音**：状态机、录音证据、Web Speech 错误处理、`/api/asr`、文字降级；单测 + Playwright；提交。
- **M2 字号 + 主题**：461/47 处字号清理；10 主题一屏；滚轮过渡；移动端；截图；提交。
- **M3 隐藏 BUG**：路由/标签矩阵；修 `/settings`、export、面包屑、标题、通知红点等；smoke 测试；提交。
- **M4 概念库**：360 条；seed 拆分；动态计数；分页/搜索；校验脚本；提交。
- **M5 Docker**：真实 build/up/health/restart；本地 start 脚本；文档/截图；提交。
- **M6 QA + 交付**：全量测试、构建、截图、性能、可访问性、README/CHANGELOG；提交。

---

## 10. 验收命令

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

如果 `pnpm` 不在 PATH，用项目 Node 绝对路径调用 `node_modules/pnpm/bin/pnpm.cjs`，或使用 WorkBuddy 的 pnpm。

额外：

```powershell
# 路由 smoke
node shots/v4-smoke.cjs

# 概念统计
node scripts/check-concepts.mjs

# Docker
& 'C:\Program Files\Docker\Docker\resources\bin\docker.exe' compose ps
```

---

## 11. 交付物

- `docs/V4_AUDIT.md`：六类问题、根因、文件:line、复现；
- `docs/V4_CHANGELOG.md`：逐项完成/未完成/证据；
- `docs/VOICE.md`：录音/转写状态机、ASR provider、限制；
- `docs/THEME.md`：10 主题、token、切换过渡、移动端；
- `docs/CONCEPTS.md`：360 条结构、来源规则、统计；
- `docs/DOCKER.md`：真实结果；
- `README.md`：启动、Demo、Docker、测试；
- `shots/v4-acceptance/`：桌面/移动/语音/主题/Docker；
- Git 提交：M0–M6，工作树干净。

---

## 12. 给执行会话的启动语

```text
请完整读取 DeepSeek_Harness_V4_改造提示词.md，按 §0 开始执行。
不要先问我，不要重写项目；先读 V3 代码和 docs，跑现有项目，写 docs/V4_AUDIT.md，
然后按 M0–M6 修复语音、字号、主题面板、隐藏 BUG、概念库和 Docker，
每一步真实测试、截图、提交 Git。Docker 必须给出真实 build/up 结果，失败就写失败原因。
```

---

## 13. 最后提醒

- 用户是参赛团队，不是来听“建议”的；要可运行、可演示、可解释。
- 语音是核心卖点：宁可明确降级，也不能让评委看到“正在听你说”十分钟没有字。
- 主题是路演卖点：一屏全见、切换自然，比“主题多”更重要。
- 概念库是内容护城河：360 条必须真材实料，不能是 360 个标题。
- Docker 是交付可信度：跑通一次，比写十页文档有用。
