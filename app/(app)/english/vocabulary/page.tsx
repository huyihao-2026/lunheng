import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightLeft, ChevronRight, Play } from "lucide-react";
import { EnglishTabs } from "@/features/english/english-tabs";
import { VocabularyWorkspace } from "@/features/english/vocabulary-workspace";
import { requireUser } from "@/lib/session";
import { ENGLISH_LEVELS, getVocabularyHome } from "@/lib/queries/english";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "词汇 · 英语" };

export default async function VocabularyPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string; quiz?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const data = await getVocabularyHome(user.id, sp.level);
  const currentIndex = ENGLISH_LEVELS.indexOf(data.level);
  const nextLevel = ENGLISH_LEVELS[(currentIndex + 1) % ENGLISH_LEVELS.length] ?? "B2";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-caps">ENGLISH · VOCABULARY / 英语 · 词汇</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <h1 className="font-serif text-[40px] leading-none tracking-[-0.02em] text-ink">
              第 {data.groupNo} 组 · 学术高频
            </h1>
            <span className="pb-1 text-[12px] text-muted">
              {data.words.length} 词 / 今日已学 {data.todayReviewed}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-sage/30 bg-sage/10 px-3 py-2 text-[11px] text-sage">
            本组 {data.level} · CET-6
          </span>
          <div className="flex items-center gap-1 rounded-pill border border-line bg-white/45 p-1">
            {ENGLISH_LEVELS.map((level) => (
              <Link
                key={level}
                href={`/english/vocabulary?level=${level}`}
                className={cn(
                  "rounded-pill px-2.5 py-1.5 text-[10px] transition",
                  level === data.level ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
                )}
              >
                {level}
              </Link>
            ))}
          </div>
          <Link
            href={`/english/vocabulary?level=${nextLevel}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-line bg-white/45 px-3 text-[11px] text-ink-soft transition hover:bg-white/70"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" /> 换词书
          </Link>
          <Link
            href="/english/vocabulary?quiz=1"
            className="btn-primary inline-flex h-9 items-center gap-1.5 px-4 text-[11px]"
          >
            <Play className="h-3.5 w-3.5" /> 开始测试
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <EnglishTabs active="vocabulary" />
        <p className="text-[10px] text-muted">
          标记「认识 / 模糊 / 不认识」，系统按 SM-2 排下一次复习
          <ChevronRight className="ml-1 inline h-3 w-3" />
        </p>
      </div>

      <VocabularyWorkspace
        words={data.words}
        level={data.level}
        levelLabel={data.levelLabel}
        groupNo={data.groupNo}
        learned={data.learned}
        dueCount={data.dueCount}
        weak={data.weak}
        retention={data.retention}
        totalWords={data.totalWords}
        autoQuiz={sp.quiz === "1"}
      />
    </div>
  );
}
