import type { ZodType } from "zod";

/**
 * 服务端 AI 边界：
 * - 无 Key / AI_MOCK=1：调用方使用确定性 mock，不发起任何网络请求；
 * - 有 Key：OpenAI 兼容接口，JSON 输出并用 Zod 二次校验；
 * - 任何模型错误都回退到 mock，绝不把异常抛给页面。
 */

export type AiProvider = "mock" | "openai" | "mock-fallback";

export type AiCallResult<T> = {
  data: T;
  provider: AiProvider;
  model: string;
  latencyMs: number;
  error?: string;
};

export function isAiConfigured() {
  if (process.env.AI_MOCK === "1") return false;
  if (process.env.AI_MOCK === "0" && !process.env.AI_API_KEY) return false;
  return Boolean(process.env.AI_API_KEY);
}

function modelName() {
  return process.env.AI_MODEL_FAST || "deepseek-chat";
}

function stripJsonFence(raw: string) {
  const text = raw.trim();
  const fenced = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced?.[1]?.trim() || text;
}

export async function generateJson<T>(options: {
  agent: string;
  system: string;
  user: string;
  schema: ZodType<T>;
  mock: () => T;
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
  schemaHint?: string;
  fetchImpl?: typeof fetch;
}): Promise<AiCallResult<T>> {
  const started = Date.now();
  const mockValue = () => options.mock();
  if (!isAiConfigured()) {
    return { data: mockValue(), provider: "mock", model: "deterministic-mock", latencyMs: Date.now() - started };
  }

  const model = options.model || modelName();
  try {
    const { default: OpenAI } = await import("openai");
    const client = new OpenAI({
      apiKey: process.env.AI_API_KEY,
      baseURL: process.env.AI_BASE_URL || undefined,
      timeout: options.timeoutMs ?? 20_000,
      maxRetries: 0,
      fetch: options.fetchImpl,
    });
    const completion = await client.chat.completions.create({
      model,
      temperature: options.temperature ?? 0.35,
      max_tokens: options.maxTokens ?? 800,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `${options.system}\n只输出一个 JSON 对象，不要 Markdown，不要解释。${
            options.schemaHint ? `\n输出必须严格符合以下字段（不要改字段名）：${options.schemaHint}` : ""
          }`,
        },
        { role: "user", content: options.user },
      ],
    });
    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(stripJsonFence(raw));
      if (
        parsedJson &&
        typeof parsedJson === "object" &&
        "content" in parsedJson &&
        parsedJson.content &&
        typeof parsedJson.content === "object"
      ) {
        parsedJson = parsedJson.content;
      }
    } catch {
      return {
        data: mockValue(),
        provider: "mock-fallback",
        model,
        latencyMs: Date.now() - started,
        error: "模型输出不是合法 JSON",
      };
    }
    const parsed = options.schema.safeParse(parsedJson);
    if (!parsed.success) {
      if (process.env.AI_DEBUG === "1") {
        console.error("[ai-debug] schema mismatch", JSON.stringify(parsedJson).slice(0, 1200));
      }
      return {
        data: mockValue(),
        provider: "mock-fallback",
        model,
        latencyMs: Date.now() - started,
        error: `模型输出未通过 Zod 校验：${parsed.error.issues
          .slice(0, 3)
          .map((issue) => `${issue.path.join(".") || "root"}:${issue.message}`)
          .join("；")}`,
      };
    }
    return { data: parsed.data, provider: "openai", model, latencyMs: Date.now() - started };
  } catch (error) {
    console.error(
      "[ai-provider] request failed",
      options.agent,
      error instanceof Error ? error.message.slice(0, 200) : "unknown",
    );
    return {
      data: mockValue(),
      provider: "mock-fallback",
      model,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message.slice(0, 160) : "unknown",
    };
  }
}
