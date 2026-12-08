import { describe, expect, it } from "vitest";
import { encodeWav } from "@/lib/voice/wav";
import { mergeTranscript, stripTrailingRepeat } from "@/lib/voice/merge";

describe("V8 transcript merge", () => {
  it("removes the overlapping tail/head from consecutive chunks", () => {
    const merged = mergeTranscript("今天我想讲清楚程序正义", "程序正义关心的不是结果");
    expect(merged).toBe("今天我想讲清楚程序正义关心的不是结果");
  });

  it("does not duplicate when there is no overlap", () => {
    expect(mergeTranscript("先说结论", "再补一个例子")).toBe("先说结论再补一个例子");
  });

  it("keeps full text for very short chunks", () => {
    expect(mergeTranscript("", "短句")).toBe("短句");
  });

  it("removes a Whisper restart fragment repeated at the end", () => {
    expect(stripTrailingRepeat("今天我想讲清楚一个概念，今天我想")).toBe("今天我想讲清楚一个概念，");
  });

  it("does not remove ordinary text without a prefix repeat", () => {
    expect(stripTrailingRepeat("先说结论再补例子")).toBe("先说结论再补例子");
  });
});

describe("V8 wav encoder", () => {
  it("writes a mono 16k PCM wav header", () => {
    const pcm = new Float32Array([0, 0.5, -0.5, 0]);
    const blob = encodeWav(pcm, 16000);
    expect(blob.type).toBe("audio/wav");
    expect(blob.size).toBe(44 + pcm.length * 2);
  });
});
