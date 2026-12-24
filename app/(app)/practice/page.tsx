import Link from "next/link";
import { after } from "next/server";
import { ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, Clock3, Flame, Play } from "lucide-react";
import { requireUser } from "@/lib/session";
import { getPracticeHome } from "@/lib/queries/practice";
import { startConceptSessionForm } from "@/features/practice/actions";
import { themeForDomain } from "@/lib/data/themes";
import { safeParseJson } from "@/lib/utils";
import { SubmitButton } from "@/components/ui/submit-button";
import { curateToday } from "@/lib/ai/curator";
import { isAiConfigured } from "@/lib/ai/provider";

type Source = { title?: string; author?: string };

function greeting(date: Date) {
  const h = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Shanghai", hour: "2-digit", hour12: false }).format(date),
  );
  if (h < 6) return "夜深了";
  if (h < 11) return "上午好";
  if (h < 14) return "中午好";
  if (h < 18) return "下午好";
  return "晚上好";
}

function dateLabel(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", month: "long", day: "numeric", weekday: "long" }).format(date);
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return <div className="h-[42px] rounded-xl bg-ink/[0.035]" />;
  }
  const min = Math.min(...values) - 4;
  const max = Math.max(...values) + 4;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * 300;
    const y = 40 - ((v - min) / Math.max(1, max - min)) * 34;
    return [x, y] as const;
  });
  const line = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `0,44 ${line} 300,44`;
  return (
    <svg viewBox="0 0 300 44" className="h-[42px] w-full" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "rgb(var(--accent-rgb))", stopOpacity: 0.22 }} />
          <stop offset="100%" style={{ stopColor: "rgb(var(--accent-rgb))", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#spark-fill)" />
      <polyline points={line} fill="none" style={{ stroke: "rgb(var(--accent-rgb))" }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={points[points.length - 1]?.[0]} cy={points[points.length - 1]?.[1]} r="2.6" style={{ fill: "rgb(var(--accent-rgb))" }} />
    </svg>
  );
}

export default async function PracticePage() {
  const user = await requireUser();
  const data = await getPracticeHome(user.id);
  const curated = data.candidateConcepts.length > 1 && isAiConfigured()
    ? await curateToday(user.id, data.curatorCandidates, after)
    : null;
  const now = new Date();
  const concept = (curated?.provider === "openai" && data.candidateConcepts.find((c) => c.slug === curated.slug)) || data.todayConcept;

  if (!concept) {
    return (
      <div className="card mx-auto mt-16 max-w-xl p-10 text-center">
        <h1 className="heading-serif text-2xl">今天的练习还没准备好</h1>
        <p className="mt-3 text-sm leading-7 text-muted">内容库正在初始化。请稍后刷新，或先到知识库看看。</p>
        <Link href="/knowledge" className="btn-primary mt-6">
          去知识库 <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const sources = safeParseJson<Source[]>(concept.sourcesJson, []);
  const firstSource = sources[0];
  const theme = themeForDomain(concept.domain);
  const streak = data.streak?.streak ?? user.streak;
  const longest = data.streak?.longestStreak ?? user.longestStreak;
  const progress = Math.round((data.weekDone / 7) * 100);
  const trend = data.expression.trend.map((t) => t.score).filter((n) => n > 0);
  const trendUp = trend.length >= 2 ? Math.round(((trend[trend.length - 1]! - trend[0]!) / Math.max(1, trend[0]!)) * 100) : null;
  const status = data.todaySessionId ? (data.todayReportId ? "今天已完成" : "进行中") : "今天还没开始";
  const coachLine = !data.todaySessionId
    ? "先读一遍，合上笔记再讲；卡住时先给结论，再补理由。"
    : !data.todayReportId
      ? "先给判断，再补理由；不需要逐字背定义。"
      : "下次只改一件事：先给结论，再举一个具体例子。";
  const prompt =
    safeParseJson<{ prompts?: string[] }>(concept.contentJson, {}).prompts?.[0] ??
    `用自己的话解释「${concept.title}」，并举一个生活里的例子。`;

  return (
    <div className="mx-auto max-w-[1080px] space-y-5 pb-10">
      <header className="pt-2">
        <h1 className="font-serif text-[26px] font-semibold leading-[1.3] tracking-[0.005em] text-ink md:text-[34px]">
          {greeting(now)}，{user.name}。
        </h1>
        <p className="mt-2 text-[15px] leading-6 text-muted">
          {dateLabel(now)} · 今天只练一个概念：读 {user.dailyMinutes} 分钟，复述 3–5 分钟，结束自动复盘。
        </p>
      </header>

      <section className="card relative overflow-hidden p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label-caps">今天的概念</p>
          <span className="rounded-pill border border-accent/25 bg-accent/10 px-2.5 py-1 text-[13px] font-medium text-accent-deep">
            {status}
          </span>
        </div>

        <h2 className="mt-6 font-serif text-[30px] font-semibold leading-[1.15] tracking-[0.01em] text-ink md:text-[46px]">
          「{concept.title}」
        </h2>
        <p className="mt-4 max-w-[680px] text-[16px] leading-7 text-ink-soft/90">{concept.oneLiner}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="pill bg-white/55">{concept.domain}</span>
          {firstSource?.title ? (
            <span className="pill max-w-[240px] bg-white/45">
              <span className="block max-w-[220px] truncate">{firstSource.title}</span>
            </span>
          ) : null}
          <span className="pill bg-white/45">约 {user.dailyMinutes} 分钟</span>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <form action={startConceptSessionForm} className="w-full sm:w-auto">
            <input type="hidden" name="conceptId" value={concept.id} />
            <SubmitButton pendingText="正在准备…" className="btn-primary h-12 w-full px-7 text-[16px] sm:w-auto">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-white/20">
                <Play className="h-3 w-3 fill-current" />
              </span>
              开始这 {user.dailyMinutes} 分钟
            </SubmitButton>
          </form>
          <Link href={`/training/${concept.slug}`} className="btn-secondary h-12 px-5 text-[16px]">
            <BookOpen className="h-4 w-4" /> 先看提纲
          </Link>
          {data.todayReportId ? (
            <Link
              href={`/sessions/${data.todayReportId}`}
              className="inline-flex h-12 items-center gap-1.5 px-2 text-[15px] text-accent-deep underline underline-offset-4"
            >
              <CalendarDays className="h-4 w-4" /> 回看今天的复盘
            </Link>
          ) : null}
        </div>

        <div className="mt-8 border-t border-line pt-5">
          <p className="label-caps">今天要回答</p>
          <p className="mt-2 max-w-[680px] font-serif text-[17px] leading-8 text-ink-soft">{prompt}</p>
          <p className="mt-3 max-w-[680px] text-[14px] leading-6 text-muted">教练提示：{coachLine}</p>
          <details className="group mt-2">
            <summary className="cursor-pointer list-none text-[14px] text-muted transition hover:text-ink [&::-webkit-details-marker]:hidden">
              三条练习原则 <span className="inline-block transition group-open:rotate-45">＋</span>
            </summary>
            <ul className="mt-2 space-y-1.5 text-[14px] leading-6 text-muted">
              <li>读的时候不跳读，遇到不熟的例子先停一下。</li>
              <li>讲的时候不写稿，卡住的地方就是下次要补的地方。</li>
              <li>复盘只改一件事，改完再练一遍。</li>
            </ul>
          </details>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center justify-between gap-3 px-4 py-3.5">
          <span className="flex items-center gap-2 text-[14px] text-muted">
            <Flame className="h-4 w-4 text-accent" /> 连续
          </span>
          <span className="num text-[22px] font-medium leading-none text-ink">
            {streak} <span className="text-[13px] font-normal text-muted">天</span>
          </span>
        </div>
        <div className="card flex items-center justify-between gap-3 px-4 py-3.5">
          <span className="flex items-center gap-2 text-[14px] text-muted">
            <Clock3 className="h-4 w-4 text-accent" /> 今日目标
          </span>
          <span className="num text-[22px] font-medium leading-none text-ink">
            {user.dailyMinutes} <span className="text-[13px] font-normal text-muted">分钟</span>
          </span>
        </div>
        <div className="card flex items-center justify-between gap-3 px-4 py-3.5">
          <span className="flex items-center gap-2 text-[14px] text-muted">
            <Check className="h-4 w-4 text-accent" /> 本周完成
          </span>
          <span className="num text-[22px] font-medium leading-none text-ink">
            {data.weekDone} <span className="text-[13px] font-normal text-muted">/ 7 个</span>
          </span>
        </div>
      </div>

      <details className="card p-5">
        <summary className="label-caps cursor-pointer select-none">本周主题 · 打卡与表达（点开看细节）</summary>
        <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <h3 className="font-serif text-[22px] font-semibold text-ink">{theme.title}</h3>
            <p className="mt-2 text-[15px] leading-6 text-muted">{theme.question}</p>
            <div className="mt-4 flex items-center justify-between text-[14px] text-muted">
              <span>已完成 {data.weekDone} 个</span>
              <span className="num text-accent-deep">{progress}%</span>
            </div>
            <div className="mt-2 flex gap-1.5">
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < data.weekDone ? "bg-accent" : "bg-ink/10"}`} />
              ))}
            </div>

            <div className="mt-6 flex items-baseline justify-between">
              <span className="text-[14px] text-muted">连续 {streak} 天 · 最长 {longest} 天</span>
              <span className="text-[13px] text-muted">本月 {data.monthDone} / {data.daysInMonth}</span>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-1.5">
              {data.sevenDays.map((d) => (
                <div key={d.key} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`grid h-8 w-full place-items-center rounded-[10px] border ${
                      d.done
                        ? "border-accent/20 bg-accent/[0.09] text-accent-deep"
                        : d.future
                          ? "border-dashed border-line bg-transparent text-muted-2/50"
                          : "border-line bg-white/40 text-muted-2"
                    }`}
                  >
                    {d.done ? <Check className="h-3.5 w-3.5" /> : <span className="text-[13px]">—</span>}
                  </div>
                  <span className="text-[13px] text-muted">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[14px] text-muted">近 7 天表达</span>
              <span className="flex items-center gap-0.5 text-[13px] text-sage">
                {trendUp === null ? <span className="text-muted">暂无趋势</span> : <><ArrowUpRight className="h-3 w-3" /> {Math.max(0, trendUp)}%</>}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[13px] text-muted">结构分</p>
                <p className="num mt-1 text-[22px] font-medium leading-none text-ink">{data.expression.structure || "—"}</p>
              </div>
              <div>
                <p className="text-[13px] text-muted">停顿 / 分钟</p>
                <p className="num mt-1 text-[22px] font-medium leading-none text-ink">{data.expression.pause || "—"}</p>
              </div>
              <div>
                <p className="text-[13px] text-muted">口头禅</p>
                <p className="num mt-1 text-[22px] font-medium leading-none text-ink">{data.expression.filler || "—"}</p>
              </div>
            </div>
            <div className="mt-3">
              <Sparkline values={trend} />
            </div>
            {data.todayReportId ? (
              <Link
                href={`/sessions/${data.todayReportId}`}
                className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[14px] text-muted transition hover:text-ink"
              >
                <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> 今天已练过，回看复盘</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>
        </div>
      </details>
    </div>
  );
}
