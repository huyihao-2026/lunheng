import type { Metadata } from "next";
import { Download, LogOut, ShieldCheck } from "lucide-react";
import { AccountTabs } from "@/features/profile/account-tabs";
import { SettingsNotice } from "@/features/profile/settings-notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { logoutAction } from "@/features/auth/actions";
import { updateSettingsAction } from "@/features/profile/actions";
import { requireUser } from "@/lib/session";
import { isAiConfigured } from "@/lib/ai/provider";
import { safeParseJson } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "学习设置" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const settings = safeParseJson<{ reminder?: string; autoReview?: boolean }>(user.settingsJson, {});
  const reminder = /^\d{2}:\d{2}$/.test(settings.reminder ?? "") ? settings.reminder : "21:00";
  const aiReady = isAiConfigured();

  return (
    <div className="space-y-5 pb-40 md:pb-0">
      <div>
        <p className="label-caps">ACCOUNT / 学习设置</p>
        <h1 className="mt-2 font-serif text-[28px] leading-[1.15] tracking-[-0.03em] text-ink md:text-[42px]">学习设置</h1>
        <p className="mt-3 max-w-[620px] text-[16px] leading-7 text-muted">
          这些设置会影响每天的任务难度和提醒。个人资料与公开信息在另一个页面。
        </p>
      </div>

      <AccountTabs active="settings" />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-inner border border-line bg-white/35 px-4 py-3">
        <div>
          <p className="text-[16px] font-medium text-ink">AI 复盘与追问</p>
          <p className="mt-0.5 text-[16px] text-muted">
            {aiReady ? "已连接模型；失败时自动回退到规则结果。" : "当前使用规则模式，不发起模型请求。"}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-[16px]",
            aiReady ? "bg-sage/15 text-sage" : "bg-line/60 text-muted",
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", aiReady ? "bg-sage" : "bg-muted-2")} />
          {aiReady ? "DeepSeek 已连接" : "未连接"}
        </span>
      </div>

      <SettingsNotice saved={sp.saved} error={sp.error} />

      <form action={updateSettingsAction} className="card px-5 py-5 [backdrop-filter:none] md:px-7">
        <div className="flex items-center justify-between">
          <span className="label-caps">LEARNING / 学习设置</span>
          <span className="text-[16px] text-muted">影响每日任务难度</span>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-[16px] text-muted">每日目标时长</span>
            <span className="flex items-center gap-2">
              <input
                type="number"
                name="dailyMinutes"
                min={5}
                max={120}
                inputMode="numeric"
                defaultValue={user.dailyMinutes}
                className="input-base h-12 w-28 px-3 py-0 text-center text-[16px]"
              />
              <span className="text-[16px] text-muted">分钟（5–120）</span>
            </span>
          </label>

          <div>
            <p className="mb-2 text-[16px] text-muted">英语目标级别</p>
            <div className="flex flex-wrap gap-2">
              {["CET4", "CET6"].map((l) => (
                <label key={l} className="cursor-pointer">
                  <input type="radio" name="englishTarget" value={l} defaultChecked={(user.englishTarget ?? "CET4") === l} className="peer sr-only" />
                  <span className="flex h-11 items-center rounded-pill border border-line px-5 text-[16px] text-muted transition peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent-deep">
                    {l === "CET4" ? "四级 CET4" : "六级 CET6"}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="mb-2 block text-[16px] text-muted">词书每组词数</span>
            <span className="flex items-center gap-2">
              <input
                type="number"
                name="wordGroupSize"
                min={5}
                max={50}
                inputMode="numeric"
                defaultValue={user.wordGroupSize ?? 20}
                className="input-base h-12 w-28 px-3 py-0 text-center text-[16px]"
              />
              <span className="text-[16px] text-muted">词（5–50）</span>
            </span>
          </label>

          <div>
            <p className="mb-2 text-[16px] text-muted">概念难度</p>
            <div className="flex flex-wrap gap-2">
              {["入门", "严肃", "学术"].map((d) => (
                <label key={d} className="cursor-pointer">
                  <input type="radio" name="conceptDifficulty" value={d} defaultChecked={user.conceptDifficulty === d} className="peer sr-only" />
                  <span className="flex h-11 items-center rounded-pill border border-line px-5 text-[16px] text-muted transition peer-checked:border-accent peer-checked:bg-accent/10 peer-checked:text-accent-deep">
                    {d}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <label className="block md:col-span-2">
            <span className="mb-2 block text-[16px] text-muted">每日提醒时间</span>
            <input type="time" name="reminder" defaultValue={reminder} className="input-base h-12 w-full max-w-[220px] py-0 text-[16px]" />
          </label>
        </div>

        <div className="mt-6 grid gap-3 border-t border-line pt-5 md:grid-cols-2">
          {[
            { name: "dailyReminder", label: "每日提醒", desc: "到点推送一次，睡前不补课", checked: settings.reminder !== "off", disabled: false },
            { name: "autoReview", label: "复盘自动生成", desc: "结束后给出逐句改写与一个问题", checked: settings.autoReview !== false, disabled: false },
            { name: "publicLeaderboard", label: "排行榜公开", desc: "关闭后仅在好友页可见", checked: user.publicLeaderboard, disabled: false },
            { name: "audioRetention", label: "录音留存 30 天", desc: "本期默认关闭，只保留文字转写", checked: false, disabled: true },
          ].map((item) => (
            <label key={item.name} className={cn("flex items-center justify-between gap-4 rounded-inner border border-line bg-white/30 px-4 py-3", item.disabled ? "opacity-60" : "cursor-pointer")}>
              <span>
                <span className="block text-[16px] text-ink">{item.label}</span>
                <span className="mt-1 block text-[16px] leading-6 text-muted">{item.desc}</span>
              </span>
              <span className="relative shrink-0">
                <input type="checkbox" name={item.name} defaultChecked={item.checked} disabled={item.disabled} className="peer sr-only" />
                <span className="block h-6 w-11 rounded-pill bg-line transition peer-checked:bg-accent" />
                <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-5" />
              </span>
            </label>
          ))}
        </div>

        <div className="mt-6 hidden items-center justify-between gap-3 border-t border-line pt-4 md:flex">
          <div className="flex flex-wrap items-center gap-4 text-[16px] text-muted">
            <a href="/api/account/export" className="inline-flex items-center gap-1.5 hover:text-ink">
              <Download className="h-4 w-4" /> 导出学习记录
            </a>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" /> 录音默认不落盘
            </span>
          </div>
          <div className="flex items-center gap-3">
            <SubmitButton pendingText="保存中…" className="btn-primary h-11 px-5 text-[16px]">保存设置</SubmitButton>
            <button formAction={logoutAction} className="inline-flex items-center gap-1.5 text-[16px] text-muted hover:text-danger">
              <LogOut className="h-4 w-4" /> 退出登录
            </button>
          </div>
        </div>

        <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-20 mt-6 flex items-center justify-between gap-3 border-t border-line bg-card/95 px-4 py-3 shadow-[0_-8px_24px_rgb(var(--shadow-rgb)/0.12)] backdrop-blur md:hidden">
          <a href="/api/account/export" className="inline-flex items-center gap-1.5 text-[16px] text-muted">
            <Download className="h-4 w-4" /> 导出
          </a>
          <SubmitButton pendingText="保存中…" className="btn-primary h-11 px-5 text-[16px]">保存设置</SubmitButton>
        </div>
      </form>
    </div>
  );
}
