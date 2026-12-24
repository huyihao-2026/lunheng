import * as OpenCC from "opencc-js";

const toSimplified = OpenCC.Converter({ from: "t", to: "cn" });
const PUNCT = /[，。！？、,.!?;；:：]/;
const CONNECTORS = ["但是", "然后", "所以", "因为", "而且", "不过", "其实", "另外", "首先", "其次", "最后", "比如", "例如", "我觉得", "我认为"];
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

function addPunctuation(input: string) {
  let text = input
    .replace(/\r/g, "")
    .replace(/\n+/g, "，")
    .replace(/[ \t]+/g, " ")
    .trim();
  if (!text) return "";

  // 口语转写常被 whisper 输出成一条长句；在常见转折/因果连接词前补停顿。
  for (const word of CONNECTORS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text.replace(new RegExp(`([^，。！？、,.!?;；:：\\s])(${escaped})`, "g"), "$1，$2");
  }

  // 仍没有标点的长段：每约 28 字在连接词或自然空隙处补一个逗号，避免糊成一片。
  text = text.replace(/[^，。！？、,.!?;；:：]{36,}/g, (run) => {
    let rest = run;
    const pieces: string[] = [];
    while (rest.length > 34) {
      let cut = -1;
      for (const word of CONNECTORS) {
        const at = rest.indexOf(word, 12);
        if (at > 0 && at < 32) {
          cut = at;
          break;
        }
      }
      if (cut < 0) cut = 28;
      pieces.push(rest.slice(0, cut));
      rest = rest.slice(cut);
    }
    pieces.push(rest);
    return pieces.join("，");
  });

  text = text
    .replace(/([，,]){2,}/g, "，")
    .replace(/([，,。！？!?；;：:])\s*[，,]+/g, "$1")
    .replace(/[，,]\s*([。！？!?])/g, "$1")
    .replace(/^[，,]+/, "")
    .replace(/[，,]+$/, "");
  if (!PUNCT.test(text.slice(-1))) text = `${text}。`;
  return text;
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
  return options.punctuate === false ? text : addPunctuation(text);
}
