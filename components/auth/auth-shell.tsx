import Link from "next/link";
import { Logo } from "@/components/shell/logo";
import { DemoLoginButton } from "./demo-login-button";

/**
 * 登录 / 注册外壳：全屏主题背景 + 中央 420–460px 玻璃卡。
 * V3 §5.3：桌面端不再保留左侧营销栏、大圆环与演示数据角标。
 */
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
    <div className="relative min-h-dvh px-4 py-8 sm:px-6">
      <main id="main" className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[460px] flex-col justify-center">
        <div className="glass-strong rounded-card p-6 sm:p-9">
          <div className="flex items-center justify-between gap-3">
            <Logo />
            <Link href="/" className="rounded-pill px-2 py-1 text-[14px] text-muted transition hover:text-ink">
              回到首页
            </Link>
          </div>

          <p className="mt-8 label-caps text-accent-deep">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-[32px] font-semibold leading-[1.25] tracking-[0.01em] text-ink sm:text-[36px]">
            {title}
          </h1>
          <p className="mt-3 text-[15px] leading-7 text-muted">{subtitle}</p>

          <div className="mt-7">{children}</div>

          <section aria-label="演示账号" className="mt-7 rounded-inner border border-line bg-surface/60 p-4">
            <p className="text-[14px] font-medium text-ink-soft">没有账号？直接体验演示账号</p>
            <p className="mt-1 text-[13.5px] leading-6 text-muted">演示账号01 已准备完整训练数据，可浏览全部页面。</p>
            <DemoLoginButton className="mt-3 h-11 w-full px-5 text-[14px]" />
          </section>
        </div>

        <p className="mt-5 text-center text-[13px] leading-6 text-muted-2">
          登录即表示同意仅将数据用于本机演示 · 录音默认不落盘
        </p>
      </main>
    </div>
  );
}
