import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Clock3, RefreshCw, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { TrainingTabs } from "@/components/shell/training-tabs";
import { startTopicSessionForm } from "@/features/topic/actions";
import { TopicWorkspace } from "@/features/topic/topic-workspace";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "随机话题" };

const WAVE = [8, 15, 22, 12, 28, 18, 34, 10, 24, 30, 14, 20, 36, 12, 26, 17, 31, 9, 23, 28, 15, 33, 19, 11, 27, 21, 35, 13, 25, 29];

export default async function TopicPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; code?: string }>;
}) {
  const user = await requireUser();
  const { session: sessionId, code } = await searchParams;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayTopicCount = await prisma.session.count({
    where: { userId: user.id, topicId: { not: null }, startedAt: { gte: startOfDay } },
  });
  const remaining = Math.max(0, 4 - todayTopicCount);

  if (sessionId) {
    const session = await prisma.session.findFirst({
      where: { id: sessionId, userId: user.id },
      include: { topic: true },
    });
    if (!session) notFound();
    if (session.status === "completed") redirect(`/sessions/${session.id}`);
    if (!session.topic) notFound();
    const angles = (() => {
      try {
        const value = JSON.parse(session.topic.anglesJson) as unknown;
        return Array.isArray(value) ? (value as string[]) : [];
      } catch {
        return [];
      }
    })();
    const followUps = (() => {
      try {
        const value = JSON.parse(session.topic.followUpsJson) as unknown;
        return Array.isArray(value) ? (value as string[]) : [];
      } catch {
        return [];
      }
    })();

    return (
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="label-caps">TRAINING / 训练</div>
          <TrainingTabs active="topic" />
        </div>
        <TopicWorkspace
          sessionId={session.id}
          remaining={remaining}
          topic={{
            id: session.topic.id,
            code: session.topic.code,
            title: session.topic.title,
            category: session.topic.category,
            difficulty: session.topic.difficulty,
            background: session.topic.background,
            requirement: session.topic.requirement,
            angles,
            followUps,
          }}
        />
      </div>
    );
  }

  const recent = await prisma.session.findMany({
    where: { userId: user.id, topicId: { not: null } },
    orderBy: { startedAt: "desc" },
    take: 6,
    select: { topicId: true },
  });
  const used = new Set(recent.map((s) => s.topicId).filter(Boolean));
  const all = await prisma.topic.findMany({ orderBy: { code: "asc" } });
  const fresh = all.filter((t) => !used.has(t.id));
  const pool = fresh.length ? fresh : all;
  const daySeed = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", day: "2-digit" }).format(new Date()));
  const isDemo = user.email === "demo@lunheng.app";
  const chosen = code
    ? all.find((t) => t.code === code) ?? pool[0]
    : isDemo
      ? all.find((t) => t.code === "0281") ?? pool[daySeed % Math.max(1, pool.length)]
      : pool[daySeed % Math.max(1, pool.length)];
  if (!chosen) notFound();

  const angles = (() => {
    try {
      const value = JSON.parse(chosen.anglesJson) as unknown;
      return Array.isArray(value) ? (value as string[]) : [];
    } catch {
      return [];
    }
  })();

  return (
    <div className="pb-16">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[16px] text-muted">
            <span className="label-caps">RANDOM TOPIC / 随机话题</span>
            <span className="text-line-strong">/</span>
            <span>训练 · 第二 tab</span>
          </div>
          <h1 className="heading-serif text-[28px] leading-tight md:text-[40px]">3 分钟，说清你的看法</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/training/topic" className="btn-secondary gap-2">
            <RefreshCw className="h-4 w-4" /> 换一题
          </Link>
          <span className="pill px-3 py-2 text-[16px] text-muted">今日剩余 {remaining} 次</span>
        </div>
      </div>

      <div className="mb-4">
        <TrainingTabs active="topic" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <section className="card overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill bg-accent/10 px-2.5 py-1 text-[16px] text-accent-deep">{chosen.category}</span>
                <span className="text-[16px] text-muted">难度 {chosen.difficulty}</span>
                <span className="text-[16px] text-muted">来源 · 本周新题</span>
                <span className="num ml-auto text-[16px] text-muted">NO.{chosen.code}</span>
              </div>
              <div className="label-caps mt-7">TOPIC / 题目</div>
              <h2 className="mt-4 max-w-[14em] font-serif text-[34px] leading-[1.2] tracking-tight md:text-[56px]">{chosen.title}</h2>
              <div className="mt-7 max-w-2xl space-y-1.5 text-[16px] leading-6 text-muted">
                <p>背景：{chosen.background}</p>
                <p>要求：{chosen.requirement}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 border-t border-line px-6 py-4 md:px-8">
              <div>
                <div className="text-[16px] text-muted">准备</div>
                <div className="num mt-0.5 text-[16px]">30 秒</div>
              </div>
              <div className="h-8 w-px bg-line" />
              <div>
                <div className="text-[16px] text-muted">陈述</div>
                <div className="num mt-0.5 text-[16px]">3 分钟</div>
              </div>
              <div className="h-8 w-px bg-line" />
              <div>
                <div className="text-[16px] text-muted">评分维度</div>
                <div className="mt-0.5 text-[16px] text-ink-soft">观点 · 论证 · 例证 · 语言</div>
              </div>
              <form action={startTopicSessionForm} className="ml-auto hidden lg:block">
                <input type="hidden" name="topicId" value={chosen.id} />
                <button className="btn-primary gap-2" type="submit">
                  开始陈述 <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </section>

          <form
            action={startTopicSessionForm}
            className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-card/95 px-4 py-2.5 shadow-[0_-8px_24px_rgb(var(--shadow-rgb)/0.12)] backdrop-blur lg:hidden"
          >
            <input type="hidden" name="topicId" value={chosen.id} />
            <button className="btn-primary h-12 w-full gap-2 text-[16px]" type="submit">
              开始陈述 <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <section className="card p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div className="label-caps">SKELETON / 表达脚手架</div>
              <span className="text-[16px] text-muted">边讲边点亮，不计分</span>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { key: "立场", hint: "先给一句明确判断" },
                { key: "理由一", hint: "最硬的那个理由" },
                { key: "理由二", hint: "换一个角度" },
                { key: "反例 / 让步", hint: "承认边界，更可信" },
              ].map((s) => (
                <div key={s.key} className="rounded-inner border border-line bg-white/35 px-3.5 py-3">
                  <div className="flex items-center gap-1.5 text-[16px] font-medium text-ink-soft">
                    <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
                    {s.key}
                  </div>
                  <div className="mt-1 text-[16px] text-muted">{s.hint}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card overflow-hidden">
            <div className="border-b border-line px-5 py-3">
              <div className="label-caps">STATEMENT / 陈述中</div>
            </div>
            <div className="px-5 py-5">
              <div className="num text-center font-serif text-[64px] leading-none tracking-tight">03:00</div>
              <div className="mt-2 text-center text-[16px] text-muted">开始后计时 · 建议在 02:20 前收尾</div>
              <div className="mt-5 flex h-12 items-end justify-center gap-[3px]">
                {WAVE.map((h, i) => (
                  <span key={i} className="w-[3px] rounded-full bg-accent/25" style={{ height: `${h}px` }} />
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-[16px] text-muted">
                <span>语速 —</span>
                <span>停顿 —</span>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <div className="label-caps">PROMPT / 卡住时看这里</div>
            <ol className="mt-3 space-y-2.5">
              {["先说反方最强的一点，再反驳", "举一个具体到人名 / 场景的例子", "承认一个例外，会显得更可信"].map((p, i) => (
                <li key={p} className="flex items-start gap-2 text-[16px] leading-5 text-ink-soft">
                  <span className="num mt-0.5 text-[16px] text-accent-deep">{String.fromCharCode(65 + i)}</span>
                  {p}
                </li>
              ))}
            </ol>
            {angles[0] ? <p className="mt-4 border-t border-line pt-3 text-[16px] leading-5 text-muted">本题可用角度：{angles.slice(0, 2).join("；")}</p> : null}
          </section>

          <section className="rounded-card border border-sage/20 bg-sage/[0.07] px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[16px] font-medium tracking-[0.08em] text-sage">
              <Sparkles className="h-3 w-3" /> AI 观察
            </div>
            <p className="mt-1.5 text-[16px] leading-5 text-ink-soft">开始说之后，这里会给一条只关于表达的观察。</p>
          </section>

          <button type="button" disabled className="btn-secondary w-full cursor-not-allowed opacity-55">
            开始后可结束评分
          </button>
          <p className="flex items-center justify-center gap-1 text-center text-[16px] text-muted">
            <Clock3 className="h-3 w-3" /> 满 3 分钟自动结束计时；录音不上传、不落盘。
          </p>
        </aside>
      </div>
    </div>
  );
}
