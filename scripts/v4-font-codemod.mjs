/**
 * V4 §3 字号归一：清除 13/14/15px 正文级字号，统一到 16px。
 * 只处理 app/components/features 下的 tsx/ts，保留 12px 作为 label-caps。
 */
import fs from "node:fs";
import path from "node:path";

const roots = ["app", "components", "features"];
let changed = 0;
const files = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(tsx|ts)$/.test(entry.name)) continue;
    let source = fs.readFileSync(full, "utf8");
    const before = source;
    source = source
      .replace(/text-\[13px\]/g, "text-[16px]")
      .replace(/text-\[13\.5px\]/g, "text-[16px]")
      .replace(/text-\[14px\]/g, "text-[16px]")
      .replace(/text-\[15px\]/g, "text-[16px]")
      .replace(/text-\[11px\]/g, "text-[12px]");
    if (source !== before) {
      fs.writeFileSync(full, source, "utf8");
      changed += 1;
      files.push(full);
    }
  }
}

for (const root of roots) walk(root);
console.log(JSON.stringify({ changed, files }, null, 2));
