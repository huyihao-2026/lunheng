import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Clock3, Layers, Mic, NotebookPen } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { safeParseJson } from "@/lib/utils";
import type { ConceptContent, SourceRef } from "@/prisma/seed-data/types";
import { startConceptSessionForm } from "@/features/practice/actions";
import { TrainingWorkspace } from "@/features/training/training-workspace";
import { coachTip } from "@/lib/ai/coach";

export const dynamic = "force-dynamic";

export default async function ConceptTrainingPage({
  params,
  searchParams,
}: {
  params: Promise<{ conceptId: string }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { conceptId } = await params;
  const { session: sessionId } = await searchParams;
  const user = await requireUser();

  const concept = await prisma.concept.findUnique({ where: { slug: conceptId } });
  if (!concept) notFound();

  const content = safeParseJson<ConceptContent>(concept.contentJson, {
    minutes: 15,
    definition: concept.oneLiner,
    why: "",
    sections: [],
    example: "",
    counter: "",
    misconception: "",
    sentence: "",
    oneExample: "",
    oneCounter: "",
    prompts: [],
    related: [],
  });
  const sources = safeParseJson<SourceRef[]>(concept.sourcesJson, []);

  if (sessionId) {
    const session = await prisma.session.findFirst({
      where: { id: sessionId, userId: user.id },
      include: { notes: true },
    });
    if (!session || session.conceptId !== concept.id) notFound();
    if (session.status === "completed") redirect(`/sessions/${session.id}`);

    const tip = await coachTip(user.id, {
      title: concept.title,
      definition: content.definition || concept.oneLiner,
      fallbackBrief: "先读一遍，合上笔记再讲；卡住时先给结论，再补理由。",
      fallbackExample: content.example || content.oneExample || concept.oneLiner,
      fallbackQuestion: content.prompts[0] ?? "它解决什么问题？举一个例子，再说代价。",
    });

    return (
      <TrainingWorkspace
        coachTip={tip}
        concept={{
          id: concept.id,
          slug: concept.slug,
          title: concept.title,
          titleEn: concept.titleEn,
          domain: concept.domain,
          difficulty: concept.difficulty,
          oneLiner: concept.oneLiner,
          content,
          sources,
          tags: safeParseJson<string[]>(concept.tagsJson, []),
          order: concept.order,
        }}
        sessionId={session.id}
        initialNote={session.notes[0]?.contentMd ?? ""}
        initialStudySec={session.studySec}
        demoMode={process.env.AI_MOCK !== "0"}
        serverAsrEnabled={
          process.env.ASR_PROVIDER === "mock" ||
          (process.env.ASR_PROVIDER === "whisper" && Boolean(process.env.WHISPER_API_KEY))
        }
      />
    );
  }

  return (
    <div className="pb-16">
      <div className="mb-5 flex items-center gap-2 text-[16px] text-muted">
        <Link href="/practice" className="link-quiet">今日</Link>
        <span className="text-muted-2">›</span>
        <span>概念精讲</span>
        <span className="text-muted-2">›</span>
        <span className="text-ink-soft">{concept.title}</span>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_390px]">
        <article className="card p-7 md:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-pill bg-accent/12 px-3 py-1 text-[16px] font-medium text-accent-deep">{concept.domain}</span>
            <span className="pill px-3 py-1 text-[16px]">{concept.difficulty}</span>
            <span className="pill px-3 py-1 text-[16px]">15 分钟精讲</span>
          </div>
          <h1 className="mt-6 heading-serif text-[28px] leading-tight md:text-[46px]">什么是「{concept.title}」</h1>
          <p className="mt-2 font-label text-[16px] uppercase tracking-[0.18em] text-muted">{concept.titleEn}</p>
          <p className="mt-6 max-w-2xl text-[16px] leading-8 text-ink-soft">{concept.oneLiner}</p>
          <p className="mt-4 max-w-2xl text-[16px] leading-7 text-ink-soft">{content.definition}</p>
          {content.sections[0] ? (
            <div className="mt-7 rounded-inner border border-line bg-white/35 p-5">
              <div className="label-caps">本节会讲</div>
              <p className="mt-2 font-serif text-[16px] text-ink">{content.sections[0].heading}</p>
              <p className="mt-2 text-[16px] leading-7 text-ink-soft">{content.sections[0].body[0]}</p>
            </div>
          ) : null}
          <div className="mt-7 flex flex-wrap gap-3">
            <form action={startConceptSessionForm}>
              <input type="hidden" name="conceptId" value={concept.id} />
              <button type="submit" className="btn-primary">
                <Mic className="h-4 w-4" /> 开始这 15 分钟
              </button>
            </form>
            <Link href="/practice" className="btn-secondary">回到今日练习</Link>
          </div>
          <p className="mt-3 text-[16px] text-muted">精讲 15 分钟 → 复述 3–5 分钟 → 自动复盘。中途离开，进度会保留。</p>
        </article>

        <aside className="space-y-4">
          <div className="card p-5">
            <div className="label-caps">ONE SESSION / 这一段怎么用</div>
            {[
              { icon: Clock3, title: "01 精讲 · 15 分钟", body: "读一个严谨概念，不跳读、不倍速。" },
              { icon: Mic, title: "02 复述 · 3–5 分钟", body: "合上笔记，说给一个没听过的人。" },
              { icon: NotebookPen, title: "03 复盘 · 自动", body: "看停顿、口头禅，只改一件事。" },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="mt-4 flex gap-3 border-t border-line pt-4 first:border-none first:pt-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent-deep">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div>
                  <div className="text-[16px] font-medium text-ink">{title}</div>
                  <p className="mt-1 text-[16px] leading-5 text-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="card p-5">
            <div className="label-caps">SOURCES / 内容来源</div>
            <div className="mt-3 space-y-2">
              {sources.map((s) => (
                <div key={s.title} className="text-[16px] leading-6 text-ink-soft">
                  {s.author ? `${s.author} ` : ""}《{s.title}》
                  {s.note ? <span className="block text-[16px] text-muted">{s.note}</span> : null}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-start gap-2 text-[16px] leading-5 text-muted">
            <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            概念卡为人工编校内容，不调用模型生成；演示模式无 Key 也可完整运行。
            <ArrowRight className="mt-0.5 h-3 w-3 shrink-0" />
          </div>
        </aside>
      </div>
    </div>
  );
}
