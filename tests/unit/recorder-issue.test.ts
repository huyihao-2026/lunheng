import { describe, expect, it } from "vitest";
import {
  EMPTY_SPEECH_STATS,
  MIC_ISSUE_COPY,
  classifyRecorderIssue,
  evaluateMicTest,
  idSuffix,
  type SpeechStats,
} from "@/lib/voice/voice-utils";

function stats(partial: Partial<SpeechStats>): SpeechStats {
  return { ...EMPTY_SPEECH_STATS, ...partial };
}

describe("classifyRecorderIssue", () => {
  it("把数字静音（peak=0、录满 8 秒）判成 device-silent", () => {
    expect(classifyRecorderIssue(stats({ totalMs: 8000, voicedMs: 0, peak: 0, voicedRatio: 0 }))).toBe("device-silent");
  });

  it("极低峰值（0.003）也判成 device-silent，不受说话比例影响", () => {
    expect(classifyRecorderIssue(stats({ totalMs: 5000, voicedMs: 400, peak: 0.003, voicedRatio: 0.08 }))).toBe(
      "device-silent",
    );
  });

  it("有环境声但没人声时判成 no-speech", () => {
    expect(classifyRecorderIssue(stats({ totalMs: 6000, voicedMs: 0, peak: 0.02, voicedRatio: 0.01 }))).toBe("no-speech");
  });

  it("正常说话返回 none", () => {
    expect(classifyRecorderIssue(stats({ totalMs: 6000, voicedMs: 2400, peak: 0.22, voicedRatio: 0.4 }))).toBe("none");
  });

  it("录制不足 1.5 秒不判 device-silent，避免误伤", () => {
    expect(
      classifyRecorderIssue(stats({ totalMs: 800, voicedMs: 0, peak: 0, voicedRatio: 0 })),
    ).toBe("no-speech");
  });

  it("权限错误优先于信号判断", () => {
    expect(
      classifyRecorderIssue(stats({ totalMs: 0, voicedMs: 0, peak: 0, voicedRatio: 0 }), {
        error: new Error("NotAllowedError"),
      }),
    ).toBe("permission");
  });

  it("浏览器不支持时返回 unsupported", () => {
    expect(classifyRecorderIssue(stats({}), { supported: false })).toBe("unsupported");
  });
});

describe("evaluateMicTest", () => {
  it("track muted 判成 device-silent", () => {
    const result = evaluateMicTest({ peak: 0.2, voicedRatio: 0.4, muted: true });
    expect(result.issue).toBe("device-silent");
    expect(result.ok).toBe(false);
  });

  it("AudioContext 被暂停（suspended）判成 device-silent", () => {
    expect(evaluateMicTest({ peak: 0.2, voicedRatio: 0.4, contextState: "suspended" }).issue).toBe("device-silent");
  });

  it("peak=0 判成 device-silent，并给出回放与检查步骤提示", () => {
    const result = evaluateMicTest({ peak: 0, voicedRatio: 0 });
    expect(result.issue).toBe("device-silent");
    expect(result.message).toContain("没有输入信号");
  });

  it("peak 正常但没人声判成 no-speech", () => {
    expect(evaluateMicTest({ peak: 0.2, voicedRatio: 0.02 }).issue).toBe("no-speech");
  });

  it("人声正常时通过", () => {
    const result = evaluateMicTest({ peak: 0.2, voicedRatio: 0.35 });
    expect(result.issue).toBe("none");
    expect(result.ok).toBe(true);
  });
});

describe("文案与设备后缀", () => {
  it("device-silent 与 no-speech 文案不同，且不指责用户没说话", () => {
    expect(MIC_ISSUE_COPY["device-silent"].title).not.toBe(MIC_ISSUE_COPY["no-speech"].title);
    expect(MIC_ISSUE_COPY["device-silent"].title).toContain("没有输入信号");
    expect(MIC_ISSUE_COPY["device-silent"].body).toContain("不是你没说话");
    expect(MIC_ISSUE_COPY["no-speech"].title).toContain("没有检测到人声");
  });

  it("idSuffix 只显示后四位", () => {
    expect(idSuffix("a766505e2f1c")).toBe("2f1c");
    expect(idSuffix("")).toBe("默认");
  });
});
