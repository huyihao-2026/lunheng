import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightLeft, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { EnglishTabs } from "@/features/english/english-tabs";
import { VocabularyWorkspace } from "@/features/english/vocabulary-workspace";
import { requireUser } from "@/lib/session";
import { ENGLISH_TARGETS, getVocabularyHome } from "@/lib/queries/english";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "词汇 · 英语" };

export default async function VocabularyPage({
  searchParams,
}: {
  searchParams: Promise<{ target?: string; group?: string; size?: string; quiz?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const data = await getVocabularyHome(user.id, sp);
  const nextTarget = data.target === "CET4" ? "CET6" : "CET4";

  const href = (target: string, group = 1, size = data.groupSize) =>
    `/english/vocabulary?target=${target}&group=${group}&size=${size}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-caps">ENGLISH · VOCABULARY / 英语 · 词汇</p>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <h1 className="font-serif text-[28px] leading-none tracking-[-0.02em] text-ink md:text-[40px]">
              第 {data.groupNo} 组 · {data.target === "CET4" ? "四级核心" : "六级进阶"}
            </h1>
            <span className="pb-1 text-[16px] text-muted">
              {data.words.length} 词 / 今日已学 {data.todayReviewed}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-sage/30 bg-sage/10 px-3 py-2 text-[16px] text-sage">
            本组 {data.targetLabel} · {data.bookTotal} 词
          </span>
          <div className="flex items-center gap-1 rounded-pill border border-line bg-white/45 p-1">
            {ENGLISH_TARGETS.map((target) => (
              <Link
                key={target}
                href={href(target)}
                className={cn(
                  "rounded-pill px-3 py-1.5 text-[16px] transition",
                  target === data.target ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
                )}
              >
                {target}
              </Link>
            ))}
          </div>
          <Link
            href={href(nextTarget)}
            className="inline-flex h-9 items-center gap-1.5 rounded-pill border border-line bg-white/45 px-3 text-[16px] text-ink-soft transition hover:bg-white/70"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" /> 换词书
          </Link>
          <Link
            href={`${href(data.target, data.groupNo)}&quiz=1`}
            className="btn-primary inline-flex h-9 items-center gap-1.5 px-4 text-[16px]"
          >
            <Play className="h-3.5 w-3.5" /> 开始测试
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <EnglishTabs active="vocabulary" />
          <div className="flex items-center gap-1 rounded-pill border border-line bg-white/35 p-1">
            {data.groupNo > 1 ? (
              <Link
                href={href(data.target, data.groupNo - 1)}
                aria-label="上一组"
                className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-white hover:text-ink"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <span className="grid h-7 w-7 place-items-center text-muted/40">
                <ChevronLeft className="h-3.5 w-3.5" />
              </span>
            )}
            <span className="num px-2 text-[16px] text-ink-soft">
              {data.groupNo} / {data.groupCount}
            </span>
            {data.groupNo < data.groupCount ? (
              <Link
                href={href(data.target, data.groupNo + 1)}
                aria-label="下一组"
                className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-white hover:text-ink"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <span className="grid h-7 w-7 place-items-center text-muted/40">
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
          <form action="/english/vocabulary" method="get" className="flex items-center gap-1.5 text-[16px] text-muted">
            <input type="hidden" name="target" value={data.target} />
            <input type="hidden" name="group" value="1" />
            <label htmlFor="group-size">每组</label>
            <input
              id="group-size"
              name="size"
              type="number"
              min={5}
              max={50}
              defaultValue={data.groupSize}
              className="h-8 w-[68px] rounded-pill border border-line bg-white/40 px-2 text-center text-[16px] text-ink outline-none focus:border-accent/50"
            />
            <span>词</span>
            <button type="submit" className="rounded-pill px-2 py-1 text-[16px] text-accent-deep hover:bg-white/50">
              应用
            </button>
          </form>
        </div>
        <p className="text-[16px] text-muted">
          标记「认识 / 模糊 / 不认识」，系统按 SM-2 排下一次复习
          <ChevronRight className="ml-1 inline h-3 w-3" />
        </p>
      </div>

      <VocabularyWorkspace
        words={data.words}
        level={data.target}
        levelLabel={data.targetLabel}
        bookLabel={data.targetLabel}
        groupNo={data.groupNo}
        groupCount={data.groupCount}
        groupSize={data.groupSize}
        learned={data.learned}
        dueCount={data.dueCount}
        weak={data.weak}
        retention={data.retention}
        retentionDelta={data.retentionDelta}
        totalWords={data.totalWords}
        todayReviewed={data.todayReviewed}
        weeklyCounts={data.weeklyCounts}
        consecutiveWrong={data.consecutiveWrong}
        streak={data.streak}
        autoQuiz={sp.quiz === "1"}
      />
    </div>
  );
}
