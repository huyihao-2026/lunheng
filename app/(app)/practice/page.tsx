import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock3,
  Flame,
  Play,
} from "lucide-react";
import { requireUser } from "@/lib/session";
import { getPracticeHome } from "@/lib/queries/practice";
import { startConceptSessionForm } from "@/features/practice/actions";
import { themeForDomain } from "@/lib/data/themes";
import { safeParseJson } from "@/lib/utils";
import { SubmitButton } from "@/components/ui/submit-button";
import { curateToday } from "@/lib/ai/curator";

type Source = { title?: string; author?: string };

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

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
  const base = await getPracticeHome(user.id);
  const curated = await curateToday(user.id, base.curatorCandidates);
  const data =
    curated.slug && curated.slug !== base.todayConcept?.slug
      ? await getPracticeHome(user.id, curated.slug)
      : base;
  const now = new Date();
  const concept = data.todayConcept;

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

  return (
    <div className="space-y-7 pb-4">
      <header className="flex flex-col gap-5 pt-1 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="label-caps">
            {WEEKDAYS[now.getDay()]} · {String(now.getMonth() + 1).padStart(2, "0")}/
            {String(now.getDate()).padStart(2, "0")}
          </p>
          <h1 className="mt-2.5 font-serif text-[26px] font-semibold leading-[1.3] tracking-[0.005em] text-ink md:text-[34px]">
            {greeting(now)}，{user.name}。<span className="text-muted">今天只练这 15 分钟。</span>
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-[16px] leading-6 text-muted">
            <span className="rounded-pill border border-line px-2 py-0.5 text-[12px]">
              {curated.provider === "openai" ? "AI 选题" : curated.provider === "mock-fallback" ? "规则回退" : "规则选题"}
            </span>
            {curated.reason}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="pill bg-white/60 px-3.5 py-2">
            <Clock3 className="h-3.5 w-3.5" /> 今日目标 {user.dailyMinutes} 分钟
          </span>
          <span className="pill border-accent/20 bg-accent/[0.08] px-3.5 py-2 text-accent-deep">
            <Flame className="h-3.5 w-3.5" /> 连续 {streak} 天
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_356px]">
        <section className="card relative flex flex-col overflow-hidden p-5 md:p-9 lg:p-10 xl:min-h-[600px]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="label-caps text-ink-soft">TODAY&apos;S PRACTICE / 今天这一次</span>
              <span className="rounded-pill border border-accent/25 bg-accent/10 px-2.5 py-1 text-[16px] font-medium text-accent-deep">
                {data.todaySessionId ? (data.todayReportId ? `第 ${Math.max(1, data.completedTrainingCount)} 次` : "进行中") : "今天还没开始"}
              </span>
            </div>
          </div>

          <div className="relative mt-9 flex flex-1 flex-col gap-8">
            <div className="flex flex-col">
              <div className="max-w-[680px]">
                <p className="font-serif text-[20px] font-semibold leading-[1.25] text-ink md:text-[40px]">什么是</p>
                <h2 className="mt-1 font-serif text-[34px] font-semibold leading-[1.08] tracking-[0.01em] text-ink md:text-[62px]">
                  「{concept.title}」
                </h2>
              </div>
              <p className="mt-5 max-w-[680px] text-[16px] leading-7 text-ink-soft/90">{concept.oneLiner}</p>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="pill bg-white/55">{concept.domain}</span>
                {firstSource?.title ? (
                  <span className="pill hidden max-w-[230px] bg-white/45 sm:inline-flex">
                    <span className="block max-w-[210px] truncate">{firstSource.title}</span>
                  </span>
                ) : null}
                <span className="pill bg-white/45">15 分钟精讲</span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <form action={startConceptSessionForm} className="w-full sm:w-auto">
                  <input type="hidden" name="conceptId" value={concept.id} />
                  <SubmitButton pendingText="正在准备…" className="btn-primary h-12 w-full px-6 text-[16px] sm:w-auto">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-white/20">
                      <Play className="h-3 w-3 fill-current" />
                    </span>
                    开始这 15 分钟
                  </SubmitButton>
                </form>
                <Link href={`/training/${concept.slug}`} className="btn-secondary h-12 w-full px-6 text-[16px] sm:w-auto">
                  <BookOpen className="h-4 w-4" /> 先看提纲
                </Link>
              </div>

              <div className="mt-8 max-w-[680px] border-t border-line pt-6">
                <p className="label-caps">今天要回答</p>
                <p className="mt-3 font-serif text-[17px] leading-8 text-ink-soft">
                  {safeParseJson<{ prompts?: string[] }>(concept.contentJson, {}).prompts?.[0] ??
                    `用自己的话解释「${concept.title}」，并举一个生活里的例子。`}
                </p>
              </div>

              <div className="mt-7 max-w-[680px] rounded-inner border-y border-r border-line/75 border-l-[3px] border-l-accent bg-white/45 px-5 py-4">
                <p className="label-caps text-accent-deep">COACH&apos;S NOTE / 今日提醒</p>
                <p className="mt-2 text-[16px] leading-7 text-ink-soft">
                  {!data.todaySessionId
                    ? "先读一遍，合上笔记再讲；卡住时先给结论，再补理由。"
                    : !data.todayReportId
                      ? "先给判断，再补理由；不需要逐字背定义。"
                      : "下次只改一件事：先给结论，再举一个具体例子。"}
                </p>
                <details className="group mt-3">
                  <summary className="cursor-pointer list-none text-[16px] text-muted transition hover:text-ink [&::-webkit-details-marker]:hidden">
                    三条练习原则 <span className="inline-block transition group-open:rotate-45">＋</span>
                  </summary>
                  <ul className="mt-3 space-y-2 text-[16px] leading-6 text-muted">
                    <li>读的时候不跳读，遇到不熟的例子先停一下。</li>
                    <li>讲的时候不写稿，卡住的地方就是下次要补的地方。</li>
                    <li>复盘只改一件事，改完再练一遍。</li>
                  </ul>
                </details>
              </div>
            </div>
          </div>

          <div className="mt-9 border-t border-line pt-5">
            <div className="flex items-center justify-between">
              <span className="label-caps text-ink-soft">ONE SESSION / 15 分钟怎么用</span>
              <span className="hidden text-[16px] text-muted sm:block">精讲 15 分钟 · 复述 3–5 分钟 · 结束后自动生成复盘</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4 md:gap-8">
              {[
                { n: "15", unit: "分钟", title: "精讲", desc: "读一个严谨概念，不跳读，不倍速" },
                { n: "3–5", unit: "分钟", title: "复述", desc: "合上笔记，说给自己听" },
                { n: "自动", unit: "复盘", title: "复盘", desc: "看停顿、口头禅与逐句改写" },
              ].map((item, i) => (
                <div key={item.title} className="flex gap-3">
                  <span className="num mt-0.5 text-[16px] text-muted-2">0{i + 1}</span>
                  <div>
                    <p className="font-serif text-[19px] leading-none text-ink">
                      {item.n}
                      <span className="ml-1 font-sans text-[16px] text-muted">{item.unit}</span>
                    </p>
                    <p className="mt-1.5 text-[16px] font-medium text-ink-soft">{item.title}</p>
                    <p className="mt-1 hidden text-[16px] leading-4 text-muted md:block">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="card hidden p-6 md:block">
            <div className="flex items-center justify-between">
              <span className="label-caps">THEME / 本周主题</span>
              <span className="text-[16px] text-muted">第 {Math.max(1, data.weekDone)} / 7 个</span>
            </div>
            <h3 className="mt-4 font-serif text-[25px] font-semibold text-ink">{theme.title}</h3>
            <p className="mt-2 text-[16px] leading-6 text-muted">{theme.question}</p>
            <div className="mt-7 flex items-center justify-between text-[16px] text-muted">
              <span>已完成 {data.weekDone} 个</span>
              <span className="num text-accent-deep">{progress}%</span>
            </div>
            <div className="mt-2.5 flex gap-1.5">
              {Array.from({ length: 7 }).map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < data.weekDone ? "bg-accent" : "bg-ink/10"}`} />
              ))}
            </div>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <span className="label-caps">STREAK / 连续打卡</span>
              <span className="text-[16px] text-muted">
                本月 {data.monthDone} / {data.daysInMonth}
              </span>
            </div>
            <div className="mt-4 flex items-end gap-3">
              <span className="num text-[46px] font-semibold leading-none tracking-[-0.04em] text-ink">{streak}</span>
              <div className="pb-1">
                <p className="text-[16px] text-ink-soft">天</p>
                <p className="mt-0.5 text-[16px] text-muted">最长记录 {longest} 天</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-7 gap-1.5">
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
                    {d.done ? <Check className="h-3.5 w-3.5" /> : <span className="text-[16px]">—</span>}
                  </div>
                  <span className="text-[16px] text-muted">{d.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card hidden p-6 md:block">
            <div className="flex items-center justify-between">
              <span className="label-caps">EXPRESSION / 近 7 天</span>
              <span className="flex items-center gap-0.5 text-[16px] text-sage">
                {trendUp === null ? (
                  <span className="text-muted">暂无趋势</span>
                ) : (
                  <>
                    <ArrowUpRight className="h-3 w-3" /> {Math.max(0, trendUp)}%
                  </>
                )}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div>
                <p className="text-[16px] text-muted">结构分</p>
                <p className="num mt-1.5 text-[26px] font-medium leading-none text-ink">{data.expression.structure || "—"}</p>
              </div>
              <div>
                <p className="text-[16px] text-muted">停顿 / 分钟</p>
                <p className="num mt-1.5 text-[26px] font-medium leading-none text-ink">{data.expression.pause || "—"}</p>
              </div>
              <div>
                <p className="text-[16px] text-muted">口头禅</p>
                <p className="num mt-1.5 text-[26px] font-medium leading-none text-ink">{data.expression.filler || "—"}</p>
              </div>
            </div>
            <div className="mt-4">
              <Sparkline values={trend} />
            </div>
            {data.todayReportId ? (
              <Link
                href={`/sessions/${data.todayReportId}`}
                className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[16px] text-muted transition hover:text-ink"
              >
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" /> 今天已练过，回看复盘
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </section>
        </aside>
      </div>
    </div>
  );
}
