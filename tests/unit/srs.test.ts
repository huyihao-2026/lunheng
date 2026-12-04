import { describe, expect, it } from "vitest";
import { scheduleReview } from "@/lib/srs";

describe("SM-2 调度", () => {
  it("第一次认识：间隔 1 天", () => {
    const result = scheduleReview({ ease: 2.5, interval: 0, reps: 0, lapses: 0 }, 5);
    expect(result.reps).toBe(1);
    expect(result.interval).toBe(1);
    expect(result.status).toBe("review");
  });

  it("第二次认识：间隔 3 天", () => {
    const result = scheduleReview({ ease: 2.5, interval: 1, reps: 1, lapses: 0 }, 5);
    expect(result.interval).toBe(3);
  });

  it("连续三次认识标记 mastered", () => {
    const result = scheduleReview({ ease: 2.5, interval: 3, reps: 2, lapses: 0 }, 5);
    expect(result.reps).toBe(3);
    expect(result.status).toBe("mastered");
    expect(result.interval).toBeGreaterThanOrEqual(7);
  });

  it("不认识：重置间隔并降低 ease，不低于 1.3", () => {
    const result = scheduleReview({ ease: 1.4, interval: 20, reps: 4, lapses: 1 }, 0);
    expect(result.reps).toBe(0);
    expect(result.lapses).toBe(2);
    expect(result.interval).toBe(1);
    expect(result.ease).toBeGreaterThanOrEqual(1.3);
    expect(result.status).toBe("new");
  });

  it("模糊不会标记 mastered", () => {
    const result = scheduleReview({ ease: 2.5, interval: 10, reps: 5, lapses: 0 }, 3);
    expect(result.status).toBe("review");
  });
});
