import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Languages, MonitorPlay, Target } from "lucide-react";
import { DemoLoginButton } from "@/components/auth/demo-login-button";
import { Logo } from "@/components/shell/logo";
import { Card } from "@/components/ui/card";

const modes = [
  { icon: Target, title: "每日练习", body: "读一个概念，复述一次，查看复盘。", href: "/practice" },
  { icon: BookOpen, title: "概念精讲", body: "60 张深度卡片，按学科与主题分类。", href: "/training" },
  { icon: MonitorPlay, title: "面试模拟", body: "8 个场景，按候选人档案追问。", href: "/simulation" },
  { icon: Languages, title: "英语表达", body: "CET4/CET6 词汇与跟读纠音。", href: "/english" },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <header className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-6 md:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="flex h-10 items-center rounded-pill px-4 text-[16px] text-ink-soft transition hover:bg-surface/70"
          >
            登录
          </Link>
          <Link href="/register" className="btn-primary h-10 px-5 text-[16px]">
            注册
          </Link>
        </div>
      </header>

      <main id="main">
        <section className="mx-auto grid w-full max-w-[1240px] items-center gap-12 px-5 pb-14 pt-10 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:pb-20 lg:pt-16">
          <div className="relative z-10">
            <h1 className="max-w-[12ch] font-serif text-display font-semibold leading-[1.15] text-ink">
              逻辑表达训练
            </h1>
            <p className="mt-6 max-w-[32rem] text-body text-muted">
              读一个概念，合上笔记复述，查看逐句复盘。每天 15 分钟。
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/register" className="btn-primary h-12 px-7 text-[16px]">
                开始今天的 15 分钟 <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <DemoLoginButton className="btn-secondary h-12 px-6 text-[16px]" />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[620px]">
            <div className="overflow-hidden rounded-card border border-line bg-surface/70 shadow-card">
              <Image
                src="/preview/practice-v14.png"
                alt="论衡练习页界面"
                width={1440}
                height={900}
                priority
                className="h-auto w-full"
              />
            </div>
          </div>
        </section>

        <section className="border-y border-line/70 bg-surface/40">
          <div className="mx-auto grid w-full max-w-[1240px] grid-cols-2 gap-y-8 px-5 py-9 md:grid-cols-4 md:px-8">
            {[
              ["360", "个概念，分 7 类"],
              ["60", "张深度精讲卡"],
              ["8", "个面试场景"],
              ["120", "个英语高频词"],
            ].map(([n, label]) => (
              <div key={label} className="text-center">
                <p className="num text-[34px] font-medium leading-none text-ink">{n}</p>
                <p className="mt-2 text-[16px] text-muted">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="modes" className="mx-auto w-full max-w-[1240px] px-5 py-20 md:px-8">
          <h2 className="font-serif text-h2 font-semibold text-ink">训练方式</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {modes.map((m) => {
              const Icon = m.icon;
              return (
                <Link key={m.title} href={m.href} className="group">
                  <Card className="h-full p-6 transition-all duration-300 group-hover:bg-surface/85">
                    <span className="flex h-11 w-11 items-center justify-center rounded-inner border border-line bg-surface/70">
                      <Icon className="h-5 w-5 text-accent-deep" strokeWidth={1.6} aria-hidden />
                    </span>
                    <h3 className="mt-6 font-serif text-[19px] font-semibold">{m.title}</h3>
                    <p className="mt-2 text-[16px] leading-7 text-muted">{m.body}</p>
                    <span className="mt-5 flex items-center gap-1 text-[16px] text-accent-deep">
                      打开 <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-line/70 bg-surface/40">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col justify-between gap-4 px-5 py-8 text-[16px] text-muted md:flex-row md:items-center md:px-8">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span>论衡 Lunheng</span>
          </div>
          <span>© 2026 论衡</span>
        </div>
      </footer>
    </div>
  );
}
