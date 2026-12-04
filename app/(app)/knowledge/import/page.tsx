import Link from "next/link";
import { ArrowLeft, FileText, Layers, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { NoteImportForm } from "@/features/knowledge/note-import-form";

export const dynamic = "force-dynamic";

export default async function ImportNotePage() {
  const user = await requireUser();
  const concepts = await prisma.concept.findMany({
    where: { reviewed: true },
    select: { id: true, title: true },
    orderBy: { order: "asc" },
  });
  const chunks = await prisma.noteChunk.count({ where: { note: { userId: user.id } } });

  return (
    <div className="mx-auto max-w-[1100px] space-y-5 pb-10">
      <Link href="/knowledge" className="inline-flex items-center gap-1.5 text-[11px] text-muted transition hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> 返回知识库
      </Link>

      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="label-caps text-accent-deep">IMPORT / 导入资料</p>
          <h1 className="mt-2 font-serif text-[34px] font-semibold text-ink md:text-[42px]">把读过的，变成能用的。</h1>
          <p className="mt-2 max-w-[620px] text-[12.5px] leading-6 text-muted">
            导入后按 300–500 字切块、保留 70 字重叠，并生成本地向量。以后提问时，Librarian 会先检索这些分块，再给带引用的回答。
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-muted">
          <Layers className="h-3.5 w-3.5" /> 当前 {chunks} 个分块
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="card px-6 py-6 md:px-8">
          <div className="mb-5 flex items-center gap-2 border-b border-line pb-4">
            <FileText className="h-4 w-4 text-accent" />
            <span className="font-serif text-[17px] font-semibold text-ink">资料内容</span>
            <span className="ml-auto text-[10px] text-muted-2">支持 Markdown / 纯文本</span>
          </div>
          <NoteImportForm concepts={concepts} />
        </section>

        <aside className="space-y-4">
          <section className="card px-5 py-5">
            <div className="label-caps">HOW / 切块规则</div>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-ink-soft">
              <li>· 300–500 字一块，避免检索颗粒过粗</li>
              <li>· 相邻块保留 70 字重叠，防止答案被切断</li>
              <li>· 每块生成 256 维向量，与关键词混合检索</li>
              <li>· 原文不裁剪，分块只是索引</li>
            </ul>
          </section>
          <section className="card px-5 py-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sage" />
              <span className="label-caps">PRIVACY / 数据边界</span>
            </div>
            <p className="mt-2 text-[10.5px] leading-5 text-muted">
              笔记只存在本地 SQLite。演示模式不调用第三方 embedding；即使配置了 Key，也只发送分块文本，不发送原始录音。
            </p>
          </section>
          <section className="rounded-card border border-accent/20 bg-accent/[0.055] px-5 py-5">
            <p className="text-[11px] leading-5 text-ink-soft">
              想先看看效果？可以问「程序正义和结果公平差在哪」，系统会引用程序正义的定义与你导入的笔记。
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
