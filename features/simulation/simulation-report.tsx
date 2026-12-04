import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  MessageSquareQuote,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { SessionReportData } from "@/lib/queries/session";
import type { SimulationFeedback } from "@/lib/simulation/engine";
import { ScoreRing } from "@/components/ui/progress";
import { startSimulationSession } from "@/features/simulation/actions";
import { SaveToLibraryButton } from "@/features/session/report-actions";
import { cn } from "@/lib/utils";

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function fmtDuration(sec: number) {
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

export function SimulationReport({ data }: { data: SessionReportData }) {
  const { session, note, feedback } = data;
  const simulation = feedback.simulation as SimulationFeedback | undefined;
  if (!simulation || !session.scenario) return null;

  const overall = session.overall ?? 0;
  const rounds = simulation.rounds ?? [];
  const issues = feedback.issues ?? [];

  return (
    <div className="pb-16">
      <div className="mb-2 flex items-center gap-2 text-xs text-muted">
        <span className="label-caps">REVIEW / 面试复盘</span>
        <span className="text-line-strong">/</span>
        <span>{session.scenario.title}</span>
      </div>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading-serif text-[34px] leading-tight md:text-[40px]">{session.title ?? "面试复盘"}</h1>
          <p className="num mt-2 text-[12px] text-muted">
            {fmtDate(session.startedAt)} · 时长 {fmtDuration(session.durationSec)} · {rounds.length} 轮问答 · 今日第{" "}
            {data.todayCount} 次
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={`/api/sessions/${session.id}/export`} className="btn-secondary gap-2" download>
            <Download className="h-4 w-4" /> 导出
          </a>
          <SaveToLibraryButton sessionId={session.id} alreadySaved={Boolean(note)} />
          <form action={startSimulationSession}>
            <input type="hidden" name="scenarioId" value={session.scenario.id} />
            <input type="hidden" name="minutes" value="15" />
            <button className="btn-primary gap-2" type="submit">
              <RefreshCw className="h-4 w-4" /> 再面一次
            </button>
          </form>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div className="grid gap-6 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:p-7">
              <div className="flex items-center gap-4 md:block">
                <ScoreRing value={overall} size={122} stroke={10} label={overall} sub="SCORE" />
                <div className="md:mt-3 md:text-center">
                  <span className="inline-flex items-center rounded-pill bg-accent/10 px-3 py-1 text-[12px] font-semibold text-accent-deep">
                    {session.grade ?? "—"}
                  </span>
                  <span className="mt-1 block text-[10px] text-muted">等级</span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-pill bg-sage-soft/70 px-2.5 py-1 text-[10.5px] font-medium text-sage">
                    {feedback.tags?.length ? feedback.tags.join(" · ") : "面试表现"}
                  </span>
                  <span className="rounded-pill border border-line bg-white/40 px-2.5 py-1 text-[10.5px] text-muted">
                    模拟面试 · 确定性评测
                  </span>
                </div>
                <p className="mt-3 max-w-2xl text-[13.5px] leading-7 text-ink-soft">{simulation.recommendation}</p>
                <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                  {simulation.radar.map((item) => (
                    <div key={item.key}>
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="text-muted">{item.label}</span>
                        <span className="num text-[12px] text-ink">{item.value}</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            item.value >= 80 ? "bg-sage" : item.value >= 65 ? "bg-accent" : "bg-danger/80",
                          )}
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-white/20 px-6 py-4 md:px-7">
              <p className="text-[11px] leading-5 text-muted">{simulation.disclaimer}</p>
              <p className="text-[10.5px] text-muted">面试官：{session.scenario.persona.split(/[，,。]/)[0]}</p>
            </div>
          </section>

          <section className="card p-6 md:p-7">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="label-caps">ROUNDS / 逐轮复盘</div>
                <h2 className="mt-1 heading-serif text-[21px]">哪一句被追问，为什么</h2>
              </div>
              <span className="text-[10.5px] text-muted">共 {rounds.length} 轮 · 按回答顺序</span>
            </div>

            <div className="mt-5 space-y-4">
              {rounds.map((round, i) => (
                <article key={`${round.question}-${i}`} className="rounded-[22px] border border-line bg-white/35 p-4">
                  <div className="flex items-start gap-3">
                    <span className="num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink/[0.06] text-[10px] text-ink-soft">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-[15px] leading-6 text-ink">{round.question}</p>
                      <p className="mt-2 border-l-2 border-accent/40 pl-3 text-[12px] leading-6 text-muted">
                        {round.answer}
                      </p>
                      <div className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-1 text-[11px] leading-5">
                        <span className="shrink-0 rounded-pill bg-accent/10 px-2 py-0.5 text-[10px] text-accent-deep">
                          {round.score} 分
                        </span>
                        <span className="text-muted">{round.evidence}</span>
                      </div>
                      <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-5 text-sage">
                        <Sparkles className="mt-0.5 h-3 w-3 shrink-0" />
                        更好的一句：{round.better}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <div className="card p-5">
              <div className="label-caps flex items-center gap-1.5">
                <MessageSquareQuote className="h-3 w-3 text-sage" /> 最好的一次回答
              </div>
              <p className="mt-2 text-[12px] leading-6 text-ink-soft">{simulation.bestQuote || "还没有形成完整回答。"}</p>
            </div>
            <div className="card p-5">
              <div className="label-caps flex items-center gap-1.5">
                <ShieldAlert className="h-3 w-3 text-danger" /> 最需要重练的一次
              </div>
              <p className="mt-2 text-[12px] leading-6 text-ink-soft">{simulation.worstQuote || "还没有形成完整回答。"}</p>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <div className="label-caps">ISSUES / 面试官会扣分的地方</div>
              <span className="text-[10.5px] text-muted">{issues.length} 条</span>
            </div>
            <div className="mt-3 divide-y divide-line">
              {issues.slice(0, 4).map((issue, i) => (
                <div key={`${issue.title}-${i}`} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start gap-2">
                    <span
                      className={cn(
                        "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                        issue.severity === "high" ? "bg-danger" : issue.severity === "medium" ? "bg-accent" : "bg-muted-2",
                      )}
                    />
                    <div>
                      <h3 className="text-[12px] font-medium leading-5 text-ink">{issue.title}</h3>
                      <p className="mt-1 text-[10.5px] leading-5 text-muted">{issue.evidence}</p>
                      <p className="mt-1 text-[10.5px] leading-5 text-sage">建议：{issue.advice}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card bg-gradient-to-br from-accent/[0.16] via-accent/[0.07] to-white/35 p-5">
            <div className="label-caps text-accent-deep">NEXT / 下一轮只改一件事</div>
            <h2 className="mt-2 heading-serif text-[18px] leading-7">{simulation.retryActions[0] ?? "先给结论，再给证据。"}</h2>
            <p className="mt-2 text-[11px] leading-6 text-ink-soft">{simulation.retryActions[1] ?? "一次只改一个动作。"}</p>
            <form action={startSimulationSession} className="mt-4">
              <input type="hidden" name="scenarioId" value={session.scenario.id} />
              <input type="hidden" name="minutes" value="15" />
              <button type="submit" className="btn-primary w-full">
                <RefreshCw className="h-4 w-4" /> 用同一场景再面一次
              </button>
            </form>
          </section>

          <section className="card-flat p-5">
            <div className="label-caps">CLOSING / 面试官最后一句</div>
            <p className="mt-2 text-[12px] leading-6 text-ink-soft">{simulation.closing || "今天的面试到这里。"}</p>
            <Link href="/simulation" className="mt-3 inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink">
              换一个场景 <ArrowRight className="h-3 w-3" />
            </Link>
          </section>

          <section className="card p-5">
            <div className="label-caps">AGENT / 复盘依据</div>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-muted">
              <li>· 面试官按场景 rubric 追问，共 {rounds.length} 轮</li>
              <li>· 逐轮分数来自确定性指标，可复算</li>
              <li>· 不保存录音，仅保留转写文字</li>
            </ul>
          </section>

          <section className="card p-4">
            <div className="flex items-start gap-2">
              <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <p className="text-[10.5px] leading-5 text-muted">
                这是训练反馈，不是招聘结论。真实面试请以岗位要求与面试官判断为准。
              </p>
            </div>
          </section>
        </aside>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-white/30 px-5 py-4 text-[11.5px] text-muted">
        <span className="inline-flex items-center gap-2">
          <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
          下一次，先听完问题，再用一句话给结论。
        </span>
        <Link href="/simulation" className="inline-flex items-center gap-1 text-ink-soft hover:text-ink">
          回到模拟面试 <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
