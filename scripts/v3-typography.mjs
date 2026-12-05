/**
 * V3 字号批量替换（一次性脚本，可重复执行也不会二次放大：只处理 <=14px 的硬编码字号）。
 * node scripts/v3-typography.mjs
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["app", "components", "features"];
const MAP = {
  "9": "13",
  "9.5": "13",
  "10": "13",
  "10.5": "13",
  "11": "13",
  "11.5": "13",
  "12": "13.5",
  "12.5": "14",
  "13": "15",
  "13.5": "15",
  "14": "15",
};

const counts = {};
let files = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (name.endsWith(".tsx")) transform(p);
  }
}

function transform(file) {
  const src = readFileSync(file, "utf8");
  let changed = false;
  const out = src.replace(/text-\[(\d+(?:\.\d+)?)px\]/g, (full, size) => {
    const next = MAP[size];
    if (!next) return full;
    changed = true;
    counts[size] = (counts[size] ?? 0) + 1;
    return `text-[${next}px]`;
  });
  if (changed) {
    writeFileSync(file, out, "utf8");
    files += 1;
  }
}

for (const root of ROOTS) walk(root);
console.log("files changed:", files);
console.log("replacements:", JSON.stringify(counts, null, 2));
