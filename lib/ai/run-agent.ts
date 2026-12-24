import type { ZodType } from "zod";
import { AGENTS } from "./agents";
import { AGENT_CONFIG, type AiAgentName, modelFor } from "./agent-config";
import { generateJson, type AiProvider } from "./provider";
import { guardianDecisionSchema } from "./schemas";

export type RunAgentResult<T> = {
  data: T;
  provider: AiProvider;
  model: string;
  latencyMs: number;
  error?: string;
};

type CacheEntry = { at: number; result: RunAgentResult<unknown> };
const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX = 120;
const cache = new Map<string, CacheEntry>();
const refreshing = new Set<string>();

function hashInput(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function cacheKey(agent: AiAgentName, userKey: string, user: string) {
  return `${agent}:${userKey}:${hashInput(user)}`;
}

function readCache<T>(key: string) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return hit.result as RunAgentResult<T>;
}

function writeCache(key: string, result: RunAgentResult<unknown>) {
  if (cache.size >= CACHE_MAX) {
    const oldest = [...cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (oldest) cache.delete(oldest[0]);
  }
  cache.set(key, { at: Date.now(), result });
}

function logCall(agent: AiAgentName, result: RunAgentResult<unknown>) {
  // 只记录可审计元数据，不记录 Prompt、转写、Key。
  console.info(
    JSON.stringify({
      scope: "ai",
      agent,
      provider: result.provider,
      model: result.model,
      latencyMs: result.latencyMs,
      version: AGENT_CONFIG[agent].version,
      error: result.error ? result.error.slice(0, 80) : undefined,
    }),
  );
}

/**
 * 统一 Agent 入口：
 * 1) 无 Key 直接使用 mock；
 * 2) 有 Key 调模型 + Zod；
 * 3) 非 Guardian Agent 再经 Guardian；
 * 4) 任一环节失败 → mock-fallback，页面永远拿到可用结构。
 */
export async function runAgent<T>(options: {
  agent: AiAgentName;
  system: string;
  user: string;
  schema: ZodType<T>;
  mock: () => T;
  userKey?: string;
  guard?: boolean;
  schemaHint?: string;
  fetchImpl?: typeof fetch;
  /** 首页只用已审核的缓存；未命中时把模型调用交给响应后的任务。 */
  deferOnMiss?: (task: () => Promise<void>) => void;
}): Promise<RunAgentResult<T>> {
  const { agent, schema, mock } = options;
  const key = cacheKey(agent, options.userKey ?? "anon", options.user);
  const cached = readCache<T>(key);
  if (cached) return cached;
  if (options.deferOnMiss) {
    options.deferOnMiss(async () => {
      if (refreshing.has(key)) return;
      refreshing.add(key);
      try {
        await runAgent({ ...options, deferOnMiss: undefined });
      } finally {
        refreshing.delete(key);
      }
    });
    return { data: mock(), provider: "mock", model: "deterministic-mock", latencyMs: 0 };
  }

  const config = AGENT_CONFIG[agent];
  const model = modelFor(agent);
  const primary = await generateJson<T>({
    agent,
    system: options.system,
    user: options.user,
    schema,
    mock,
    model,
    temperature: config.temperature,
    maxTokens: config.maxTokens,
    timeoutMs: config.timeoutMs,
    schemaHint: options.schemaHint,
    fetchImpl: options.fetchImpl,
  });

  if (primary.provider !== "openai") {
    const result: RunAgentResult<T> = { ...primary };
    logCall(agent, result);
    return result;
  }

  if (agent !== "guardian" && options.guard !== false) {
    const guardian = await generateJson({
      agent: "guardian",
      system: AGENTS.guardian.system,
      user: `Agent: ${agent}\n待审查输出（JSON）：${JSON.stringify(primary.data).slice(0, 4000)}`,
      schema: guardianDecisionSchema,
      mock: () => ({ safe: true, reason: "mock 规则结果无需安全审查" }),
      model: modelFor("guardian"),
      temperature: AGENT_CONFIG.guardian.temperature,
      maxTokens: AGENT_CONFIG.guardian.maxTokens,
      timeoutMs: AGENT_CONFIG.guardian.timeoutMs,
      schemaHint: '{"safe":true,"reason":"简短理由","revised":"可选的安全改写"}',
      fetchImpl: options.fetchImpl,
    });

    if (guardian.provider !== "openai" || !guardian.data.safe) {
      console.info(
        JSON.stringify({
          scope: "ai",
          agent: "guardian",
          for: agent,
          provider: guardian.provider,
          safe: guardian.data.safe,
          latencyMs: guardian.latencyMs,
          version: AGENT_CONFIG.guardian.version,
        }),
      );
      const result: RunAgentResult<T> = {
        data: mock(),
        provider: "mock-fallback",
        model,
        latencyMs: primary.latencyMs + guardian.latencyMs,
        error: guardian.data.safe ? "Guardian 不可用，已回退" : "Guardian 拒绝了模型输出",
      };
      logCall(agent, result);
      return result;
    }
    console.info(
      JSON.stringify({
        scope: "ai",
        agent: "guardian",
        for: agent,
        provider: guardian.provider,
        safe: guardian.data.safe,
        latencyMs: guardian.latencyMs,
        version: AGENT_CONFIG.guardian.version,
      }),
    );
  }

  const result: RunAgentResult<T> = {
    data: primary.data,
    provider: "openai",
    model: primary.model,
    latencyMs: primary.latencyMs,
  };
  writeCache(key, result);
  logCall(agent, result);
  return result;
}

export function providerLabel(provider: AiProvider) {
  if (provider === "openai") return "AI";
  if (provider === "mock-fallback") return "规则回退";
  return "规则";
}

export function providerNotice(provider: AiProvider) {
  if (provider === "mock-fallback") return "AI 暂时不可用，已使用规则结果；你的内容没有丢。";
  if (provider === "mock") return "当前未连接模型，使用规则结果。";
  return "";
}
