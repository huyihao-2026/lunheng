import Link from "next/link";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { Logo } from "@/components/shell/logo";
import { demoLoginAction } from "@/features/auth/actions";

export function AuthShell({
  children,
  eyebrow,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.04fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-white/40 bg-[linear-gradient(150deg,rgba(255,252,246,0.72),rgba(242,235,221,0.35))] px-14 py-12 lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -left-24 top-[12%] h-[420px] w-[420px] rounded-full border border-white/70" />
        <div className="pointer-events-none absolute -left-10 top-[22%] h-[300px] w-[300px] rounded-full border border-white/60" />
        <div className="pointer-events-none absolute right-[-8%] top-[8%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_38%_34%,rgba(255,253,247,0.95),rgba(255,248,238,0.35)_45%,transparent_68%)] blur-[2px]" />
        <div
          className="pointer-events-none absolute right-[15%] top-[17%] h-[132px] w-[132px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, rgb(var(--surface-strong-rgb)), rgb(var(--accent-rgb) / 0.45) 45%, rgb(var(--accent-rgb)) 72%, rgb(var(--accent-deep-rgb)) 100%)",
            boxShadow: "0 30px 70px rgb(var(--accent-rgb) / 0.3)",
          }}
        />

        <div className="relative z-10">
          <Logo />
        </div>

        <div className="relative z-10 mt-auto max-w-[520px] pb-6">
          <p className="label-caps text-accent-deep">A QUIET PLACE TO THINK</p>
          <h2 className="mt-5 font-serif text-[42px] font-semibold leading-[1.34] tracking-[0.01em] text-ink">
            先把话说清楚，
            <br />
            再把事做明白。
          </h2>
          <p className="mt-5 max-w-[430px] text-[14px] leading-7 text-muted">
            论衡不是又一个「打卡式口才课」。它给你一个严谨概念，请你合上笔记、用自己的话讲一遍，再逐句告诉你哪里虚、哪里绕。
          </p>
          <ul className="mt-8 space-y-3 text-[13px] text-ink-soft">
            {[
              "每天 15 分钟：精讲、复述、复盘",
              "不背稿，不评分表演，只练思考的外化",
              "有 Key 接真实模型，无 Key 也能完整演示",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sage/10">
                  <Check className="h-3 w-3 text-sage" strokeWidth={2.4} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-line pt-5 text-[11px] text-muted">
          <span>LUNHENG · 论衡</span>
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-accent" /> 演示数据 DEMO DATA
          </span>
        </div>
      </aside>

      <main id="main" className="relative flex min-h-dvh flex-col px-5 py-8 sm:px-10 lg:px-12">
        <div className="flex items-center justify-between lg:hidden">
          <Logo />
          <Link href="/" className="text-[12px] text-muted">
            回到首页
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-10">
          <p className="label-caps text-accent-deep">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-[34px] font-semibold tracking-[0.01em] text-ink">{title}</h1>
          <p className="mt-2 text-[13.5px] leading-6 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>

        <div className="mx-auto w-full max-w-[430px]">
          <div className="relative rounded-inner border border-dashed border-line-strong bg-white/35 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12.5px] font-medium text-ink-soft">没有账号？直接看完整演示</p>
                <p className="mt-1 text-[11.5px] leading-5 text-muted">
                  演示账号「陈屿」已练 12 天、128 个概念，可体验全部页面。
                </p>
              </div>
              <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
            </div>
            <form action={demoLoginAction} className="mt-3">
              <button
                type="submit"
                className="flex h-10 w-full items-center justify-center gap-2 rounded-pill border border-accent/30 bg-accent/10 text-[12.5px] font-medium text-accent-deep transition hover:bg-accent/15"
              >
                进入演示账号
              </button>
            </form>
          </div>
          <p className="mt-5 text-center text-[10.5px] leading-5 text-muted-2">
            登录即表示同意仅将数据用于本机演示 · 录音默认不落盘
          </p>
        </div>
      </main>
    </div>
  );
}
