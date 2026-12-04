import Link from "next/link";
import { ArrowRight, Clock3, MessageSquareText, ShieldCheck, Sparkles } from "lucide-react";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { scenarioFromRow } from "@/lib/simulation/engine";
import { startSimulationSession } from "@/features/simulation/actions";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeCN } from "@/lib/utils";

export const metadata = { title: "模拟面试 · 论衡" };

const MODE_LABEL: Record<string, string> = {
  压力: "压力面",
  标准: "标准面",
  温和: "温和面",
};

export default async function SimulationSetupPage() {
  const user = await requireUser();
  const rows = await prisma.scenario.findMany({ orderBy: { createdAt: "asc" } });
  const scenarios = rows.map((row) => ({ row, data: scenarioFromRow(row) }));
  const last = await prisma.session.findFirst({
    where: { userId: user.id, mode: "simulation", status: "completed" },
    orderBy: { startedAt: "desc" },
    include: { scenario: true },
  });

  return (
    <div className="mx-auto w-full max-w-[1560px] px-5 pb-16 pt-9 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-muted">SIMULATION / 面试模拟</p>
          <h1 className="mt-3 font-serif text-[44px] leading-[1.15] tracking-tight md:text-[52px]">
            把面试，提前经历一遍。
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted">
            不是题库，是追问。面试官会根据你刚才的话继续问，直到你的理由站不住，或者真的站住。
          </p>
        </div>
        <div className="flex items-center gap-2 text-[13px] text-muted">
          <span className="rounded-pill border border-line bg-white/55 px-3 py-1.5">15 分钟 · 6–8 轮</span>
          <span className="rounded-pill border border-line bg-white/55 px-3 py-1.5">结束自动出报告</span>
        </div>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="grid gap-4 md:grid-cols-2">
          {scenarios.map(({ row, data }, index) => (
            <Card key={row.id} className="flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bg-deep/70 font-serif text-[13px] text-ink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Badge tone={data.mode === "压力" ? "accent" : data.mode === "温和" ? "sage" : "default"}>
                    {MODE_LABEL[data.mode] ?? `${data.mode}面`}
                  </Badge>
                </div>
                <span className="font-label text-[10px] uppercase tracking-[0.18em] text-muted-2">
                  {data.questions.length} 题 · {data.pressureMoves.length} 次施压
                </span>
              </div>

              <h2 className="mt-4 font-serif text-[24px] leading-snug">{row.title}</h2>
              <p className="mt-1 text-[13px] text-muted">{row.role} · {row.orgStyle}</p>
              <p className="mt-3 line-clamp-2 text-[13px] leading-6 text-ink-soft">{row.persona}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {data.questions.slice(0, 3).map((q) => (
                  <span key={q.q} className="rounded-full bg-white/55 px-2.5 py-1 text-[11px] text-muted">
                    {q.q.length > 14 ? `${q.q.slice(0, 14)}…` : q.q}
                  </span>
                ))}
              </div>

              <form action={startSimulationSession} className="mt-auto pt-5">
                <input type="hidden" name="scenarioId" value={row.id} />
                <input type="hidden" name="minutes" value="15" />
                <button
                  type="submit"
                  className="group flex w-full items-center justify-between rounded-inner border border-line bg-white/40 px-4 py-3 text-[13px] text-ink transition hover:border-accent/40 hover:bg-accent/5"
                >
                  以这个场景开始
                  <ArrowRight className="h-4 w-4 text-accent transition group-hover:translate-x-0.5" />
                </button>
              </form>
            </Card>
          ))}
        </div>

        <aside className="space-y-4">
          <Card className="p-5">
            <p className="label-caps text-muted">HOW IT WORKS / 怎么练</p>
            <ol className="mt-4 space-y-4 text-[13px] leading-6 text-ink-soft">
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/12 font-mono text-[11px] text-accent-deep">1</span>
                <span>面试官按场景开场，先问一个主问题。</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/12 font-mono text-[11px] text-accent-deep">2</span>
                <span>每轮都从你的回答里抓一个点追问；压力面会打断、质疑数字。</span>
              </li>
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/12 font-mono text-[11px] text-accent-deep">3</span>
                <span>结束生成逐轮报告：雷达、最佳/最差片段、重来的三个动作。</span>
              </li>
            </ol>
            <div className="mt-4 flex items-start gap-2 rounded-inner bg-sage/8 p-3 text-[12px] leading-5 text-sage">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              录音只用于本次转写，不上传、不落盘。没有麦克风可直接文字面试。
            </div>
          </Card>

          <Card className="p-5">
            <p className="label-caps text-muted">LAST / 最近一次</p>
            {last ? (
              <div className="mt-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-serif text-[20px]">{last.title}</p>
                  <span className="font-mono text-[26px] text-accent-deep">{last.overall ?? "—"}</span>
                </div>
                <p className="mt-2 text-[12px] leading-5 text-muted">{last.summary ?? "还没有结论。"}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-2">
                  <span>{formatRelativeCN(last.startedAt)}</span>
                  <Link href={`/sessions/${last.id}`} className="inline-flex items-center gap-1 text-accent-deep hover:underline">
                    看报告 <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-[13px] leading-6 text-muted">
                还没有模拟记录。第一次先选「标准面」，把结构说完整，再挑战压力面。
              </p>
            )}
          </Card>

          <Card className="p-5">
            <p className="label-caps text-muted">DEMO MODE / 演示模式</p>
            <div className="mt-3 space-y-2 text-[12px] leading-5 text-muted">
              <p className="flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-accent" /> 无 Key 时由确定性规则生成追问，可复现、可审计。</p>
              <p className="flex items-center gap-2"><MessageSquareText className="h-3.5 w-3.5 text-sage" /> 有 Key 时由服务端模型生成，密钥不进入浏览器。</p>
              <p className="flex items-center gap-2"><Clock3 className="h-3.5 w-3.5 text-muted" /> 单场建议 15 分钟，最少 3 轮才会生成有效报告。</p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
