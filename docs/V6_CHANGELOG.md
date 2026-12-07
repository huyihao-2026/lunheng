# V6 变更记录

> 基线：V5 `7886a73`  
> 目标：修复个人资料保存转圈/提示不消失、学习设置白屏，按手机字号与首屏操作重排；不动语音、Agent、RAG。

## M0 复现与审计

- 新增 `docs/V6_AUDIT.md`，记录三个问题的复现、根因（文件与行号）、手机基线。
- 新增 `scripts/v6-repro.mjs`、`scripts/v6-repro-settings.mjs`，可重复检查资料提示与设置脏 JSON。
- 无生产代码改动。

## M1 个人资料保存

- `app/(app)/profile/page.tsx`：`profile-form` 上移包住页头、保存按钮、资料、徽章与字段。
- `features/profile/save-button.tsx`：改用 `useFormStatus` 的 `SubmitButton`，以表单 pending 为准。
- `features/profile/profile-toast.tsx`：2.4s 后 `router.replace("/profile")`，提示与 query 一起消失。
- `features/profile/actions.ts`：失败 redirect `?error=save`；settings 加入 `safeParseJson` 与数据库异常兜底。
- 新增 `app/(app)/profile/error.tsx`。

## M2 学习设置

- `app/(app)/settings/page.tsx`：两个保存按钮改 `SubmitButton`；固定手机保存条；错误文案区分 validation/save。
- 新增 `app/(app)/settings/error.tsx`、`features/profile/settings-notice.tsx`。
- 生产环境同路径重定向使用 `RedirectType.replace`，修复 `?error=validation` 白屏。

## M3 手机壳层

- `components/shell/app-header.tsx`：手机 52px 内层、Logo 图标化、6 tab 不换行。
- `app-chrome.tsx`：手机底部留出 tabbar + safe-area。
- `app/globals.css`：全宽 60px tabbar、`page-enter` 改 `backwards`、`.card` backdrop-filter 对 fixed 影响修正。

## M4 手机首屏

- 今日：H1 26、CTA 580–628、CoachNote 三态；删除重复周进度与右侧 NOTE。
- 知识库：首屏 12 条 + 加载更多；手机单列。
- 模拟：紧凑 8 场列表；训练：首屏 4 张深读；词汇：词表抽屉 + 固定三按钮。
- 话题/跟读/设置：固定操作条位于 tabbar 上方。
- 全站手机 H1 28（知识库 30、模拟/排行 32），正文 16。

## M5 测试与 Docker

- `tests/e2e/v6.spec.ts` 新增 4 条；smoke/v5 适配 Docker 单 Demo。
- `scripts/v6-audit.mjs`：10 页 ×390/360/430，输出 `audit-v6.json`。
- `scripts/v6-desktop.mjs`：11 页 1440 截图。
- `docker-compose.yml` 镜像改 `lunheng:v6`。
- `docs/DOCKER.md` 更新 V6 真实构建与健康记录。

## M6 文档

- `docs/V6_AUDIT.md`、`docs/UI_V6.md`、本文件。
- README 增加 V6 段与文档索引；`docs/PROGRESS.md` 重写为可读中文并加 V6；`docs/TEST_PLAN.md` 更新为 28 单测 / 12 E2E。

## 验证

```text
typecheck   ✔
lint        ✔
vitest      28 passed
playwright  12 passed (34.0s, Docker 3000)
build       19/19, BUILD_ID 6rFFfOwLIRKG7PPIKqwC4
docker      lunheng:v6 healthy, login 200
mobile      30/30 no horizontal overflow, console 0
```

## 提交

```text
4db81ca M0: reproduce V6 save, settings, and mobile failures
13e2d42 M1: make profile save state observable and temporary
3b344fc M2: make settings save failures recoverable
37a6616 M3: align the mobile shell and fixed action bars
b3410b3 M4: fit each mobile screen around its first action
21f043d M5: verify V6 with Docker, E2E, and 30 mobile audits
```

M6 文档提交见 `git log` 最新一条。
