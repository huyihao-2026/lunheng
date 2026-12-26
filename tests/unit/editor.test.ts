import { expect, it } from "vitest";
import { organizeNote, proofread, punctuateSpeech } from "@/lib/voice/editor";

it("limits homophone changes to the active concept", () => {
  expect(proofread("沉默成本", "程序正义").text).toBe("沉默成本");
  expect(proofread("沉默成本不是零", "沉没成本")).toEqual({text: "沉没成本不是零", changes: ["沉默成本 → 沉没成本"]});
  expect(proofread("原因该怎么解释").text).toBe("原因该怎么解释");
});
it("keeps examples, qualifications, decimals and late details", () => {
  const note = organizeNote("我认为规则要公开，因为双方需要核对。举个列子，分差只有3.5分。但是不能泄露隐私。" + "内容".repeat(300) + "最后的细节");
  for (const word of ["【核心观点】", "【理由与要点】", "【例子】", "3.5分", "不能泄露隐私", "最后的细节", "举个列子 → 举个例子"]) expect(note).toContain(word);
});
it("uses phrase boundaries and respects existing punctuation", () => {
  expect(punctuateSpeech("不是看谁获胜而是看规则是否公开例如双方能否申诉吗")).toBe("不是看谁获胜，而是看规则是否公开。例如，双方能否申诉吗？");
  expect(punctuateSpeech("知其所以然。")).toBe("知其所以然。");
});
