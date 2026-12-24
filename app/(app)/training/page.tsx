import Link from "next/link";
import { AlertCircle, ArrowUpRight, Target } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { DOMAINS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { TrainingTabs } from "@/components/shell/training-tabs";

export const dynamic = "force-dynamic";

export default async function TrainingPage({
  searchParams,
}: {
  searchParams: Promise<{ domain?: string }>;
}) {
  const user = await requireUser();
  const { domain } = await searchParams;

  let concepts: Array<{
    id: string;
    slug: string;
    title: string;
    oneLiner: string;
    domain: string;
    difficulty: string;
    depth: string;
    order: number;
  }> = [];
  let progress: Array<{
    conceptId: string;
    mastery: number;
    practiceCount: number;
    nextReviewAt: Date | null;
  }> = [];
  let queryError = false;

  try {
    [concepts, progress] = await Promise.all([
      prisma.concept.findMany({
        where: domain ? { domain } : undefined,
        select: {
          id: true,
          slug: true,
          title: true,
          oneLiner: true,
          domain: true,
          difficulty: true,
          depth: true,
          order: true,
        },
        orderBy: { order: "asc" },
        take: 60,
      }),
      prisma.conceptProgress.findMany({
        where: { userId: user.id },
        select: { conceptId: true, mastery: true, practiceCount: true, nextReviewAt: true },
      }),
    ]);
  } catch (error) {
    queryError = true;
    console.error("[training] query failed", {
      message: error instanceof Error ? error.message : "unknown",
    });
  }

  const progressMap = new Map(progress.map((p) => [p.conceptId, p]));
  const filtered = domain ? concepts.filter((c) => c.domain === domain) : concepts;
  const deep = filtered.filter((c) => c.depth === "deep");
  const brief = filtered.filter((c) => c.depth !== "deep");

  return (
    <div className="pb-16">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h1 className="heading-serif text-[28px] leading-tight md:text-[40px]">概念训练</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/practice" className="btn-secondary h-10 px-4 text-[15px]">
            <Target className="h-4 w-4" /> 今日练习
          </Link>
          <TrainingTabs active="concept" />
        </div>
      </div>

      {queryError ? (
        <div role="alert" className="mb-5 flex items-start gap-3 rounded-inner border border-line bg-card/80 p-4 text-[16px] leading-6 text-ink-soft">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <div>
            <p className="font-medium text-ink">训练数据暂时没有加载完整</p>
            <p className="mt-1 text-muted">练习记录还在，刷新页面或回到今日练习都可以继续。</p>
            <Link href="/training" className="mt-2 inline-flex text-accent-deep underline underline-offset-4">
              重新加载
            </Link>
          </div>
        </div>
      ) : null}

      <div className="mt-6 space-y-5">
          <section className="card p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="heading-serif text-[24px]">深度精讲</h2>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/training"
                className={cn("rounded-pill border px-3 py-1.5 text-[16px] transition", !domain ? "border-ink/15 bg-ink text-paper" : "border-line bg-white/40 text-muted hover:text-ink")}
              >
                全部
              </Link>
              {DOMAINS.map((d) => (
                <Link
                  key={d}
                  href={`/training?domain=${encodeURIComponent(d)}`}
                  className={cn(
                    "rounded-pill border px-3 py-1.5 text-[16px] transition",
                    domain === d ? "border-ink/15 bg-ink text-paper" : "border-line bg-white/40 text-muted hover:text-ink",
                  )}
                >
                  {d}
                </Link>
              ))}
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {deep.slice(0, 8).map((c, i) => {
                const p = progressMap.get(c.id);
                return (
                  <Link
                    key={c.id}
                    href={`/training/${c.slug}`}
                    className={`group rounded-inner border border-line bg-white/35 p-4 transition hover:-translate-y-0.5 hover:bg-white/60 hover:shadow-soft ${i >= 4 ? "hidden md:block" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[16px] text-accent-deep">{c.domain}</span>
                      <span className="num text-[16px] text-muted">NO.{String(c.order).padStart(3, "0")}</span>
                    </div>
                    <h3 className="mt-2 flex items-center gap-1.5 font-serif text-[18px] text-ink">
                      {c.title}
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted opacity-0 transition group-hover:opacity-100" />
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[16px] leading-5 text-muted">{c.oneLiner}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-pill bg-line">
                        <div className="h-full rounded-pill bg-accent/80" style={{ width: `${p?.mastery ?? 0}%` }} />
                      </div>
                      <span className="num text-[16px] text-muted">{p?.mastery ?? 0}%</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="card hidden p-6 md:block">
            <div className="flex items-end justify-between gap-3">
              <h2 className="heading-serif text-[24px]">概念速览</h2>
            </div>
            <div className="mt-4 divide-y divide-line">
              {brief.slice(0, 8).map((c) => (
                <Link key={c.id} href={`/training/${c.slug}`} className="group flex items-center gap-4 py-3">
                  <span className="num w-8 text-[16px] text-muted">#{String(c.order).padStart(3, "0")}</span>
                  <span className="w-24 shrink-0 text-[16px] text-accent-deep">{c.domain}</span>
                  <span className="min-w-0 flex-1 font-serif text-[16px] text-ink transition group-hover:text-accent-deep">{c.title}</span>
                  <span className="hidden max-w-[46%] truncate text-[16px] text-muted md:block">{c.oneLiner}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                </Link>
              ))}
            </div>
          </section>
      </div>
    </div>
  );
}
