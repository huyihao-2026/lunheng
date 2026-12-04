import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Clock3, Mic, Quote, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getConceptDetail } from "@/lib/queries/knowledge";
import { startConceptSessionForm } from "@/features/practice/actions";
import { KnowledgeAsk } from "@/features/knowledge/knowledge-ask";
import { Badge } from "@/components/ui/badge";
import type { ConceptContent, SourceRef } from "@/prisma/seed-data/types";
import { safeParseJson, formatRelativeCN } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ConceptDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await requireUser();
  const data = await getConceptDetail(user.id, slug);
  if (!data) notFound();
  const { concept, content, related } = data;
  const c = content as unknown as ConceptContent;
  const sources = safeParseJson<SourceRef[]>(concept.sourcesJson, []);
  const progress = concept.progress[0];
  const mastery = progress?.mastery ?? 0;

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center gap-2 text-[11px] text-muted">
        <Link href="/knowledge" className="link-quiet">知识库</Link>
        <span className="text-muted-2">›</span>
        <span>{concept.domain}</span>
        <span className="text-muted-2">›</span>
        <span className="text-ink-soft">{concept.title}</span>
      </div>

      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-serif text-[38px] font-semibold leading-tight text-ink md:text-[46px]">{concept.title}</h1>
          <p className="mt-1 font-label text-[11px] uppercase tracking-[0.2em] text-muted">{concept.titleEn}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="default">{concept.domain}</Badge>
          <Badge tone="accent">{concept.difficulty}</Badge>
          <span className="pill bg-white/50 px-3 py-1.5 text-[11px]">
            <Clock3 className="h-3.5 w-3.5" /> 精讲 15 分钟
          </span>
          <form action={startConceptSessionForm}>
            <input type="hidden" name="conceptId" value={concept.id} />
            <button type="submit" className="btn-primary h-10 px-4 text-[12px]">
              <Mic className="h-3.5 w-3.5" /> 开始复述
            </button>
          </form>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <article className="card px-7 py-7 md:px-10 md:py-9">
          <p className="text-[15px] leading-8 text-ink-soft">{c.definition || concept.oneLiner}</p>
          {c.why ? <p className="mt-4 text-[13.5px] leading-7 text-muted">{c.why}</p> : null}

          <div className="mt-8 space-y-7">
            {c.sections?.map((section, i) => (
              <section key={`${section.heading}-${i}`} className="grid gap-4 border-t border-line pt-6 md:grid-cols-[140px_minmax(0,1fr)]">
                <div>
                  <span className="num text-[9px] text-muted-2">0{i + 1}</span>
                  <h2 className="mt-1 font-serif text-[16px] font-semibold leading-6 text-ink">{section.heading}</h2>
                </div>
                <div className="space-y-3">
                  {section.body.map((p, j) => (
                    <p key={j} className="text-[13.5px] leading-7 text-ink-soft/90">{p}</p>
                  ))}
                  {section.list?.length ? (
                    <ul className="space-y-1.5 pl-4">
                      {section.list.map((item) => (
                        <li key={item} className="list-disc text-[12.5px] leading-6 text-ink-soft marker:text-accent">{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  {section.quote ? (
                    <blockquote className="relative rounded-inner border border-accent/15 bg-accent/[0.06] px-5 py-4">
                      <Quote className="absolute right-3 top-3 h-3.5 w-3.5 text-accent/40" />
                      <p className="font-serif text-[13.5px] leading-7 text-ink-soft">「{section.quote.text}」</p>
                      <footer className="mt-2 text-[10px] text-muted">—— {section.quote.from}</footer>
                    </blockquote>
                  ) : null}
                </div>
              </section>
            ))}
          </div>

          {c.example || c.counter ? (
            <div className="mt-8 grid gap-3 md:grid-cols-2">
              {c.example ? (
                <div className="rounded-inner border border-line bg-white/40 p-4">
                  <p className="label-caps">EXAMPLE / 一个例子</p>
                  <p className="mt-2 text-[12.5px] leading-6 text-ink-soft">{c.example}</p>
                </div>
              ) : null}
              {c.counter ? (
                <div className="rounded-inner border border-line bg-white/40 p-4">
                  <p className="label-caps">COUNTER / 一个反例</p>
                  <p className="mt-2 text-[12.5px] leading-6 text-ink-soft">{c.counter}</p>
                </div>
              ) : null}
            </div>
          ) : null}

          {c.misconception ? (
            <div className="mt-3 rounded-inner border border-accent/20 bg-accent/[0.055] p-4">
              <p className="label-caps text-accent-deep">MISCONCEPTION / 常见误解</p>
              <p className="mt-2 text-[12.5px] leading-6 text-ink-soft">{c.misconception}</p>
            </div>
          ) : null}

          {c.sentence ? (
            <div className="mt-5 border-t border-line pt-4">
              <p className="label-caps">ONE SENTENCE / 一句话记住</p>
              <p className="mt-2 font-serif text-[17px] leading-8 text-ink">{c.sentence}</p>
            </div>
          ) : null}

          {related.length ? (
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <span className="text-[10px] text-muted">相关概念</span>
              {related.map((r) => (
                <Link key={r.id} href={`/knowledge/${r.slug}`} className="pill bg-white/50 px-3 py-1 text-[10.5px] transition hover:border-accent/30 hover:text-ink">
                  {r.title}
                </Link>
              ))}
            </div>
          ) : null}
        </article>

        <aside className="space-y-4">
          <section className="card px-5 py-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="label-caps text-ink-soft">ASK / 就这个概念提问</span>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-muted">只检索你的笔记与概念卡。回答带编号引用，可回跳核对。</p>
            <div className="mt-3">
              <KnowledgeAsk compact />
            </div>
          </section>

          <section className="card px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">MASTERY / 掌握度</span>
              <span className="num text-[12px] text-accent-deep">{mastery}%</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
              <div className="h-full rounded-full bg-accent" style={{ width: `${mastery}%` }} />
            </div>
            <div className="mt-3 flex items-center justify-between text-[10.5px] text-muted">
              <span>练过 {progress?.practiceCount ?? 0} 次</span>
              <span>{progress?.nextReviewAt ? `下次复习 ${formatRelativeCN(progress.nextReviewAt)}` : "还未安排复习"}</span>
            </div>
            <form action={startConceptSessionForm} className="mt-4">
              <input type="hidden" name="conceptId" value={concept.id} />
              <button type="submit" className="btn-primary h-10 w-full justify-center text-[12px]">
                <Mic className="h-3.5 w-3.5" /> 开始这 15 分钟
              </button>
            </form>
            <p className="mt-2 text-center text-[9.5px] text-muted-2">精讲 15 分钟 · 复述 3–5 分钟 · 自动复盘</p>
          </section>

          <section className="card px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">NOTES / 我的笔记</span>
              <span className="text-[10px] text-muted">{concept.notes.length} 条</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {concept.notes.map((note) => (
                <Link key={note.id} href={`/knowledge/notes/${note.id}`} className="block rounded-xl border border-line bg-white/35 px-3 py-2 transition hover:border-accent/25">
                  <p className="line-clamp-1 text-[11.5px] font-medium text-ink">{note.title}</p>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-muted">{note.summary || note.contentMd}</p>
                  <p className="mt-1 text-[9px] text-muted-2">{note._count.chunks} 个分块 · {formatRelativeCN(note.updatedAt)}</p>
                </Link>
              ))}
              {!concept.notes.length ? <p className="py-2 text-[11px] leading-5 text-muted">还没有笔记。完成一次复述，系统会把你的话整理成可检索的笔记。</p> : null}
            </div>
          </section>

          <section className="card px-5 py-5">
            <div className="label-caps">SOURCES / 内容来源</div>
            <div className="mt-3 space-y-2">
              {sources.map((s) => (
                <div key={s.title} className="text-[11px] leading-5 text-ink-soft">
                  {s.author ? `${s.author} ` : ""}{s.title.includes("自建") ? s.title : s.title.startsWith("《") ? s.title : `《${s.title}》`}
                  {s.note ? <span className="block text-[10px] text-muted">{s.note}</span> : null}
                </div>
              ))}
            </div>
          </section>

          <div className="flex items-start gap-2 text-[10px] leading-5 text-muted-2">
            <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>概念卡人工编校；不把模型生成内容冒充为教材原文。</span>
            <ArrowRight className="mt-0.5 h-3 w-3 shrink-0" />
          </div>
        </aside>
      </div>
    </div>
  );
}
