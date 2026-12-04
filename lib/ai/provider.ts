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

export async function generateJson<T>(options: {
  agent: string;
  system: string;
  user: string;
  schema: ZodType<T>;
  mock: () => T;
  model?: string;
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
      timeout: 20_000,
      maxRetries: 0,
    });
    const completion = await client.chat.completions.create({
      model,
      temperature: 0.35,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `${options.system}\n只输出一个 JSON 对象，不要 Markdown。` },
        { role: "user", content: options.user },
      ],
    });
    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = options.schema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return {
        data: mockValue(),
        provider: "mock-fallback",
        model,
        latencyMs: Date.now() - started,
        error: "模型输出未通过 Zod 校验",
      };
    }
    return { data: parsed.data, provider: "openai", model, latencyMs: Date.now() - started };
  } catch (error) {
    return {
      data: mockValue(),
      provider: "mock-fallback",
      model,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message.slice(0, 160) : "unknown",
    };
  }
}
