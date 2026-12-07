import Link from "next/link";
import { ArrowUpRight, Clock3, GitBranch, Plus, Search, Upload } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getKnowledgeHome } from "@/lib/queries/knowledge";
import { ConceptGraph } from "@/features/knowledge/concept-graph";
import { KnowledgeAsk } from "@/features/knowledge/knowledge-ask";
import { Badge } from "@/components/ui/badge";
import { DOMAINS } from "@/lib/constants";
import { formatRelativeCN, safeParseJson } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TAGS = ["#民主", "#公平", "#博弈", "#认知偏差", "#论证结构"];

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const user = await requireUser();
  const data = await getKnowledgeHome(user.id, {
    q: typeof sp.q === "string" ? sp.q : "",
    domain: typeof sp.domain === "string" ? sp.domain : "",
    sort: sp.sort === "mastery" ? "mastery" : sp.sort === "recent" ? "recent" : "all",
  });

  const orderedCategories = DOMAINS.map(
    (domain) => [domain, data.categories.find(([d]) => d === domain)?.[1] ?? 0] as const,
  ).filter(([, count]) => count > 0);

  const requestedLimit = typeof sp.limit === "string" ? Number(sp.limit) : 12;
  const limit = Math.min(360, Math.max(12, Number.isFinite(requestedLimit) ? Math.floor(requestedLimit) : 12));
  const visibleConcepts = data.concepts.slice(0, limit);
  const remaining = Math.max(0, data.concepts.length - visibleConcepts.length);

  function hrefWith(next: { domain?: string; sort?: string; limit?: number }) {
    const params = new URLSearchParams();
    if (data.query) params.set("q", data.query);
    const domain = next.domain === undefined ? data.domain : next.domain;
    const sort = next.sort === undefined ? data.sort : next.sort;
    if (domain) params.set("domain", domain);
    if (sort !== "all") params.set("sort", sort);
    if (next.limit && next.limit > 12) params.set("limit", String(next.limit));
    const qs = params.toString();
    return `/knowledge${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="space-y-5 pb-8">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="label-caps text-accent-deep">KNOWLEDGE BASE / 知识库</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-serif text-[38px] font-semibold leading-tight text-ink md:text-[44px]">
              {data.total} 个概念
            </h1>
            <span className="text-[16px] text-muted">已练 {data.practiced} · 平均掌握 {data.avgMastery}%</span>
            <span className="hidden text-[16px] text-muted-2 md:inline">本周新增 {data.weeklyNew} · 待复习 {data.due.length}</span>
          </div>
          <p className="mt-2 text-[16px] text-muted">不是收藏夹。每个概念都要经过「读 → 说 → 复盘」，才算你的。</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form action="/knowledge" className="flex h-10 items-center gap-2 rounded-pill border border-line bg-white/55 px-3.5 focus-within:border-accent/40">
            <Search className="h-3.5 w-3.5 text-muted" />
            <input
              name="q"
              defaultValue={data.query}
              placeholder="搜索概念 / 原话"
              className="w-[180px] bg-transparent text-[16px] text-ink outline-none placeholder:text-muted-2"
            />
            {data.domain ? <input type="hidden" name="domain" value={data.domain} /> : null}
            {data.sort !== "all" ? <input type="hidden" name="sort" value={data.sort} /> : null}
          </form>
          <Link href="/knowledge/import" className="btn-secondary h-10 px-4 text-[16px]">
            <Upload className="h-3.5 w-3.5" /> 导入资料
          </Link>
          <Link href="/knowledge/new" className="btn-primary h-10 px-4 text-[16px]">
            <Plus className="h-3.5 w-3.5" /> 新建概念
          </Link>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[248px_minmax(0,1fr)_300px]">
        <aside className="order-2 space-y-4 xl:order-1">
          <section className="card px-4 py-5">
            <div className="flex items-center justify-between px-2">
              <span className="label-caps">COLLECTION / 分类</span>
              <span className="text-[16px] text-muted-2">{orderedCategories.length}</span>
            </div>
            <nav className="mt-3 space-y-0.5">
              <Link
                href={hrefWith({ domain: "" })}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-[16px] transition ${
                  !data.domain ? "bg-accent/[0.09] font-medium text-ink" : "text-muted hover:bg-white/45 hover:text-ink"
                }`}
              >
                <span>全部概念</span><span className="num text-[16px]">{data.total}</span>
              </Link>
              {orderedCategories.map(([domain, count]) => (
                <Link
                  key={domain}
                  href={hrefWith({ domain })}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-[16px] transition ${
                    data.domain === domain ? "bg-accent/[0.09] font-medium text-ink" : "text-muted hover:bg-white/45 hover:text-ink"
                  }`}
                >
                  <span>{domain}</span><span className="num text-[16px]">{count}</span>
                </Link>
              ))}
            </nav>
          </section>

          <section className="card px-4 py-5">
            <div className="flex items-center justify-between px-2">
              <span className="label-caps">RECENT / 最近添加</span>
              <span className="text-[16px] text-muted-2">{data.recentConcepts.length} 个</span>
            </div>
            <div className="mt-3 space-y-2.5 px-2">
              {data.recentConcepts.map((concept) => (
                <Link key={concept.id} href={`/knowledge/${concept.slug}`} className="block text-[16px] leading-5 text-ink-soft transition hover:text-ink">
                  <span className="line-clamp-1">· {concept.title}</span>
                  <span className="ml-2 text-[16px] text-muted-2">{concept.domain} · 自建</span>
                </Link>
              ))}
              {data.recentConcepts.length === 0 ? (
                <p className="py-1 text-[16px] leading-5 text-muted">还没有自建概念。导入一段自己的笔记，或新建一张概念卡。</p>
              ) : null}
            </div>
          </section>

          <section className="card px-5 py-5">
            <div className="label-caps">TAGS / 常用标签</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TAGS.map((tag) => (
                <span key={tag} className="pill bg-white/45 px-2.5 py-1 text-[16px] text-muted">{tag}</span>
              ))}
            </div>
          </section>
        </aside>

        <div className="order-1 min-w-0 xl:order-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(
                [
                  ["all", "全部"],
                  ["recent", "最近复习"],
                  ["mastery", "按掌握度"],
                ] as const
              ).map(([key, label]) => (
                <Link
                  key={key}
                  href={hrefWith({ sort: key })}
                  className={`pill px-3 py-1.5 text-[16px] transition ${
                    data.sort === key ? "bg-ink text-paper" : "bg-white/40 text-muted hover:text-ink"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
            <span className="text-[16px] text-muted-2">
              共 {data.concepts.length} 个 · 已内化 {data.practiced}
            </span>
          </div>

          {!data.concepts.length ? (
            <div className="card px-6 py-16 text-center">
              <p className="font-serif text-xl text-ink">没有找到这个概念</p>
              <p className="mt-2 text-[16px] text-muted">换一个关键词，或者到「新建概念」把你自己的一条加进来。</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleConcepts.map((concept) => {
                const progress = concept.progress[0];
                const mastery = progress?.mastery ?? 0;
                const domains = safeParseJson<string[]>(concept.domainsJson, [concept.domain]);
                const source = safeParseJson<{ title?: string }[]>(concept.sourcesJson, [])[0]?.title;
                return (
                  <Link
                    key={concept.id}
                    href={`/knowledge/${concept.slug}`}
                    data-testid="concept-row"
                    className="group card-flat grid items-center gap-3 px-5 py-4 transition duration-150 hover:-translate-y-px hover:border-accent/25 hover:shadow-soft active:translate-y-0 md:min-h-[104px] md:grid-cols-[132px_minmax(0,1fr)_150px] md:gap-6 md:px-6"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2 md:flex-col md:items-start md:gap-1.5">
                      <Badge tone="default">{domains[0]}</Badge>
                      <span className="text-[16px] text-muted">
                        <span className="num text-ink">{mastery}%</span> 掌握
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="truncate font-serif text-[21px] font-semibold leading-7 text-ink transition group-hover:text-accent-deep">
                          {concept.title}
                        </h2>
                        {!concept.reviewed ? <Badge tone="accent">自建</Badge> : null}
                      </div>
                      <p className="mt-1 line-clamp-1 text-[16px] leading-6 text-muted">{concept.oneLiner}</p>
                    </div>

                    <div className="flex min-w-0 items-end justify-between gap-3 overflow-hidden md:flex-col md:items-end md:gap-2">
                      <div className="min-w-0 flex-1 text-[16px] text-muted-2 md:w-full md:flex-none md:text-right">
                        <span className="block truncate">
                          {source ? (source.startsWith("《") ? source : `《${source}》`) : concept.reviewed ? "人工编校" : "自建 · 未编校"}
                        </span>
                        <span className="mt-0.5 block">{progress?.practiceCount ? `练过 ${progress.practiceCount} 次` : "未练"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-ink/10 md:w-20">
                          <span className="block h-full rounded-full bg-accent" style={{ width: `${mastery}%` }} />
                        </span>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-2 transition group-hover:text-accent-deep" />
                      </div>
                    </div>
                  </Link>
                );
              })}
              {remaining > 0 ? (
                <div className="pt-2 text-center">
                  <a href={hrefWith({ limit: Math.min(data.concepts.length, limit + 12) })} className="btn-secondary h-11 px-5 text-[16px]">
                    加载更多（还剩 {remaining}）
                  </a>
                </div>
              ) : null}
            </div>
          )}

          <section className="card mt-5 px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="label-caps">RECENT / 最近学习</span>
              <Link href="/sessions" className="flex items-center gap-1 text-[16px] text-muted transition hover:text-ink">
                本周 {data.recent.length} 次 · 平均掌握 {data.avgMastery}% <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-2 divide-y divide-line/70">
              {data.recent.slice(0, 3).map((session) => (
                <Link key={session.id} href={`/sessions/${session.id}`} className="grid grid-cols-[76px_minmax(0,1fr)_auto] items-center gap-3 py-2.5 text-[16px] transition hover:text-ink">
                  <span className="num text-[16px] text-muted">{formatRelativeCN(session.startedAt)}</span>
                  <span className="truncate text-ink-soft">{session.concept?.title ?? session.topic?.title ?? session.title ?? "训练记录"}</span>
                  <span className="num text-[16px] text-accent-deep">{session.overall ?? "—"}</span>
                </Link>
              ))}
              {!data.recent.length ? <p className="py-4 text-[16px] text-muted">还没有完成的训练。</p> : null}
            </div>
          </section>

          <section className="mt-4 rounded-card border border-line bg-white/35 px-5 py-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <SparklesIcon />
                  <span className="font-serif text-[16px] font-semibold text-ink">不确定某个概念？先问你的资料</span>
                </div>
                <p className="mt-1 text-[16px] text-muted">Librarian 只检索你的笔记与 128 张概念卡，回答带引用；空库不会编。</p>
              </div>
            </div>
            <div className="mt-3"><KnowledgeAsk /></div>
          </section>
        </div>

        <aside className="order-3 space-y-4">
          <section className="card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="label-caps">GRAPH / 概念图谱</span>
              <span className="flex items-center gap-1 text-[16px] text-muted">
                <GitBranch className="h-3 w-3" /> {data.practiced > 0 ? "按掌握度" : "尚未生成"}
              </span>
            </div>
            {data.practiced > 0 ? (
              <ConceptGraph />
            ) : (
              <div className="flex min-h-[220px] flex-col items-center justify-center rounded-inner border border-dashed border-line/80 px-5 text-center">
                <GitBranch className="h-6 w-6 text-muted-2" strokeWidth={1.4} />
                <p className="mt-3 font-serif text-[16px] text-ink">图谱从你的练习里长出来</p>
                <p className="mt-1.5 max-w-[200px] text-[16px] leading-5 text-muted">
                  练完第一张概念卡后，这里会以你掌握最好的概念为中心，连起相关概念。
                </p>
              </div>
            )}
          </section>

          <section className="card px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">REVIEW / 待复习</span>
              <span className="num text-[16px] text-accent-deep">{data.due.length} 个到期</span>
            </div>
            <div className="mt-3 space-y-2">
              {data.due.slice(0, 4).map((item) => (
                <Link key={item.id} href={`/knowledge/${item.concept.slug}`} className="flex items-center justify-between rounded-xl px-1 py-1.5 text-[16px] transition hover:bg-white/50">
                  <span className="flex items-center gap-2 text-ink-soft">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {item.concept.title}
                  </span>
                  <span className="text-[16px] text-muted">{item.mastery}%</span>
                </Link>
              ))}
            </div>
            <Link href="/practice" className="btn-primary mt-4 h-10 w-full justify-center text-[16px]">
              <Clock3 className="h-3.5 w-3.5" /> 去今日练习
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function SparklesIcon() {
  return (
    <span className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 text-[16px] text-accent-deep">
      ✦
    </span>
  );
}
