import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Database, Layers, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { KnowledgeAsk } from "@/features/knowledge/knowledge-ask";
import { Badge } from "@/components/ui/badge";
import { formatRelativeCN, safeParseJson } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const note = await prisma.note.findFirst({
    where: { id, userId: user.id },
    include: { chunks: { orderBy: { order: "asc" } }, concept: true },
  });
  if (!note) notFound();
  const tags = safeParseJson<string[]>(note.tagsJson, []);

  return (
    <div className="space-y-5 pb-8">
      <Link href="/knowledge" className="inline-flex items-center gap-1.5 text-[11px] text-muted transition hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> 返回知识库
      </Link>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <article className="card px-7 py-7 md:px-10 md:py-9">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{note.sourceMode === "import" ? "资料导入" : "练习生成"}</Badge>
            {note.concept ? (
              <Link href={`/knowledge/${note.concept.slug}`} className="pill bg-white/50 px-3 py-1 text-[10.5px]">
                关联：{note.concept.title}
              </Link>
            ) : null}
            <span className="text-[10px] text-muted-2">{formatRelativeCN(note.updatedAt)}更新</span>
          </div>
          <h1 className="mt-4 font-serif text-[30px] font-semibold leading-tight text-ink md:text-[38px]">{note.title}</h1>
          {note.summary ? <p className="mt-3 text-[13px] leading-6 text-muted">{note.summary}</p> : null}
          <div className="mt-6 space-y-4 border-t border-line pt-6">
            {note.contentMd.split(/\n{2,}/).map((para, i) => (
              <p key={i} className="text-[13.5px] leading-7 text-ink-soft/90">{para}</p>
            ))}
          </div>
          {tags.length ? (
            <div className="mt-6 flex flex-wrap gap-1.5 border-t border-line pt-4">
              {tags.map((t) => <span key={t} className="pill bg-white/45 px-2.5 py-1 text-[9.5px] text-muted">#{t}</span>)}
            </div>
          ) : null}
        </article>

        <aside className="space-y-4">
          <section className="card px-5 py-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="label-caps text-ink-soft">ASK / 就这份资料提问</span>
            </div>
            <p className="mt-2 text-[10.5px] leading-5 text-muted">问题会检索你的全部分块，答案带引用。</p>
            <div className="mt-3"><KnowledgeAsk compact /></div>
          </section>

          <section className="card px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">CHUNKS / 检索分块</span>
              <span className="num text-[11px] text-muted">{note.chunks.length}</span>
            </div>
            <div className="mt-3 max-h-[320px] space-y-2 overflow-y-auto pr-1">
              {note.chunks.map((chunk, i) => (
                <div key={chunk.id} className="rounded-xl border border-line bg-white/35 p-3">
                  <div className="flex items-center justify-between text-[9.5px] text-muted-2">
                    <span className="flex items-center gap-1"><Layers className="h-3 w-3" /> 第 {i + 1} 块</span>
                    <span className="num">{chunk.tokenCount} 字 · {chunk.dim}d</span>
                  </div>
                  <p className="mt-1.5 line-clamp-3 text-[10.5px] leading-5 text-ink-soft/80">{chunk.content}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="card px-5 py-5">
            <div className="flex items-center gap-2 text-[11px] text-muted">
              <Database className="h-3.5 w-3.5" /> 本页内容只对你可见
            </div>
            <p className="mt-2 text-[9.5px] leading-5 text-muted-2">
              分块按 300–500 字切分、70 字重叠；演示模式使用 256 维确定性向量，不把笔记发送到第三方。
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
