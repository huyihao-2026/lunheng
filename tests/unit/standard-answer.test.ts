import { describe, expect, it } from "vitest";
import { buildStandardAnswer } from "@/lib/training/standard-answer";

const concept = { title: "程序正义", oneLiner: "程序正义关心的不是结果，而是结果生成的过程" };
const content = {
  definition: "程序正义要求规则公开、当事人可以表达、裁判者保持中立。它把如何决定当成一个独立的问题。第三句不应该太长。",
  oneExample: "切蛋糕的人最后拿，让分配的程序自己保证公平。",
  oneCounter: "严格程序会增加时间和成本，紧急状态下可能拖慢决策。",
  misconception: "把程序正义等同于走流程，步骤齐全不代表发言权真实。",
};

describe("standard answer for read-along", () => {
  it("builds a complete model answer from the concept card", () => {
    const answer = buildStandardAnswer(concept, content);
    expect(answer).toContain("程序正义");
    expect(answer).toContain("切蛋糕的人最后拿");
    expect(answer).toContain("但也要看到边界");
    expect(answer).toContain("一个常见误解");
    expect(answer.length).toBeGreaterThan(120);
    expect(answer.length).toBeLessThan(900);
  });

  it("does not leave doubled Chinese periods", () => {
    const answer = buildStandardAnswer(concept, content);
    expect(answer).not.toContain("。。");
  });
});
