import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Globe2 } from "lucide-react";
import { requireUser } from "@/lib/session";
import { shadowingSentences } from "@/lib/data/shadowing";
import { EnglishTabs } from "@/features/english/english-tabs";
import { ShadowingWorkspace } from "@/features/english/shadowing-workspace";

export const metadata: Metadata = { title: "跟读纠音 · 英语" };

export default async function ShadowingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const params = await searchParams;
  const raw = Number(Array.isArray(params.i) ? params.i[0] : params.i);
  const total = shadowingSentences.length;
  const index = Number.isFinite(raw) && raw >= 1 && raw <= total ? Math.floor(raw) : 1;
  const sentence = shadowingSentences.find((s) => s.id === index) ?? shadowingSentences[0];

  return (
    <div className="mx-auto max-w-[1560px] px-5 pb-14 pt-4 md:px-8">
      <Link href="/english/vocabulary" className="inline-flex items-center gap-1.5 text-[13px] text-muted transition hover:text-ink">
        <ArrowLeft className="h-3 w-3" /> 英语 · 跟读纠音
      </Link>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="label-caps">ENGLISH · SHADOWING / 英语 · 跟读纠音</p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <h1 className="font-serif text-[36px] leading-none tracking-[-0.02em] text-ink md:text-[42px]">
              句{String(index).padStart(2, "0")} · {sentence.focus}
            </h1>
            <span className="num pb-1 text-[13.5px] text-muted">
              {index}/{total}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <EnglishTabs active="shadowing" />
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-sage/25 bg-sage/10 px-3 py-1.5 text-[13px] text-sage">
            <Globe2 className="h-3 w-3" /> {sentence.level}
          </span>
          <Link
            href={`/english/shadowing?i=${(index % total) + 1}`}
            className="rounded-pill border border-line bg-white/40 px-4 py-1.5 text-[13px] text-ink-soft transition hover:bg-white/70"
          >
            换一句
          </Link>
        </div>
      </div>

      <div className="mt-4">
        <ShadowingWorkspace sentence={sentence} total={total} index={index} />
      </div>
    </div>
  );
}
