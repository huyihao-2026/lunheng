import { describe, expect, it } from "vitest";
import { analyzeTranscript, evaluateTranscript, PAUSE_THRESHOLD_SEC } from "@/lib/evaluation/evaluate";

const transcript = [
  "我觉得程序正义不是看结果公不公平，而是看这个结果是怎么产生的。",
  "规则是不是提前公开，双方有没有机会说话，裁判有没有回避自己的利益。",
  "举个例子，两个人分一块蛋糕，让切的人最后拿，他就不敢切得不均。",
  "但是这套程序也有代价，它更慢，也更贵。",
  "所以我的结论是，程序正义不是万能的，但它能让结果更容易被接受。",
].join("");

describe("确定性口语评测", () => {
  it("按传入停顿计算指标，不把短停顿计入", () => {
    const metrics = analyzeTranscript(transcript, 60, [
      { start: 5, end: 5.4, duration: 0.4 },
      { start: 20, end: 24, duration: 4 },
      { start: 40, end: 42, duration: 2 },
    ]);
    expect(metrics.pauseCount).toBe(2);
    expect(metrics.longestPauseSec).toBe(4);
    expect(metrics.pauseEstimated).toBe(false);
    expect(metrics.speechRate).toBeGreaterThan(100);
  });

  it("无音频停顿时按标点估算并标记 pauseEstimated", () => {
    const metrics = analyzeTranscript(transcript, 60, []);
    expect(metrics.pauseEstimated).toBe(true);
    expect(metrics.pauseCount).toBeGreaterThan(0);
  });

  it("输出稳定、可复现，且分数在合法区间", () => {
    const a = evaluateTranscript({ transcript, durationSec: 65, pauses: [{ start: 10, end: 12, duration: 2 }] });
    const b = evaluateTranscript({ transcript, durationSec: 65, pauses: [{ start: 10, end: 12, duration: 2 }] });
    expect(a.overall).toBe(b.overall);
    expect(a.grade).toBe(b.grade);
    expect(a.overall).toBeGreaterThanOrEqual(0);
    expect(a.overall).toBeLessThanOrEqual(100);
    expect(a.scores.six.structure).toBeGreaterThan(0);
    expect(a.rewrite.length).toBeGreaterThan(0);
    expect(a.nextAction.length).toBeGreaterThan(4);
  });

  it("空内容返回低分而不是崩溃", () => {
    const result = evaluateTranscript({ transcript: "嗯。", durationSec: 30, pauses: [] });
    expect(result.overall).toBeLessThan(70);
  });

  it("阈值常量符合产品定义", () => {
    expect(PAUSE_THRESHOLD_SEC).toBe(1.2);
  });
});
