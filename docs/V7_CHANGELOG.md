# V7 变更记录

> 日期：2026-12-08  
> 基线：V6 `d1aaac0`  
> 范围：真实 7 Agent、失败回退、UI 标识、本地 Docker v7。外部 GitHub/Coolify 因缺少凭据与服务器未执行。

## M0 审计

- 新增 `docs/V7_AUDIT.md`：代码、Agent、密钥、Docker、部署现状。
- 确认 Key 为空、无 GitHub remote、无 VPS/域名。

## M1 Agent 基础设施

- `lib/ai/agent-config.ts`：7 Agent 的模型、温度、maxTokens、超时、版本。
- `lib/ai/schemas.ts`：7 个输出 Zod。
- `lib/ai/provider.ts`：OpenAI 兼容、JSON、超时、Zod、mock-fallback；自动 unwrap `content`。
- `lib/ai/run-agent.ts`：缓存、Guardian、provider 标记、无 Key mock、日志脱敏。
- `lib/ai/judge.ts`：Judge 只写 summary/nextAction/rewrite，不改确定性分数。

## M2 内容 Agent

- `lib/ai/curator.ts`、`coach.ts`、`interviewer.ts`、`tutor.ts`、`librarian.ts`。
- 接入 `/practice`、训练页、模拟 SSE、跟读 API、知识库问答 API。
- 全部失败回退规则结果。

## M3 UI 可观测

- Curator/Coach/Interviewer/Judge/Tutor/Librarian 的 AI / 规则回退 / 规则 badge。
- Settings 增加 AI 连接状态；Report 增加 “AI 复盘 / 规则回退 / 确定性评测”。
- 真实截图见 `shots/v7-acceptance/`。

## M4 测试

- `tests/unit/agents.test.ts` 10 项：配置、schema、mock、Guardian 批准/拒绝。
- 全量 Vitest 38/38；Playwright 12/12。
- 真实 DeepSeek smoke 5/5。

## M5 部署

- 本机 Docker v7 build/up 成功：镜像 `sha256:45ccc89560aa3fc1a0b72b21c2bd502521b37b543e3d14213762f40d9454fdf4`。
- 容器 healthy，登录 200，容器内 AI 真实（practice AI 选题、settings DeepSeek 已连接）。
- 外部 GitHub/VPS/Coolify 未执行：无 gh、remote、IP、域名。

## M6 文档

- `docs/AI_DESIGN.md`、`docs/DEPLOYMENT.md`、`docs/V7_SECURITY.md`、本文件。
- `docker-compose.yml` v7、env_file optional、NEXT_PUBLIC_APP_URL 变量。
- 安全扫描：无 Key 进入 Git/客户端/镜像。
