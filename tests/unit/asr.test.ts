import { describe, expect, it } from "vitest";
import { encodeWav } from "@/lib/voice/wav";
import { mergeTranscript, stripTrailingRepeat } from "@/lib/voice/merge";
import { dedupeTranscript, guardTranscript } from "@/lib/voice/guard";
import { normalizeZhTranscript, stripInstructionLeaks } from "@/lib/asr/postprocess";

describe("V9 transcript guard", () => {
  it("rejects the known silence hallucination", () => {
    const result = guardTranscript("我只想要你和我一起去");
    expect(result.ok).toBe(false);
  });

  it("rejects a phrase repeated many times", () => {
    const result = guardTranscript("今天天气很好。".repeat(6));
    expect(result.ok).toBe(false);
  });

  it("accepts and dedupes normal repeated sentences", () => {
    expect(dedupeTranscript("先说结论。先说结论。再举一个例子。")).toBe("先说结论。再举一个例子。");
  });

  it("drops a hallucinated chunk when merging", () => {
    expect(mergeTranscript("程序正义看规则", "我只想要你和我一起去")).toBe("程序正义看规则");
  });
});

describe("V8 transcript merge", () => {
  it("removes the overlapping tail/head from consecutive chunks", () => {
    const merged = mergeTranscript("今天我想讲清楚程序正义", "程序正义关心的不是结果");
    expect(merged).toBe("今天我想讲清楚程序正义，关心的不是结果");
  });

  it("does not duplicate when there is no overlap", () => {
    expect(mergeTranscript("先说结论", "再补一个例子")).toBe("先说结论，再补一个例子");
  });

  it("removes a 2-character overlap at the chunk boundary", () => {
    expect(mergeTranscript("今天讲一个概念，叫做", "叫做程序正义")).toBe("今天讲一个概念，叫做，程序正义");
    expect(mergeTranscript("结果不是好坏，而是", "而是这个结果怎么来的")).toBe("结果不是好坏，而是，这个结果怎么来的");
  });

  it("keeps full text for very short chunks", () => {
    expect(mergeTranscript("", "短句")).toBe("短句");
  });

  it("removes a Whisper restart fragment repeated at the end", () => {
    expect(stripTrailingRepeat("今天我想讲清楚一个概念，今天我想")).toBe("今天我想讲清楚一个概念，");
  });

  it("removes the restart fragment from a long transcript", () => {
    const text =
      "今天我想讲清楚一个概念,叫做程序正义。程序正义关心的不是结果好不好,而是这个结果是怎么来的。规则是不是提前公开,当事人有没有机会陈述,采判者有没有今天我想.";
    expect(stripTrailingRepeat(text).endsWith("今天我想")).toBe(false);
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

describe("V15 ASR instruction leak guard", () => {
  it("removes the legacy Chinese prompt that Whisper echoed into the transcript", () => {
    const raw = "请使用简体中文转写。今天我想讲清楚程序正义，不要使用繁体字。";
    expect(stripInstructionLeaks(raw)).toBe("今天我想讲清楚程序正义");
  });

  it("keeps ordinary speech that merely mentions Chinese", () => {
    expect(normalizeZhTranscript("我平时用简体中文写笔记")).toContain("我平时用简体中文写笔记");
  });

  it("converts traditional characters and keeps punctuation", () => {
    expect(normalizeZhTranscript("這是一個關於程序正義的練習")).toBe("这是一个关于程序正义的练习。");
  });
});
