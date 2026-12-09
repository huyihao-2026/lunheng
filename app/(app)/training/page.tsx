import Link from "next/link";
import { AlertCircle, ArrowUpRight, Compass, RotateCcw, Sparkles, Target } from "lucide-react";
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
  let dueCount = 0;
  let weekSessions = 0;
  let totalConcepts = 0;
  let deepTotal = 0;
  let briefTotal = 0;
  let queryError = false;

  try {
    [concepts, progress, dueCount, weekSessions, totalConcepts, deepTotal, briefTotal] = await Promise.all([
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
      prisma.conceptProgress.count({ where: { userId: user.id, nextReviewAt: { lte: new Date() } } }),
      prisma.session.count({
        where: {
          userId: user.id,
          status: "completed",
          startedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      }),
      prisma.concept.count(),
      prisma.concept.count({ where: { depth: "deep" } }),
      prisma.concept.count({ where: { depth: { not: "deep" } } }),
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
  const practiced = progress.filter((p) => p.practiceCount > 0);
  const completed = practiced.length;
  const avgMastery = practiced.length
    ? Math.round(practiced.reduce((s, p) => s + p.mastery, 0) / practiced.length)
    : 0;

  return (
    <div className="pb-16">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading-serif text-[28px] leading-tight md:text-[40px]">把概念，练成自己的话。</h1>
        </div>
        <TrainingTabs active="concept" />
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

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div className="grid gap-0 md:grid-cols-[minmax(0,1fr)_280px]">
              <div className="p-7">
                <h2 className="heading-serif text-[30px] leading-tight">今天不贪多，只练透一个。</h2>
                <p className="mt-3 max-w-xl text-[16px] leading-6 text-ink-soft">
                  读一篇精讲，合上笔记用自己的话复述 3–5 分钟；系统只看停顿、口头禅与结构，不评表演。
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-[14px]">
                  <span className="pill px-3 py-1.5">15 分钟 · 精讲 → 复述 → 自动复盘</span>
                </div>
                <Link href="/practice" className="btn-primary mt-6">
                  <Target className="h-4 w-4" /> 从今日练习开始
                </Link>
              </div>
              <div className="relative hidden place-items-center overflow-hidden border-l border-line bg-gradient-to-br from-accent/[0.05] to-sage/[0.06] md:grid">
                <div className="h-40 w-40 rounded-full border border-accent/15" />
                <div className="absolute h-28 w-28 rounded-full border border-accent/20" />
                <div className="absolute h-16 w-16 rounded-full bg-gradient-to-br from-accent-soft to-accent shadow-soft" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-[16px] text-muted">
                  <span>精讲 · 复述 · 复盘</span>
                  <span className="num">{completed} / {totalConcepts}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="card p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="label-caps">DEEP DIVE / 深度精讲</div>
                <h2 className="mt-1 heading-serif text-[24px]">值得读满 15 分钟的深度精讲</h2>
              </div>
              <span className="text-[16px] text-muted">共 {deepTotal} 篇 · 每篇 1200–1500 字</span>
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
              <div className="label-caps">QUICK CARDS / 概念速览</div>
              <span className="text-[16px] text-muted">共 {briefTotal} 张 · 350–600 字</span>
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

        <aside className="space-y-4">
          <div className="card p-5">
            <div className="label-caps">PROGRESS / 我的训练</div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="num text-[26px] text-ink">{completed}</div>
                <div className="mt-1 text-[16px] text-muted">练过概念</div>
              </div>
              <div>
                <div className="num text-[26px] text-ink">{avgMastery}%</div>
                <div className="mt-1 text-[16px] text-muted">平均掌握</div>
              </div>
              <div>
                <div className="num text-[26px] text-ink">{weekSessions}</div>
                <div className="mt-1 text-[16px] text-muted">本周场次</div>
              </div>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-pill bg-line">
              <div className="h-full rounded-pill bg-accent/80" style={{ width: `${Math.round((completed / Math.max(1, totalConcepts)) * 100)}%` }} />
            </div>
            <p className="mt-2 text-[16px] text-muted">已覆盖 {Math.round((completed / Math.max(1, totalConcepts)) * 100)}% 的概念；不追求刷完，追求讲清。</p>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between">
              <div className="label-caps">REVIEW / 待复习</div>
              <span className="pill px-2 py-1 text-[16px] text-accent-deep">{dueCount} 个到期</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {concepts
                .filter((c) => {
                  const p = progressMap.get(c.id);
                  return p?.nextReviewAt && p.nextReviewAt <= new Date();
                })
                .slice(0, 3)
                .map((c) => (
                  <Link key={c.id} href={`/training/${c.slug}`} className="flex items-center justify-between gap-2 text-[16px] text-ink-soft">
                    <span className="flex items-center gap-2">
                      <RotateCcw className="h-3 w-3 text-accent" /> {c.title}
                    </span>
                    <span className="num text-[16px] text-muted">复习</span>
                  </Link>
                ))}
            </div>
            <Link href="/practice" className="mt-4 flex items-center justify-between rounded-inner border border-line bg-white/40 px-3 py-2.5 text-[16px] text-ink-soft">
              去今日练习 <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="card p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/10 text-sage">
                <Compass className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[16px] font-medium text-ink">随机话题 · 3 分钟</h3>
                <p className="mt-1 text-[16px] leading-5 text-muted">没有准备时间也能说清楚。30 秒列骨架，3 分钟给立场、理由和例子。</p>
                <Link href="/training/topic" className="mt-2 inline-flex items-center gap-1 text-[16px] text-accent-deep">
                  去练一道 <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 text-[16px] leading-5 text-muted">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            无 Key 也能完整训练；有 Key 时由真实模型生成追问与复盘。
          </div>
        </aside>
      </div>
    </div>
  );
}
