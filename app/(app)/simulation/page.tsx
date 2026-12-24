import { ArrowRight } from "lucide-react";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { scenarioFromRow } from "@/lib/simulation/engine";
import { startSimulationSession } from "@/features/simulation/actions";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/submit-button";

export const metadata = { title: "模拟面试" };

const MODE_LABEL: Record<string, string> = {
  压力: "压力面",
  标准: "标准面",
  温和: "温和面",
};

export default async function SimulationSetupPage() {
  await requireUser();
  const rows = await prisma.scenario.findMany({ orderBy: { createdAt: "asc" } });
  const scenarios = rows.map((row) => ({ row, data: scenarioFromRow(row) }));

  return (
    <div className="pb-16 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-[30px] leading-[1.15] tracking-tight md:text-[44px]">
          模拟面试
        </h1>
      </div>

      <div className="mt-8 space-y-3">
          {scenarios.map(({ row, data }, index) => (
            <Card
              key={row.id}
              className="grid gap-3 p-3.5 transition duration-150 hover:-translate-y-px hover:border-accent/25 hover:shadow-soft md:grid-cols-[56px_minmax(0,1fr)_250px] md:items-center md:gap-6 md:min-h-[172px] md:p-6"
            >
              <div className="flex items-center gap-2.5 md:flex-col md:items-start md:gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-bg-deep/70 font-serif text-[16px] text-ink">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Badge tone={data.mode === "压力" ? "accent" : data.mode === "温和" ? "sage" : "default"}>
                  {MODE_LABEL[data.mode] ?? `${data.mode}面`}
                </Badge>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-serif text-[24px] leading-snug tracking-tight">{row.title}</h2>
                  <span className="text-[16px] text-muted">
                    {data.profile
                      ? `${data.profile.company} · ${data.profile.position}`
                      : `${row.orgStyle} · ${row.role}`}
                  </span>
                </div>
                <p className="mt-2 hidden line-clamp-2 text-[16px] leading-7 text-ink-soft md:block">{row.persona}</p>
                {data.profile ? (
                  <p className="mt-2 line-clamp-2 text-[15px] leading-6 text-muted md:line-clamp-none">
                    候选人：{data.profile.candidate.background} 优势：{data.profile.candidate.strengths.join("、")}；要补：
                    {data.profile.candidate.gaps.join("、")}。
                  </p>
                ) : null}
                <div className="mt-3 hidden flex-wrap gap-1.5 md:flex">
                  {data.questions.slice(0, 3).map((q) => (
                    <span key={q.q} className="rounded-full bg-white/45 px-2.5 py-1 text-[16px] text-muted">
                      {q.q.length > 20 ? `${q.q.slice(0, 20)}…` : q.q}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 md:flex-col md:items-stretch md:justify-center md:gap-3">
                <span className="font-label text-[16px] uppercase tracking-[0.16em] text-muted-2 md:text-right">
                  {data.profile?.rounds ?? data.questions.length} 题 · {data.pressureMoves.length} 次施压
                </span>
                <form action={startSimulationSession}>
                  <input type="hidden" name="scenarioId" value={row.id} />
                  <input type="hidden" name="minutes" value="15" />
                  <SubmitButton
                    pendingText="正在进入…"
                    className="group flex w-full min-h-[42px] items-center justify-between gap-3 rounded-pill border border-line bg-white/55 px-4 py-2.5 text-[16px] text-ink transition hover:-translate-y-px hover:border-accent/40 hover:bg-accent/5 active:scale-[0.99]"
                  >
                    开始这场
                    <ArrowRight className="h-4 w-4 text-accent transition group-hover:translate-x-0.5" />
                  </SubmitButton>
                </form>
              </div>
            </Card>
          ))}
      </div>
    </div>
  );
}
