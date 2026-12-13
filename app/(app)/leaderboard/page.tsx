import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Flame, Sparkles } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { ScoreRing } from "@/components/ui/progress";
import { requireUser } from "@/lib/session";
import { getLeaderboard, type LeaderboardScope, type LeaderRow } from "@/lib/queries/leaderboard";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "排行榜" };

const SCOPES: { key: LeaderboardScope; label: string }[] = [
  { key: "all", label: "全部用户" },
  { key: "friends", label: "仅好友" },
  { key: "level", label: "同水平" },
];

function Row({ row, compact = false }: { row: LeaderRow; compact?: boolean }) {
  return (
    <div
      className={cn(
        "grid items-center gap-3 rounded-inner px-3 py-1.5 transition",
        compact ? "grid-cols-[36px_1fr_auto] bg-accent/10" : "grid-cols-[36px_1fr_auto]",
        row.isMe ? "ring-1 ring-accent/30" : "hover:bg-white/35",
        row.isDemo && "border-l-2 border-dashed border-accent/25 bg-white/15",
      )}
    >
      <span className={cn("num text-center text-[16px]", row.isMe ? "text-accent-deep" : "text-muted")}>{row.rank ?? "—"}</span>
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={row.name} src={row.avatarUrl} size={30} />
        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-1">
            <span className="truncate text-[16px] text-ink">
              {row.name}
              {row.isMe ? <span className="ml-1.5 text-[16px] text-accent-deep">（你）</span> : null}
            </span>
            {row.isDemo ? (
              <span className="shrink-0 rounded-pill border border-dashed border-accent/30 bg-accent/5 px-1.5 py-0.5 text-[11px] text-accent-deep">
                演示
              </span>
            ) : null}
            {row.badges.slice(0, 2).map((badge) => (
              <span key={badge} className="shrink-0 rounded-pill border border-line bg-white/40 px-1.5 py-0.5 text-[11px] text-muted-2">
                {badge}
              </span>
            ))}
          </div>
          <p className="mt-0.5 truncate text-[16px] text-muted">
            连续 {row.streak} 天{row.school ? ` · ${row.school}` : ""}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="num text-[16px] text-ink">
          {row.weeklyScore.toLocaleString("zh-CN")} <span className="text-[12px] text-muted">分</span>
        </p>
      </div>
    </div>
  );
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const scope = (["all", "friends", "level"] as const).includes(sp.scope as LeaderboardScope)
    ? (sp.scope as LeaderboardScope)
    : "all";
  const data = await getLeaderboard(user.id, scope, user.isDemo);
  const ranked = data.rank !== null;

  return (
    <div className="space-y-5">
      {data.isDemoSeason ? (
        <div className="flex items-start gap-2 rounded-inner border border-accent/25 bg-accent/10 px-4 py-2.5 text-[16px] leading-5 text-accent-deep">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          演示赛季 · 以下 {data.demoCount} 位均为演示学员，数据用于功能展示，不构成真实排名。
        </div>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="label-caps">排行榜</p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <h1 className="font-serif text-[32px] leading-none tracking-[-0.03em] text-ink md:text-[46px]">
              {ranked ? `第 ${data.rank} 名` : "未上榜"}
            </h1>
            <p className="max-w-[440px] pb-1 text-[16px] leading-5 text-muted">
              {ranked ? (
                <>
                  本周 {data.me.weeklyScore} 分
                  {data.total > 1 ? ` · 超过 ${data.percentile}% 的学习者` : ""}
                  {data.gapToPrevious && data.gapToPrevious > 0 ? ` · 距上一位还差 ${data.gapToPrevious} 分` : " · 已在本组第一"}
                </>
              ) : (
                <>完成一次训练后进入排行榜。现在还没有可比较的完成记录。</>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-pill border border-line bg-white/45 p-1">
          {SCOPES.map((s) => (
            <Link
              key={s.key}
              href={`/leaderboard?scope=${s.key}`}
              className={cn(
                "rounded-pill px-3.5 py-1.5 text-[16px] transition",
                data.scope === s.key ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
              )}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_336px]">
        <section className="card self-start px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div className="flex items-center gap-2">
              <span className="label-caps">STRICT / 坚持榜</span>
              <span className="rounded-pill bg-accent/10 px-2 py-0.5 text-[16px] text-accent-deep">本周</span>
            </div>
            <p className="text-[16px] text-muted">按连续天数 × 完成质量加权 · 每日 00:00 更新</p>
          </div>

          <div className="mt-2 space-y-0.5">
            {data.top.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <p className="font-serif text-[18px] text-ink">
                  {data.isDemoSeason ? "演示赛季暂时为空" : "还没有真实学习者，完成一次训练后进入榜单"}
                </p>
                <p className="mx-auto mt-2 max-w-[300px] text-[16px] leading-5 text-muted">
                  真实账号的榜单只显示真实完成记录，演示数据不会混入真实排行。
                </p>
                <Link href="/practice" className="btn-primary mt-4 inline-flex h-9 px-4 text-[16px]">
                  去完成第一次训练 <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              data.top.map((row) => <Row key={row.id} row={row} />)
            )}
            {data.rank !== null && data.rank > 8 ? (
              <div className="flex items-center gap-3 py-3 pl-12 pr-3">
                <span className="h-px flex-1 bg-line" />
                <span className="text-[16px] text-muted">
                  {data.gapToPrevious && data.gapToPrevious > 0 ? `↑ 还差 ${data.gapToPrevious} 分超过上一位` : "已在本组第一"}
                </span>
                <span className="h-px flex-1 bg-line" />
              </div>
            ) : null}
            {data.around
              .filter((row) => row.rank !== null && row.rank > 8)
              .map((row) => (
                <Row key={row.id} row={row} compact={row.isMe} />
              ))}
            {!ranked && data.top.length > 0 ? (
              <div className="mt-3 flex items-center justify-between rounded-inner border border-dashed border-line px-4 py-3 text-[16px] text-muted">
                <span>你还没有完成记录，暂不参与排名</span>
                <Link href="/practice" className="text-accent-deep hover:underline">
                  去练一次
                </Link>
              </div>
            ) : null}
          </div>

          <details className="mt-4 rounded-inner border border-line bg-white/20 px-3 py-2 text-[16px] text-muted">
            <summary className="cursor-pointer text-ink">数据说明</summary>
            <p className="mt-2 leading-5">
              {data.isDemoSeason
                ? `演示赛季使用 ${data.demoCount} 位虚拟学员，分数为功能演示数据，会随每次重置种子数据更新；切换真实账号后不会混入。`
                : "真实账号只显示真实完成记录；演示赛季单独标注，不混入本榜。"}
            </p>
          </details>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[16px] text-muted">
            <span>
              {data.isDemoSeason
                ? `共 ${data.demoCount} 位演示学员 · 你的连续 ${data.streak} 天`
                : `共 ${data.total} 位真实学习者 · 你的连续 ${data.streak} 天`}
            </span>
            <Link href="/practice" className="inline-flex items-center gap-1 text-accent-deep transition hover:underline">
              去练一次，明天往上挪 <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </section>

        <div className="space-y-5">
          <section className="card px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">MY STREAK / 我的连续</span>
              <span className="rounded-pill bg-sage/10 px-2.5 py-1 text-[16px] text-sage">目标 90 天</span>
            </div>
            <div className="mt-4 flex items-center gap-5">
              <ScoreRing value={(data.streak / 90) * 100} label={String(data.streak)} sub="DAYS" size={88} />
              <div className="space-y-1.5 text-[16px] leading-5 text-muted">
                <p>
                  最长记录 <span className="num text-ink">{data.longestStreak}</span> 天
                </p>
                <p>还差 {Math.max(0, data.longestStreak - data.streak)} 天破自己的记录</p>
                <p className="inline-flex items-center gap-1 text-accent-deep">
                  <Flame className="h-3 w-3" /> 今日已学习 {data.todayMinutes} 分钟
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-1.5">
              {data.days.map((day) => (
                <span
                  key={day.date}
                  className={cn(
                    "block h-6 w-full rounded-[6px] border",
                    day.done ? "border-accent/20 bg-accent/80" : "border-line bg-white/35",
                    day.today && "ring-1 ring-accent-deep ring-offset-1 ring-offset-card",
                  )}
                  title={`${day.date}${day.done ? " 已完成" : " 未完成"}`}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[16px] text-muted">
              <span>
                近 21 天 · 完成 {data.monthDone} 天 · 中断 {21 - data.monthDone} 天
              </span>
              <Link href="/practice" className="inline-flex items-center gap-1 text-accent-deep hover:underline">
                去今日练习 <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </section>

          <section className="card px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">COMPARE / 与上周对比</span>
              <span className={cn("num text-[16px]", !data.compare.hasPrevious ? "text-muted" : data.compare.minutesDelta >= 0 ? "text-sage" : "text-danger")}>
                {!data.compare.hasPrevious
                  ? "首周"
                  : `${data.compare.minutesDelta >= 0 ? "+" : ""}${data.compare.minutesDelta}%`}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { label: "训练时长", value: `${data.compare.minutes} 分钟`, delta: `${data.compare.minutesDelta >= 0 ? "+" : ""}${data.compare.minutesDelta}%` },
                { label: "完成次数", value: `${data.compare.sessions} 次`, delta: `${data.compare.sessionsDelta >= 0 ? "+" : ""}${data.compare.sessionsDelta}` },
                { label: "平均得分", value: data.compare.avgScore.toFixed(1), delta: `${data.compare.avgScoreDelta >= 0 ? "+" : ""}${data.compare.avgScoreDelta}` },
                { label: "口头禅 / 分钟", value: String(data.compare.fillerPerMin), delta: `${data.compare.fillerDelta >= 0 ? "+" : ""}${data.compare.fillerDelta}` },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between border-b border-line/70 pb-2.5 last:border-0 last:pb-0">
                  <span className="text-[16px] text-muted">{item.label}</span>
                  <span className="flex items-center gap-3">
                    <span className="num text-[16px] text-ink">{item.value}</span>
                    <span
                      className={cn(
                        "num w-10 text-right text-[16px]",
                        !data.compare.hasPrevious
                          ? "text-muted-2"
                          : item.delta.startsWith("-")
                            ? "text-danger"
                            : "text-sage",
                      )}
                    >
                      {data.compare.hasPrevious ? item.delta : "—"}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-inner bg-sage/10 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[16px] font-medium text-sage">
                <Sparkles className="h-3 w-3" /> AI 观察
              </p>
              {data.observation ? (
                <>
                  <p className="mt-1.5 text-[16px] leading-5 text-ink-soft">{data.observation}</p>
                  <p className="mt-1 text-[16px] leading-4 text-muted">{data.observationAction}</p>
                </>
              ) : (
                <p className="mt-1.5 text-[16px] leading-5 text-muted">完成一次训练后，这里会基于你的真实停顿与口头禅给出观察。</p>
              )}
            </div>
            <p className="mt-2 text-[16px] text-muted-2">坚持不是目的；把「练完 → 复盘 → 再练一次」走完，才计分。</p>
          </section>
        </div>
      </div>
    </div>
  );
}
