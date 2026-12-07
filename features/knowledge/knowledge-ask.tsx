"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Search, Sparkles } from "lucide-react";

type Citation = { index: number; title: string; heading: string; href: string; excerpt: string; score: number };

type Answer = {
  answer: string;
  citations: Citation[];
  mode: "empty" | "extractive" | "ai";
  provider?: "mock" | "openai" | "mock-fallback";
  retrieval?: { vectorWeight: number; keywordWeight: number; count: number };
};

const SAMPLES = ["程序正义和结果公平有什么区别？", "沉没成本为什么让人不肯止损？", "确认偏误有什么具体的对策？"];

export function KnowledgeAsk({ compact = false }: { compact?: boolean }) {
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Answer | null>(null);
  const [error, setError] = useState("");

  async function ask(text: string) {
    const q = text.trim();
    if (q.length < 3) {
      setError("多写几个字，我才能检索到相关笔记。");
      return;
    }
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/knowledge/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "检索失败，请稍后再试。";
        throw new Error(message);
      }
      setResult(data as Answer);
    } catch (e) {
      setError(e instanceof Error ? e.message : "检索失败，请稍后再试。");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={compact ? "" : "space-y-4"}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
        className="flex items-center gap-2 rounded-pill border border-line bg-white/55 p-1.5 pl-4 focus-within:border-accent/45"
      >
        <Search className="h-4 w-4 shrink-0 text-muted" />
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="问你的资料：这个概念怎么讲清楚？"
          className="min-w-0 flex-1 bg-transparent py-2 text-[16px] text-ink outline-none placeholder:text-muted-2"
          maxLength={300}
        />
        <button
          type="submit"
          disabled={pending}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-white shadow-soft transition hover:bg-accent-deep disabled:opacity-60"
          aria-label="提问"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
        </button>
      </form>

      {!result && !pending ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {SAMPLES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQuestion(s);
                void ask(s);
              }}
              className="rounded-pill border border-line bg-white/40 px-3 py-1.5 text-[16px] text-muted transition hover:border-accent/30 hover:text-ink"
            >
              {s}
            </button>
          ))}
        </div>
      ) : null}

      {error ? <p className="mt-2 text-[16px] text-danger">{error}</p> : null}

      {result ? (
        <div className="mt-3 rounded-inner border border-line bg-white/45 p-4">
          <div className="flex items-center gap-2 text-[16px] text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>基于你的 {result.citations.length} 条资料</span>
            <span>·</span>
            <span>{result.provider === "openai" ? "AI 综合" : result.provider === "mock-fallback" ? "规则回退" : "规则抽取"}</span>
          </div>
          <div className="mt-3 space-y-2.5 text-[16px] leading-6 text-ink-soft">
            {result.answer.split("\n\n").map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          {result.citations.length ? (
            <div className="mt-4 space-y-2 border-t border-line pt-3">
              {result.citations.map((c) => (
                <Link
                  key={`${c.href}-${c.index}`}
                  href={c.href}
                  className="flex items-start gap-2 rounded-xl px-2 py-1.5 transition hover:bg-white/60"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/10 text-[16px] text-accent-deep">
                    {c.index}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-medium text-ink">
                      {c.title} <span className="font-normal text-muted">/ {c.heading}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[16px] text-muted">{c.excerpt}</span>
                  </span>
                </Link>
              ))}
            </div>
          ) : null}
          <p className="mt-3 text-[16px] leading-4 text-muted-2">
            {result.provider === "openai"
              ? "回答由模型综合你的资料生成，引用编号可回跳核对。"
              : "当前为抽取式回答：只重组你资料里的原句，不生成新事实。"}
          </p>
        </div>
      ) : null}
    </div>
  );
}
