import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Check, Download, Lock, LogOut, ShieldCheck } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { BADGES, BADGE_TOTAL } from "@/lib/data/badges";
import { safeParseJson } from "@/lib/utils";
import { updateProfileAction, updateSettingsAction } from "@/features/profile/actions";
import { logoutAction } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "个人资料" };

const LEVEL_NAMES = ["", "初识表达", "能说清楚", "结构学徒", "例子猎手", "追问幸存者", "观点成型", "表达学徒", "论证熟练", "说服者"];

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const [concepts, sessions, badges] = await Promise.all([
    prisma.conceptProgress.count({ where: { userId: user.id } }),
    prisma.session.findMany({ where: { userId: user.id, status: "completed" }, select: { overall: true, durationSec: true, studySec: true } }),
    prisma.badge.findMany({ where: { userId: user.id }, orderBy: { earnedAt: "asc" } }),
  ]);
  const earned = new Set(badges.map((b) => b.type));
  const avgScore = sessions.length
    ? Math.round((sessions.reduce((sum, s) => sum + (s.overall ?? 0), 0) / sessions.length) * 10) / 10
    : 0;
  const joinedDays = Math.max(1, Math.round((Date.now() - user.createdAt.getTime()) / 86400000));
  const settings = safeParseJson<{ reminder?: string; autoReview?: boolean }>(user.settingsJson, {});
  const nextBadge = BADGES.find((b) => !earned.has(b.type));
  const earnedCount = badges.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps">ACCOUNT / 个人资料</p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <h1 className="font-serif text-[42px] leading-none tracking-[-0.03em] text-ink">{user.name}</h1>
            <p className="pb-1 text-[11.5px] text-muted">
              Lv.{user.level} {LEVEL_NAMES[user.level] ?? "表达学徒"} · 加入 {joinedDays} 天
            </p>
          </div>
          <p className="mt-2 text-[10.5px] text-muted">公开信息会出现在排行榜与好友页；邮箱与学习设置仅自己可见。</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/profile" className="rounded-pill border border-line bg-white/40 px-5 py-2.5 text-[11px] text-ink-soft transition hover:bg-white/70">
            取消
          </Link>
          <button type="submit" form="profile-form" className="btn-primary px-5 py-2.5 text-[11px]">
            <Check className="h-3.5 w-3.5" /> 保存修改
          </button>
        </div>
      </div>

      {sp.saved ? (
        <div className="rounded-pill border border-sage/25 bg-sage/10 px-4 py-2 text-[10.5px] text-sage">
          已保存。下次登录会按新的设置生成每日任务。
        </div>
      ) : null}
      {sp.error ? (
        <div className="rounded-pill border border-danger/25 bg-danger/10 px-4 py-2 text-[10.5px] text-danger">
          有字段不符合要求，请检查后再保存。
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[336px_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="card px-6 py-6 text-center">
            <div className="relative mx-auto w-fit">
              <Avatar name={user.name} size={92} className="rounded-[26px]" />
              <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-line bg-card text-muted shadow-soft">
                <Camera className="h-3.5 w-3.5" />
              </span>
            </div>
            <h2 className="mt-4 font-serif text-[22px] text-ink">{user.name}</h2>
            <p className="mt-1 text-[10.5px] text-muted">
              {user.school ?? "未填写学校"} · {user.major ?? "未填写专业"} · {user.grade ?? "未填写年级"}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Badge tone="accent">Lv.{user.level} {LEVEL_NAMES[user.level] ?? "表达学徒"}</Badge>
              <Badge tone="sage">连续 {user.streak} 天</Badge>
            </div>
            <div className="mt-5 grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
              <div>
                <p className="num text-[20px] text-ink">{concepts}</p>
                <p className="mt-1 text-[9px] text-muted">概念</p>
              </div>
              <div>
                <p className="num text-[20px] text-ink">{avgScore || "—"}</p>
                <p className="mt-1 text-[9px] text-muted">平均分</p>
              </div>
              <div>
                <p className="num text-[20px] text-ink">{user.streak}</p>
                <p className="mt-1 text-[9px] text-muted">连续天</p>
              </div>
            </div>
          </section>

          <section className="card px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">BADGES / 徽章</span>
              <span className="num text-[10px] text-muted">{earnedCount}/{BADGE_TOTAL}</span>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {BADGES.slice(0, 8).map((badge) => {
                const Icon = badge.icon;
                const has = earned.has(badge.type);
                return (
                  <div
                    key={badge.type}
                    title={badge.description}
                    className={cn(
                      "flex aspect-square flex-col items-center justify-center gap-1 rounded-inner border",
                      has
                        ? badge.tone === "sage"
                          ? "border-sage/20 bg-sage/10 text-sage"
                          : badge.tone === "gold"
                            ? "border-gold/25 bg-gold/10 text-gold"
                            : "border-accent/20 bg-accent/10 text-accent-deep"
                        : "border-line bg-white/25 text-muted-2",
                    )}
                  >
                    {has ? <Icon className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
                    <span className="text-[8.5px]">{badge.name}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-[9.5px] leading-4 text-muted">
              {nextBadge ? `下一枚 · ${nextBadge.name}` : "已解锁全部展示徽章"}
              <br />
              {nextBadge?.description ?? "继续练下去，会有新的徽章。"}
            </p>
          </section>
        </div>

        <div className="space-y-5">
          <form id="profile-form" action={updateProfileAction} className="card px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">BASIC / 基本信息</span>
              <span className="text-[9.5px] text-muted">仅自己可见的字段已标注</span>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-[10.5px] text-muted">昵称</span>
                <input name="name" defaultValue={user.name} maxLength={24} className="input-base" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[10.5px] text-muted">性别 / 年级</span>
                <div className="grid grid-cols-2 gap-2">
                  <input name="gender" defaultValue={user.gender ?? ""} placeholder="如：女 / 男" className="input-base" />
                  <input name="grade" defaultValue={user.grade ?? ""} placeholder="如：大三" className="input-base" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[10.5px] text-muted">所在城市</span>
                <input name="city" defaultValue={user.city ?? ""} placeholder="如：广州" className="input-base" />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-1.5 block text-[10.5px] text-muted">学校 / 专业</span>
                <div className="grid grid-cols-2 gap-2">
                  <input name="school" defaultValue={user.school ?? ""} placeholder="如：中山大学" className="input-base" />
                  <input name="major" defaultValue={user.major ?? ""} placeholder="如：传播学" className="input-base" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[10.5px] text-muted">邮箱（登录 · 仅自己可见）</span>
                <input value={user.email} readOnly disabled className="input-base opacity-60" />
              </label>
            </div>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[10.5px] text-muted">一句话简介</span>
              <input name="bio" defaultValue={user.bio ?? ""} maxLength={120} placeholder="一句话介绍你自己" className="input-base" />
            </label>
            <p className="mt-2 text-[9px] text-muted-2">公开 · 会出现在排行榜与好友页</p>
          </form>

          <form action={updateSettingsAction} className="card px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">LEARNING / 学习设置</span>
              <span className="text-[9.5px] text-muted">影响每日任务难度</span>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3 xl:grid-cols-5">
              <label>
                <span className="mb-2 block text-[10.5px] text-muted">每日目标时长</span>
                <span className="flex items-center gap-1.5">
                  <input
                    type="number"
                    name="dailyMinutes"
                    min={5}
                    max={120}
                    defaultValue={user.dailyMinutes}
                    className="input-base h-[34px] w-20 px-2 py-0 text-center text-[10.5px]"
                  />
                  <span className="text-[10px] text-muted">分钟</span>
                </span>
              </label>
              <div>
                <p className="mb-2 text-[10.5px] text-muted">英语目标级别</p>
                <div className="flex flex-wrap gap-1.5">
                  {["CET4", "CET6"].map((l) => (
                    <label key={l} className="cursor-pointer">
                      <input type="radio" name="englishTarget" value={l} defaultChecked={(user.englishTarget ?? "CET4") === l} className="peer sr-only" />
                      <span className="block rounded-pill border border-line px-2.5 py-1.5 text-[10px] text-muted transition peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent-deep">
                        {l}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <label>
                <span className="mb-2 block text-[10.5px] text-muted">词书每组词数</span>
                <span className="flex items-center gap-1.5">
                  <input
                    type="number"
                    name="wordGroupSize"
                    min={5}
                    max={50}
                    defaultValue={user.wordGroupSize ?? 20}
                    className="input-base h-[34px] w-20 px-2 py-0 text-center text-[10.5px]"
                  />
                  <span className="text-[10px] text-muted">词</span>
                </span>
              </label>
              <div>
                <p className="mb-2 text-[10.5px] text-muted">概念难度</p>
                <div className="flex flex-wrap gap-1.5">
                  {["入门", "严肃", "学术"].map((d) => (
                    <label key={d} className="cursor-pointer">
                      <input type="radio" name="conceptDifficulty" value={d} defaultChecked={user.conceptDifficulty === d} className="peer sr-only" />
                      <span className="block rounded-pill border border-line px-2.5 py-1.5 text-[10px] text-muted transition peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent-deep">
                        {d}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <label>
                <span className="mb-2 block text-[10.5px] text-muted">提醒时间</span>
                <input
                  type="time"
                  name="reminder"
                  defaultValue={/^\d{2}:\d{2}$/.test(settings.reminder ?? "") ? settings.reminder : "21:00"}
                  className="input-base h-[34px] py-0 text-[10.5px]"
                />
              </label>
            </div>

            <div className="mt-5 grid gap-3 border-t border-line pt-4 md:grid-cols-2">
              {[
                { name: "dailyReminder", label: "每日提醒", desc: "到点推送一次，睡前不补课", checked: settings.reminder !== "off", disabled: false },
                { name: "autoReview", label: "复盘自动生成", desc: "结束后给出逐句改写与一个问题", checked: settings.autoReview !== false, disabled: false },
                { name: "publicLeaderboard", label: "排行榜公开", desc: "关闭后仅在好友页可见", checked: user.publicLeaderboard, disabled: false },
                { name: "audioRetention", label: "录音留存 30 天", desc: "本期默认关闭，只保留文字转写", checked: false, disabled: true },
              ].map((item) => (
                <label key={item.name} className={cn("flex items-center justify-between rounded-inner border border-line bg-white/30 px-4 py-3", item.disabled ? "opacity-60" : "cursor-pointer")}>
                  <span>
                    <span className="block text-[11px] text-ink">{item.label}</span>
                    <span className="mt-0.5 block text-[9px] text-muted">{item.desc}</span>
                  </span>
                  <span className="relative">
                    <input type="checkbox" name={item.name} defaultChecked={item.checked} disabled={item.disabled} className="peer sr-only" />
                    <span className="block h-5 w-9 rounded-pill bg-line transition peer-checked:bg-accent" />
                    <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-4" />
                  </span>
                </label>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <div className="flex flex-wrap items-center gap-4 text-[9.5px] text-muted">
                <Link href="/api/account/export" className="inline-flex items-center gap-1 hover:text-ink">
                  <Download className="h-3 w-3" /> 导出学习记录
                </Link>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> 录音默认不落盘
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button type="submit" className="rounded-pill border border-line bg-white/45 px-3.5 py-1.5 text-[10px] text-ink-soft transition hover:bg-white/70">
                  保存学习设置
                </button>
                <button formAction={logoutAction} className="inline-flex items-center gap-1 text-[9.5px] text-muted hover:text-danger">
                  <LogOut className="h-3 w-3" /> 退出登录
                </button>
              </div>
            </div>
            <p className="mt-2 text-right text-[8.5px] text-muted-2">上次修改 · 刚刚</p>
          </form>
        </div>
      </div>
    </div>
  );
}
