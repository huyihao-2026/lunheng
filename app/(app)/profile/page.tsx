import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { BADGES, BADGE_TOTAL } from "@/lib/data/badges";
import { updateProfileAction } from "@/features/profile/actions";
import { AccountTabs } from "@/features/profile/account-tabs";
import { AvatarUpload } from "@/features/profile/avatar-upload";
import { ProfileSaveButton } from "@/features/profile/save-button";
import { ProfileToast } from "@/features/profile/profile-toast";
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
  const nextBadge = BADGES.find((b) => !earned.has(b.type));
  const earnedCount = badges.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps">ACCOUNT / 个人资料</p>
          <div className="mt-2 flex flex-wrap items-end gap-3">
            <h1 className="font-serif text-[42px] leading-none tracking-[-0.03em] text-ink">{user.name}</h1>
            <p className="pb-1 text-[16px] text-muted">
              Lv.{user.level} {LEVEL_NAMES[user.level] ?? "表达学徒"} · 加入 {joinedDays} 天
            </p>
          </div>
          <p className="mt-2 text-[16px] text-muted">公开信息会出现在排行榜与好友页；邮箱仅自己可见，学习设置已移到单独页面。</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/profile" className="rounded-pill border border-line bg-white/40 px-5 py-2.5 text-[16px] text-ink-soft transition hover:bg-white/70">
            取消
          </Link>
          <ProfileSaveButton />
        </div>
      </div>

      <ProfileToast saved={sp.saved} error={sp.error} />

      {sp.saved ? (
        <div className="rounded-pill border border-sage/25 bg-sage/10 px-4 py-2 text-[16px] text-sage" role="status">
          资料已保存。
        </div>
      ) : null}
      {sp.error ? (
        <div className="rounded-pill border border-danger/25 bg-danger/10 px-4 py-2 text-[16px] text-danger" role="alert">
          {sp.error === "avatar" ? "头像格式不支持或超过 120KB，请重新选择。" : "有字段不符合要求，请检查后再保存。"}
        </div>
      ) : null}

      <AccountTabs active="profile" />

      <div className="grid gap-5 xl:grid-cols-[336px_minmax(0,1fr)]">
        <div className="space-y-5">
          <section className="card px-6 py-6 text-center">
            <AvatarUpload name={user.name} initialUrl={user.avatarUrl ?? null} />
            <h2 className="mt-4 font-serif text-[22px] text-ink">{user.name}</h2>
            <p className="mt-1 text-[16px] text-muted">
              {user.school ?? "未填写学校"} · {user.major ?? "未填写专业"} · {user.grade ?? "未填写年级"}
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Badge tone="accent">Lv.{user.level} {LEVEL_NAMES[user.level] ?? "表达学徒"}</Badge>
              <Badge tone="sage">连续 {user.streak} 天</Badge>
            </div>
            <div className="mt-5 grid grid-cols-3 divide-x divide-line border-t border-line pt-4">
              <div>
                <p className="num text-[20px] text-ink">{concepts}</p>
                <p className="mt-1 text-[16px] text-muted">概念</p>
              </div>
              <div>
                <p className="num text-[20px] text-ink">{avgScore || "—"}</p>
                <p className="mt-1 text-[16px] text-muted">平均分</p>
              </div>
              <div>
                <p className="num text-[20px] text-ink">{user.streak}</p>
                <p className="mt-1 text-[16px] text-muted">连续天</p>
              </div>
            </div>
          </section>

          <section className="card px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="label-caps">BADGES / 徽章</span>
              <span className="num text-[16px] text-muted">{earnedCount}/{BADGE_TOTAL}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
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
                    <span className="text-[16px]">{badge.name}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-[16px] leading-4 text-muted">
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
              <span className="text-[16px] text-muted">仅自己可见的字段已标注</span>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-[16px] text-muted">昵称</span>
                <input name="name" defaultValue={user.name} maxLength={24} className="input-base" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[16px] text-muted">性别 / 年级</span>
                <div className="grid grid-cols-2 gap-2">
                  <input name="gender" defaultValue={user.gender ?? ""} placeholder="如：女 / 男" className="input-base" />
                  <input name="grade" defaultValue={user.grade ?? ""} placeholder="如：大三" className="input-base" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[16px] text-muted">所在城市</span>
                <input name="city" defaultValue={user.city ?? ""} placeholder="如：广州" className="input-base" />
              </label>
              <label className="block md:col-span-2">
                <span className="mb-1.5 block text-[16px] text-muted">学校 / 专业</span>
                <div className="grid grid-cols-2 gap-2">
                  <input name="school" defaultValue={user.school ?? ""} placeholder="如：中山大学" className="input-base" />
                  <input name="major" defaultValue={user.major ?? ""} placeholder="如：传播学" className="input-base" />
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[16px] text-muted">邮箱（登录 · 仅自己可见）</span>
                <input value={user.email} readOnly disabled className="input-base opacity-60" />
              </label>
            </div>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-[16px] text-muted">一句话简介</span>
              <input name="bio" defaultValue={user.bio ?? ""} maxLength={120} placeholder="一句话介绍你自己" className="input-base" />
            </label>
            <p className="mt-2 text-[16px] text-muted-2">公开 · 会出现在排行榜与好友页</p>
          </form>

        </div>
      </div>
    </div>
  );
}
