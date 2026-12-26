import { punctuateSpeech } from "@/lib/voice/editor";
import * as OpenCC from "opencc-js";

const toSimplified = OpenCC.Converter({ from: "t", to: "cn" });
const INSTRUCTION_LEAKS = [
  /以下是普通话口语的简体中文转写[，。,.!\s]*/g,
  /请使用简体中文(?:转写)?[，。,.!\s]*/g,
  /并在句间加上逗号和句号[，。,.!\s]*/g,
  /不要使用繁体字[，。,.!\s]*/g,
];

/**
 * 清掉提示词被 Whisper 当成正文的残留。
 * 这类句子不是用户说的，留在实时转写和复盘里会非常像故障。
 */
export function stripInstructionLeaks(input: string) {
  let text = input ?? "";
  for (const pattern of INSTRUCTION_LEAKS) text = text.replace(pattern, "");
  return text
    .replace(/([，,]){2,}/g, "，")
    .replace(/^[，,。.\s]+/, "")
    .replace(/[，,]\s*([。！？!?])/g, "$1")
    .replace(/[，,。.\s]+$/, "")
    .trim();
}

/**
 * Whisper 中文常见问题：繁体、无标点、长段落。统一转简体，并按需补标点。
 * 画面上的文字、笔记和复盘都走同一套入口，避免“实时转写”和最终结果不一致。
 */
export function normalizeZhTranscript(raw: string, options: { punctuate?: boolean } = {}) {
  const converted = toSimplified(stripInstructionLeaks(raw ?? "")).trim();
  if (!converted) return "";
  const text = converted
    .replace(/\r/g, "")
    .replace(/,\s*/g, "，")
    .replace(/;\s*/g, "；")
    .replace(/:\s*/g, "：")
    .replace(/\?\s*/g, "？")
    .replace(/!\s*/g, "！")
    .replace(/\.(?=\s|$|[\u4e00-\u9fff])/g, "。")
    .replace(/\s*([，。！？、；：])\s*/g, "$1")
    .replace(/[ \t]+/g, " ")
    .trim();
  return options.punctuate === false ? text : punctuateSpeech(text);
}
