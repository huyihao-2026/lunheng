import { describe, expect, it } from "vitest";
import { chunkText } from "@/lib/rag/chunk";

const paragraph =
  "程序正义关心的是结果如何产生，而不是只看结果本身。规则是否公开、双方是否有机会陈述、裁判是否回避自己的利益，是三个可操作的条件。".repeat(3);

describe("资料切块", () => {
  it("短文本只生成一块", () => {
    const chunks = chunkText("这是一段很短的资料。", { heading: "笔记" });
    expect(chunks).toHaveLength(1);
    expect(chunks[0]?.heading).toBe("笔记");
    expect(chunks[0]?.order).toBe(0);
  });

  it("长文本按 300–500 字切块并保留重叠", () => {
    const text = Array.from({ length: 6 }, (_, i) => `第${i + 1}节。${paragraph}`).join("\n\n");
    const chunks = chunkText(text, { min: 300, max: 500, overlap: 70 });
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.content.length).toBeGreaterThan(50);
      expect(chunk.content.length).toBeLessThanOrEqual(570);
    }
    expect(chunks.map((c) => c.order)).toEqual(chunks.map((_, i) => i));
    const tail = chunks[0]?.content.slice(-60) ?? "";
    expect(chunks[1]?.content).toContain(tail.slice(0, 20));
  });

  it("空文本返回空数组", () => {
    expect(chunkText("   ")).toEqual([]);
  });
});
