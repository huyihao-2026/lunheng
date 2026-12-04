"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { RewritePair } from "@/lib/evaluation/types";

export function RewriteTabs({ pairs }: { pairs: RewritePair[] }) {
  const [mode, setMode] = useState<"pair" | "improved">("pair");
  if (!pairs.length) {
    return <p className="text-[12.5px] leading-6 text-muted">这一次的转写太短，暂时没有逐句对照；下次至少说三句话。</p>;
  }
  return (
    <div>
      <div className="ml-auto mt-3 flex w-fit justify-end gap-1 rounded-pill border border-line bg-white/55 p-1 text-[11.5px]">
        <button
          onClick={() => setMode("pair")}
          className={cn("rounded-pill px-3 py-1.5", mode === "pair" ? "bg-white text-ink shadow-soft" : "text-muted")}
        >
          逐句对照
        </button>
        <button
          onClick={() => setMode("improved")}
          className={cn("rounded-pill px-3 py-1.5", mode === "improved" ? "bg-white text-ink shadow-soft" : "text-muted")}
        >
          只看改进版
        </button>
      </div>

      <div className="mt-4 divide-y divide-line">
        {pairs.map((pair, i) => (
          <div key={i} className="grid gap-4 py-4 first:pt-1 sm:grid-cols-2">
            {mode === "pair" ? (
              <div>
                <div className="label-caps mb-2">原话 · 第 {i + 1} 句</div>
                <p className="text-[12.5px] leading-6 text-muted line-through decoration-line-strong decoration-1">{pair.original}</p>
              </div>
            ) : null}
            <div className={mode === "improved" ? "sm:col-span-2" : ""}>
              <div className="label-caps mb-2 text-accent-deep">建议 · {pair.note}</div>
              <p className="rounded-inner border-l-2 border-accent/50 bg-accent/[0.05] px-3 py-2 text-[12.5px] leading-6 text-ink-soft">{pair.improved}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
