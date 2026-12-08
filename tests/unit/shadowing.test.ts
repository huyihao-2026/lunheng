import { describe, expect, it } from "vitest";
import { shadowingSentences } from "@/lib/data/shadowing";
import { scoreShadowing } from "@/lib/english/shadowing";
import { registerSchema, onboardingSchema } from "@/lib/validations/auth";

const sentence = shadowingSentences.find((s) => s.id === 4);

describe("跟读演示评分", () => {
  it("原句完整转写得到高分，且音素分随比例调整", () => {
    if (!sentence) throw new Error("缺少句 4");
    const result = scoreShadowing(sentence, sentence.text, 6);
    expect(result.accuracy).toBeGreaterThan(90);
    expect(result.overall).toBeGreaterThan(80);
    expect(result.matchedWords).toBe(result.totalWords);
    expect(result.note).toContain("评分基于转写");
  });

  it("完全无关的转写得分低", () => {
    if (!sentence) throw new Error("缺少句 4");
    const result = scoreShadowing(sentence, "hello world this is a test", 6);
    expect(result.overall).toBeLessThan(60);
  });

  it("空输入返回 0，不抛异常", () => {
    if (!sentence) throw new Error("缺少句 4");
    const result = scoreShadowing(sentence, "", 0);
    expect(result.overall).toBe(0);
    expect(result.note).toContain("还没有识别");
  });
});

describe("表单校验", () => {
  it("注册拒绝短密码和无效邮箱", () => {
    const result = registerSchema.safeParse({ name: "演示账号01", email: "bad", password: "123" });
    expect(result.success).toBe(false);
  });

  it("注册接受合法输入并归一化邮箱", () => {
    const result = registerSchema.safeParse({ name: "演示账号01", email: "CHEN@Example.COM", password: "Lunheng2026!" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("chen@example.com");
  });

  it("onboarding 至少一个目标", () => {
    const result = onboardingSchema.safeParse({ goals: [], dailyMinutes: 15, level: "B2", difficulty: "严肃" });
    expect(result.success).toBe(false);
  });
});
