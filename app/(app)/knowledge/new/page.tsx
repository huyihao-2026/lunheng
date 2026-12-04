import Link from "next/link";
import { ArrowLeft, PenLine, ShieldAlert } from "lucide-react";
import { NewConceptForm } from "@/features/knowledge/new-concept-form";

export default function NewConceptPage() {
  return (
    <div className="mx-auto max-w-[1000px] space-y-5 pb-10">
      <Link href="/knowledge" className="inline-flex items-center gap-1.5 text-[11px] text-muted transition hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> 返回知识库
      </Link>

      <header>
        <p className="label-caps text-accent-deep">NEW CONCEPT / 新建概念</p>
        <h1 className="mt-2 font-serif text-[34px] font-semibold text-ink md:text-[42px]">先写下来，再讲清楚。</h1>
        <p className="mt-2 max-w-[620px] text-[12.5px] leading-6 text-muted">
          自建概念用于记录你自己的框架。它会标注「未编校」，不计入 128 个官方概念，也不会被排行加权。
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="card px-6 py-6 md:px-8">
          <div className="mb-5 flex items-center gap-2 border-b border-line pb-4">
            <PenLine className="h-4 w-4 text-accent" />
            <span className="font-serif text-[17px] font-semibold text-ink">概念内容</span>
          </div>
          <NewConceptForm />
        </section>
        <aside className="space-y-4">
          <section className="card px-5 py-5">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-accent-deep" />
              <span className="label-caps">REVIEW / 编校状态</span>
            </div>
            <p className="mt-2 text-[10.5px] leading-5 text-muted">
              官方 128 个概念均标注来源与人工编校说明。自建概念不会冒充官方内容；如需引用，请自己补来源。
            </p>
          </section>
          <section className="card px-5 py-5">
            <div className="label-caps">TIP / 写得好的标志</div>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-ink-soft">
              <li>· 定义里没有「大家都知道」</li>
              <li>· 能举出一个具体到人名或场景的例子</li>
              <li>· 能说出它在什么情况下不成立</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
