export type AiAgentName =
  | "curator"
  | "coach"
  | "interviewer"
  | "judge"
  | "tutor"
  | "librarian"
  | "guardian";

export type AgentConfig = {
  model: "fast" | "deep";
  temperature: number;
  maxTokens: number;
  timeoutMs: number;
  version: string;
};

/**
 * 每个 Agent 的调用参数。模型名由 AI_MODEL_FAST / AI_MODEL_DEEP 决定，
 * 不在代码里写死密钥或供应商账号。
 */
export const AGENT_CONFIG: Record<AiAgentName, AgentConfig> = {
  curator: { model: "fast", temperature: 0.3, maxTokens: 500, timeoutMs: 20_000, version: "v7.1" },
  coach: { model: "fast", temperature: 0.4, maxTokens: 700, timeoutMs: 20_000, version: "v7.1" },
  interviewer: { model: "deep", temperature: 0.5, maxTokens: 500, timeoutMs: 20_000, version: "v7.1" },
  judge: { model: "deep", temperature: 0.35, maxTokens: 1000, timeoutMs: 20_000, version: "v7.1" },
  tutor: { model: "fast", temperature: 0.3, maxTokens: 600, timeoutMs: 20_000, version: "v7.1" },
  librarian: { model: "deep", temperature: 0.3, maxTokens: 900, timeoutMs: 20_000, version: "v7.1" },
  guardian: { model: "fast", temperature: 0.1, maxTokens: 300, timeoutMs: 12_000, version: "v7.1" },
};

export function modelFor(agent: AiAgentName) {
  const cfg = AGENT_CONFIG[agent];
  if (cfg.model === "deep") {
    return process.env.AI_MODEL_DEEP || process.env.AI_MODEL_FAST || "deepseek-chat";
  }
  return process.env.AI_MODEL_FAST || "deepseek-chat";
}
