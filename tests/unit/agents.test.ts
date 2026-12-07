import { afterEach, describe, expect, it } from "vitest";
import { AGENT_CONFIG } from "@/lib/ai/agent-config";
import { AGENTS } from "@/lib/ai/agents";
import { providerLabel, providerNotice, runAgent } from "@/lib/ai/run-agent";
import {
  coachOutputSchema,
  curatorOutputSchema,
  guardianDecisionSchema,
  interviewerOutputSchema,
  librarianOutputSchema,
  tutorOutputSchema,
} from "@/lib/ai/schemas";

const originalMock = process.env.AI_MOCK;
const originalKey = process.env.AI_API_KEY;
const originalBase = process.env.AI_BASE_URL;

afterEach(() => {
  if (originalMock === undefined) delete process.env.AI_MOCK;
  else process.env.AI_MOCK = originalMock;
  if (originalKey === undefined) delete process.env.AI_API_KEY;
  else process.env.AI_API_KEY = originalKey;
  if (originalBase === undefined) delete process.env.AI_BASE_URL;
  else process.env.AI_BASE_URL = originalBase;
});

function completion(content: string) {
  return new Response(
    JSON.stringify({ id: "test", choices: [{ message: { role: "assistant", content } }] }),
    { status: 200, headers: { "content-type": "application/json" } },
  );
}

function fakeFetch(contents: string[]) {
  let index = 0;
  return (async () => completion(contents[index++] ?? "{}")) as typeof fetch;
}

describe("V7 agent contracts", () => {
  it("registers exactly seven agents with config and prompts", () => {
    expect(Object.keys(AGENT_CONFIG)).toHaveLength(7);
    expect(Object.keys(AGENTS)).toEqual(expect.arrayContaining(Object.keys(AGENT_CONFIG)));
    for (const name of Object.keys(AGENT_CONFIG)) {
      expect(AGENTS[name as keyof typeof AGENTS].system.length).toBeGreaterThan(20);
    }
  });

  it("validates curator output and rejects a non-slug shape", () => {
    expect(curatorOutputSchema.safeParse({ conceptSlug: "procedural-justice", reason: "复习到期，今天优先巩固", focus: "定义与边界" }).success).toBe(true);
    expect(curatorOutputSchema.safeParse({ slug: "x" }).success).toBe(false);
  });

  it("validates coach and interviewer output", () => {
    expect(coachOutputSchema.safeParse({ brief: "先给判断，再补理由。", example: "分蛋糕时让切的人最后拿。", question: "这个程序为什么让人服气？" }).success).toBe(true);
    expect(interviewerOutputSchema.safeParse({ question: "你怎么证明？", pressure: true, reason: "缺少数据" }).success).toBe(true);
  });

  it("limits tutor corrections and librarian citations", () => {
    const tutor = {
      corrections: Array.from({ length: 4 }, (_, i) => ({ phrase: `p${i}`, issue: "i", fix: "f" })),
      pronunciationTip: "tip",
      rewrite: "rewrite",
    };
    expect(tutorOutputSchema.safeParse(tutor).success).toBe(false);
    expect(librarianOutputSchema.safeParse({ answer: "程序正义强调过程", citationIndexes: [1, 2] }).success).toBe(true);
    expect(librarianOutputSchema.safeParse({ answer: "程序正义强调过程", citationIndexes: [0] }).success).toBe(false);
  });

  it("requires guardian to return an explicit safety flag", () => {
    expect(guardianDecisionSchema.safeParse({ safe: true, reason: "ok" }).success).toBe(true);
    expect(guardianDecisionSchema.safeParse({ reason: "ok" }).success).toBe(false);
  });

  it("returns a deterministic mock without a key", async () => {
    process.env.AI_MOCK = "1";
    const result = await runAgent({
      agent: "curator",
      system: AGENTS.curator.system,
      user: "候选：程序正义",
      schema: curatorOutputSchema,
      mock: () => ({ conceptSlug: "procedural-justice", reason: "mock", focus: "定义" }),
    });
    expect(result.provider).toBe("mock");
    expect(result.data.conceptSlug).toBe("procedural-justice");
  });

  it("runs the model only after Guardian approves", async () => {
    process.env.AI_MOCK = "0";
    process.env.AI_API_KEY = "sk-test-000000000000";
    process.env.AI_BASE_URL = "https://example.test/v1";
    const result = await runAgent({
      agent: "coach",
      system: AGENTS.coach.system,
      user: "unique-approved-input",
      schema: coachOutputSchema,
      mock: () => ({ brief: "mock brief", example: "mock example", question: "mock question" }),
      fetchImpl: fakeFetch([
        JSON.stringify({ brief: "先给判断，再补理由。", example: "分蛋糕时让切的人最后拿。", question: "这个程序为什么让人服气？" }),
        JSON.stringify({ safe: true, reason: "没有心理诊断或虚假引用。" }),
      ]),
    });
    expect(result.provider).toBe("openai");
    expect(result.data.brief).toContain("先给判断");
  });

  it("falls back when Guardian rejects the model output", async () => {
    process.env.AI_MOCK = "0";
    process.env.AI_API_KEY = "sk-test-000000000000";
    process.env.AI_BASE_URL = "https://example.test/v1";
    const result = await runAgent({
      agent: "coach",
      system: AGENTS.coach.system,
      user: "unique-rejected-input",
      schema: coachOutputSchema,
      mock: () => ({ brief: "规则回退 brief", example: "规则回退 example", question: "规则回退 question" }),
      fetchImpl: fakeFetch([
        JSON.stringify({ brief: "先给判断，再补理由。", example: "分蛋糕时让切的人最后拿。", question: "这个程序为什么让人服气？" }),
        JSON.stringify({ safe: false, reason: "包含绝对化承诺。" }),
      ]),
    });
    expect(result.provider).toBe("mock-fallback");
    expect(result.data.brief).toContain("规则回退");
    expect(result.error).toContain("Guardian");
  });

  it("falls back when the model returns non-JSON", async () => {
    process.env.AI_MOCK = "0";
    process.env.AI_API_KEY = "sk-test-000000000000";
    process.env.AI_BASE_URL = "https://example.test/v1";
    const result = await runAgent({
      agent: "coach",
      system: AGENTS.coach.system,
      user: "unique-bad-json-input",
      schema: coachOutputSchema,
      mock: () => ({ brief: "坏 JSON 回退 brief", example: "坏 JSON 回退 example", question: "坏 JSON 回退 question" }),
      fetchImpl: fakeFetch(["not-json"]),
    });
    expect(result.provider).toBe("mock-fallback");
    expect(result.data.brief).toContain("坏 JSON");
  });

  it("labels provider states without exposing secrets", () => {
    expect(providerLabel("openai")).toBe("AI");
    expect(providerLabel("mock-fallback")).toBe("规则回退");
    expect(providerLabel("mock")).toBe("规则");
    expect(providerNotice("mock-fallback")).toContain("没有丢");
    expect(providerNotice("openai")).toBe("");
  });
});
