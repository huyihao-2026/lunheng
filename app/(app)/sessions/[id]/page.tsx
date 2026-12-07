import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Download,
  Mic,
  Play,
  RefreshCw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { requireUser } from "@/lib/session";
import { getSessionReport } from "@/lib/queries/session";
import { ScoreRing } from "@/components/ui/progress";
import { startConceptSessionForm } from "@/features/practice/actions";
import { startTopicSessionForm } from "@/features/topic/actions";
import { SaveToLibraryButton } from "@/features/session/report-actions";
import { RewriteTabs } from "@/features/session/rewrite-tabs";
import { SimulationReport } from "@/features/simulation/simulation-report";
import { cn, safeParseJson } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "表达复盘" };

function fmtDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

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

const SEVERITY: Record<string, { label: string; dot: string; text: string }> = {
  high: { label: "高", dot: "bg-danger", text: "text-danger" },
  medium: { label: "中", dot: "bg-accent", text: "text-accent-deep" },
  low: { label: "低", dot: "bg-muted-2", text: "text-muted" },
};

const WAVE = [10, 20, 14, 28, 18, 34, 12, 24, 30, 16, 22, 36, 14, 26, 10, 32, 20, 28, 12, 24, 34, 16, 30, 18, 22, 10, 26, 32, 14, 20, 36, 12, 28, 16, 24, 30, 18, 10, 22, 34, 14, 26, 30, 12, 20, 28, 16, 32, 22, 10, 24, 36, 14, 26, 18, 30, 12, 28, 20, 34];

export default async function SessionReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const data = await getSessionReport(user.id, id);
  if (!data) notFound();

  const { session, todayCount, metrics, scores, feedback, note, delta } = data;
  if (feedback.simulation) return <SimulationReport data={data} />;
  const issues = feedback.issues ?? [];
  const rewrites = feedback.rewrite ?? [];
  const overall = session.overall ?? 0;
  const subScores = [
    { label: "清晰度", value: scores.clarity ?? 0 },
    { label: "结构", value: scores.structure ?? 0 },
    { label: "用词准确", value: scores.diction ?? 0 },
    { label: "流畅度", value: scores.fluency ?? 0 },
  ];
  const highSeverity = issues[0];

  return (
    <div className="pb-16">
      <div className="mb-5 flex items-center gap-2 text-[16px] text-muted">
        <span className="label-caps">REVIEW / 表达复盘</span>
      </div>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading-serif text-[28px] leading-tight md:text-[40px]">{session.title ?? "表达复盘"}</h1>
          <p className="num mt-2 text-[16px] text-muted">
            {fmtDate(session.startedAt)} · 时长 {fmtDuration(session.durationSec)} · 今日第 {todayCount} 次
            {session.topic ? ` · 随机话题 ${session.topic.code}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={`/api/sessions/${session.id}/export`} className="btn-secondary gap-2" download>
            <Download className="h-4 w-4" /> 导出
          </a>
          <SaveToLibraryButton sessionId={session.id} alreadySaved={Boolean(note)} />
          {session.conceptId ? (
            <form action={startConceptSessionForm}>
              <input type="hidden" name="conceptId" value={session.conceptId} />
              <button className="btn-primary gap-2" type="submit">
                <RefreshCw className="h-4 w-4" /> 再练一次
              </button>
            </form>
          ) : session.topicId ? (
            <form action={startTopicSessionForm}>
              <input type="hidden" name="topicId" value={session.topicId} />
              <button className="btn-primary gap-2" type="submit">
                <RefreshCw className="h-4 w-4" /> 同题再说一次
              </button>
            </form>
          ) : (
            <Link href="/practice" className="btn-primary">再练一次</Link>
          )}
        </div>
      </div>

      {session.topic ? (
        <section className="card-flat mb-5 flex flex-wrap items-start gap-x-8 gap-y-2 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="rounded-pill bg-accent/10 px-2.5 py-1 text-[16px] text-accent-deep">
              {session.topic.category}
            </span>
            <span className="text-[16px] text-muted">难度 {session.topic.difficulty}</span>
            <span className="num text-[16px] text-muted">NO.{session.topic.code}</span>
          </div>
          <p className="min-w-0 flex-1 text-[16px] leading-6 text-muted">
            <span className="text-ink-soft">要求：</span>
            {session.topic.requirement}
          </p>
        </section>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <div className="grid gap-6 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:p-7">
              <div className="flex items-center gap-4 md:block">
                <ScoreRing value={overall} size={122} stroke={10} label={overall} sub="SCORE" />
                <div className="md:mt-3 md:text-center">
                  <span className="inline-flex items-center gap-1 rounded-pill bg-accent/12 px-3 py-1 text-[16px] font-semibold text-accent-deep">
                    {session.grade ?? "—"}
                  </span>
                  <span className="mt-1 block text-[16px] text-muted">等级</span>
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-pill bg-sage-soft/70 px-2.5 py-1 text-[16px] font-medium text-sage">
                    {feedback.tags?.length ? feedback.tags.join(" · ") : highSeverity?.title ?? "结构清晰"}
                  </span>
                  <span className="rounded-pill border border-line bg-white/40 px-2.5 py-1 text-[16px] text-muted">
                    {feedback.aiProvider === "openai" ? "AI 复盘" : feedback.aiProvider === "mock-fallback" ? "规则回退" : "确定性评测"}
                  </span>
                </div>
                <p className="mt-3 max-w-2xl text-[16px] leading-7 text-ink-soft">{session.summary}</p>
                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
                  {subScores.map((s) => (
                    <div key={s.label}>
                      <div className="num text-[20px] leading-none text-ink">{s.value}</div>
                      <div className="mt-1.5 text-[16px] text-muted">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-white/20 px-6 py-4 md:px-7">
              <div className="flex flex-wrap items-center gap-3 text-[16px] text-muted">
                <span className="label-caps">与上次相比</span>
                <span className={cn("num text-[16px] font-medium", (delta ?? 0) >= 0 ? "text-sage" : "text-danger")}>
                  {delta == null ? "第一次" : `${delta > 0 ? "+" : ""}${delta} 分`}
                </span>
                {previousDeltaText(data, "pauseCount") ? <span>停顿减少 {previousDeltaText(data, "pauseCount")} 次</span> : null}
                {previousDeltaText(data, "fillerCount") ? <span>口头禅减少 {previousDeltaText(data, "fillerCount")} 次</span> : null}
              </div>
              {feedback.inputMode === "text" ? <span className="text-[16px] text-muted">本次为文字输入，停顿按标点估算</span> : null}
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-3">
            <MetricCard
              label="停顿次数"
              value={String(metrics.pauseCount ?? 0)}
              unit="次"
              hint={metrics.pauseWindow && metrics.pauseWindow !== "—" ? `最长 ${metrics.longestPauseSec ?? 0}s · ${metrics.pauseWindow}` : "未检测到明显停顿"}
              badge={(metrics.pausePerMin ?? 0) > 3 ? "偏多" : "正常"}
              tone={(metrics.pausePerMin ?? 0) > 3 ? "danger" : "sage"}
            />
            <MetricCard
              label="高频词"
              value={metrics.topFiller ? `${metrics.topFiller}` : "—"}
              unit={metrics.topFiller ? `×${metrics.fillerBreakdown?.[metrics.topFiller] ?? 0}` : ""}
              hint={
                Object.entries(metrics.fillerBreakdown ?? {})
                  .filter(([k]) => k !== metrics.topFiller)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 2)
                  .map(([k, v]) => `其次「${k}」×${v}`)
                  .join(" · ") || "没有明显口头禅"
              }
              badge={(metrics.fillerCount ?? 0) > 8 ? "偏多" : "正常"}
              tone={(metrics.fillerCount ?? 0) > 8 ? "danger" : "sage"}
            />
            <MetricCard
              label="语速"
              value={String(metrics.speechRate ?? 0)}
              unit="字/分"
              hint={`推荐区间 ${metrics.speechRateRange?.[0] ?? 180}–${metrics.speechRateRange?.[1] ?? 220}`}
              badge={(metrics.speechRate ?? 0) > 230 ? "偏快" : (metrics.speechRate ?? 0) < 150 ? "偏慢" : "合适"}
              tone={(metrics.speechRate ?? 0) > 230 || (metrics.speechRate ?? 0) < 150 ? "danger" : "sage"}
            />
          </div>

          <section className="card p-6 md:p-7">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="label-caps">REWRITE / AI 改进版</div>
                <h2 className="mt-1 heading-serif text-[20px]">保留你的语气，只补结构与去填充词</h2>
              </div>
              <span className="text-[16px] text-muted">模型：{feedback.aiProvider === "openai" ? "DeepSeek 改写" : feedback.model === "deterministic-mock" ? "规则改写（演示）" : feedback.model}</span>
            </div>
            <RewriteTabs pairs={rewrites} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
              <p className="text-[16px] text-muted">只改表达，不替你编观点；所有分数都可以从转写重算。</p>
              <div className="flex gap-2">
                {rewrites[0] ? (
                  <span className="pill px-3 py-1.5 text-[16px] text-sage">
                    <Sparkles className="h-3 w-3" /> 已保留原意
                  </span>
                ) : null}
              </div>
            </div>
          </section>

          {note ? (
            <section className="card p-5">
              <div className="label-caps">NOTE / 本次笔记</div>
              <p className="mt-2 whitespace-pre-wrap text-[16px] leading-7 text-ink-soft">{note.contentMd.slice(0, 600)}</p>
            </section>
          ) : null}
        </div>

        <aside className="space-y-5">
          <section className="card p-5">
            <div className="flex items-center justify-between">
              <div className="label-caps">ISSUES / 问题清单</div>
              <span className="text-[16px] text-muted">{issues.length} 条</span>
            </div>
            <div className="mt-3 divide-y divide-line">
              {issues.length ? (
                issues.map((issue, i) => {
                  const sev = SEVERITY[issue.severity] ?? SEVERITY.low;
                  return (
                    <div key={`${issue.title}-${i}`} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-2.5">
                        <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", sev.dot)} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-[16px] font-medium leading-5 text-ink">{issue.title}</h3>
                            <span className={cn("rounded-pill border border-line px-2 py-0.5 text-[16px]", sev.text)}>{sev.label}</span>
                          </div>
                          <p className="mt-1 text-[16px] leading-5 text-muted">{issue.evidence}</p>
                          <p className="mt-1 text-[16px] leading-5 text-sage">建议：{issue.advice}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-4 text-[16px] text-muted">这次没有发现需要优先处理的问题。</p>
              )}
            </div>
          </section>

          <section className="card bg-gradient-to-br from-accent/[0.16] via-accent/[0.07] to-white/35 p-5">
            <div className="label-caps text-accent-deep">NEXT / 下次只改一件事</div>
            <h2 className="mt-2 heading-serif text-[18px] leading-7">{feedback.nextAction ?? "下次先说结论，再补理由。"}</h2>
            <p className="mt-2 text-[16px] leading-6 text-ink-soft">{feedback.nextActionWhy ?? "一次只改一个动作，才改得动。"}</p>
            {session.conceptId ? (
              <form action={startConceptSessionForm} className="mt-4">
                <input type="hidden" name="conceptId" value={session.conceptId} />
                <button type="submit" className="btn-primary w-full">
                  <RefreshCw className="h-4 w-4" /> 用同一概念再练一次
                </button>
              </form>
            ) : session.topicId ? (
              <form action={startTopicSessionForm} className="mt-4">
                <input type="hidden" name="topicId" value={session.topicId} />
                <button type="submit" className="btn-primary w-full">
                  <RefreshCw className="h-4 w-4" /> 用同一话题再说一次
                </button>
              </form>
            ) : null}
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <div className="label-caps">TRANSCRIPT / 原声回放</div>
              <span className="num text-[16px] text-muted">{fmtDuration(session.durationSec)}</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                disabled
                title="默认不保存录音，因此无法回放；转写全文仍保留。"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white/50 text-muted opacity-60"
              >
                <Play className="h-3.5 w-3.5" />
              </button>
              <div className="flex h-8 flex-1 items-center gap-[2px] overflow-hidden" aria-hidden>
                {WAVE.map((h, i) => (
                  <span key={i} className="w-[2.5px] shrink-0 rounded-pill bg-accent/45" style={{ height: `${h}px` }} />
                ))}
              </div>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-[16px] text-muted">
              <Mic className="h-3 w-3" /> 音频默认不留存 · 仅保留文字
            </p>
            <details className="mt-3 border-t border-line pt-3">
              <summary className="cursor-pointer text-[16px] text-ink-soft">查看完整转写</summary>
              <p className="mt-2 whitespace-pre-wrap text-[16px] leading-6 text-muted">{session.transcript}</p>
            </details>
          </section>

          <section className="card p-4">
            <div className="flex items-start gap-2">
              <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              <p className="text-[16px] leading-5 text-muted">
                这份复盘是训练反馈，不是能力认证。分数来自可解释的确定性指标；模型只负责改写建议。
              </p>
            </div>
          </section>
        </aside>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-white/30 px-5 py-4 text-[16px] text-muted">
        <span className="inline-flex items-center gap-2">
          <TriangleAlert className="h-3.5 w-3.5 text-accent" />
          {feedback.nextAction ? `记住这一件事：${feedback.nextAction}` : "下一次，先给判断，再给理由。"}
        </span>
        <Link href="/practice" className="inline-flex items-center gap-1 text-ink-soft hover:text-ink">
          回到今日练习 <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  unit,
  hint,
  badge,
  tone,
}: {
  label: string;
  value: string;
  unit: string;
  hint: string;
  badge: string;
  tone: "danger" | "sage";
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div className="label-caps">{label}</div>
        <span className={cn("rounded-pill px-2 py-0.5 text-[16px]", tone === "danger" ? "bg-danger/10 text-danger" : "bg-sage-soft/60 text-sage")}>
          {badge}
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="num text-[28px] leading-none text-ink">{value}</span>
        <span className="text-[16px] text-muted">{unit}</span>
      </div>
      <p className="mt-2 text-[16px] leading-5 text-muted">{hint}</p>
    </div>
  );
}

function previousDeltaText(data: Awaited<ReturnType<typeof getSessionReport>>, key: "pauseCount" | "fillerCount") {
  if (!data?.previous) return null;
  const prev = safeParseJson<Record<string, number>>(data.previous.metricsJson, {});
  const current = key === "pauseCount" ? data.metrics.pauseCount : data.metrics.fillerCount;
  if (typeof prev[key] !== "number" || typeof current !== "number") return null;
  const d = prev[key] - current;
  return d > 0 ? String(d) : null;
}
