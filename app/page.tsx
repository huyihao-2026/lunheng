import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Languages,
  Mic,
  MonitorPlay,
  Quote,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { DemoLoginButton } from "@/components/auth/demo-login-button";
import { Logo } from "@/components/shell/logo";
import { Card } from "@/components/ui/card";

const steps = [
  {
    n: "01",
    title: "读一个严谨概念",
    body: "15 分钟精讲，不是鸡汤。给你定义、分歧、例子和反例，读完先合上。",
  },
  {
    n: "02",
    title: "用自己的话讲一遍",
    body: "3–5 分钟复述，录音转写。停顿、语速、口头禅与结构，全都被看见。",
  },
  {
    n: "03",
    title: "拿到逐句复盘",
    body: "AI 不替你重写，只指出哪一句虚、哪一段绕，并给出下一次只改的一件事。",
  },
];

const modes = [
  { icon: Target, title: "每日练习", body: "一个概念，15 分钟闭环。", href: "/register" },
  { icon: BookOpen, title: "概念精讲", body: "60 张 1200–2200 字深度卡片。", href: "/register" },
  { icon: MonitorPlay, title: "面试模拟", body: "8 个真实场景，追问到你答实。", href: "/register" },
  { icon: Languages, title: "英语表达", body: "120 词 + 跟读音素纠错。", href: "/register" },
];

const heroSteps = [
  { icon: BookOpen, title: "读", body: "一个严谨概念，15 分钟精讲。", time: "15 分钟" },
  { icon: Mic, title: "讲", body: "合上笔记，脱稿讲一遍。", time: "3–5 分钟" },
  { icon: RotateCcw, title: "复盘", body: "逐句指出停顿、口头禅与逻辑漏洞。", time: "立刻" },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <header className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-6 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-[16px] text-muted md:flex">
          <a href="#how" className="transition hover:text-ink">怎么练</a>
          <a href="#modes" className="transition hover:text-ink">四种练法</a>
          <a href="#manifesto" className="transition hover:text-ink">为什么是论衡</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden h-10 items-center rounded-pill px-4 text-[16px] text-ink-soft transition hover:bg-surface/70 sm:flex">
            登录
          </Link>
          <Link href="/register" className="btn-primary h-10 px-5 text-[16px]">
            免费开始 <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      <main id="main">
        <section className="mx-auto grid w-full max-w-[1240px] items-center gap-14 px-5 pb-14 pt-10 md:px-8 lg:grid-cols-[1.04fr_0.96fr] lg:pb-20 lg:pt-16">
          <div className="relative z-10">
            <p className="label-caps text-accent-deep">AI 逻辑表达训练场</p>
            <h1 className="mt-5 max-w-[15ch] font-serif text-display font-semibold text-ink">
              每天 15 分钟，
              <br />
              练会把话说清楚。
            </h1>
            <p className="mt-6 max-w-[36rem] text-body text-muted">
              读一个严谨概念，合上笔记，用自己的话讲 3–5 分钟。论衡用 AI 逐句指出停顿、口头禅和逻辑漏洞，再给你一版更清楚的表达。
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/register" className="btn-primary h-12 px-7 text-[16px]">
                开始今天的 15 分钟 <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <DemoLoginButton className="btn-secondary h-12 px-6 text-[16px]" />
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[16px] text-muted">
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-sage" aria-hidden /> 无需信用卡</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-sage" aria-hidden /> 录音默认不落盘</span>
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4 text-sage" aria-hidden /> 零密钥也能完整演示</span>
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[520px]">
            <Card className="relative z-10 overflow-hidden p-7">
              <p className="label-caps text-ink-soft">ONE SESSION / 一次训练长什么样</p>
              <ol className="mt-6">
                {heroSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.title} className={index === 0 ? "" : "border-t border-line pt-5 mt-5"}>
                      <div className="flex items-start gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-inner border border-line bg-surface/70">
                          <Icon className="h-5 w-5 text-accent-deep" strokeWidth={1.6} aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2">
                            <h2 className="font-serif text-h3 font-semibold text-ink">{step.title}</h2>
                            <span className="num text-[16px] text-muted">{step.time}</span>
                          </div>
                          <p className="mt-1 text-[16px] leading-7 text-muted">{step.body}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-6 rounded-inner border border-dashed border-line-strong px-4 py-3 text-[16px] leading-6 text-ink-soft">
                一次训练只改一件事。下一次，你会收到更具体的一句话。
              </p>
            </Card>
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

        <section id="how" className="mx-auto w-full max-w-[1240px] px-5 py-20 md:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="label-caps text-accent-deep">HOW IT WORKS / 怎么练</p>
              <h2 className="mt-4 max-w-[16ch] font-serif text-h1 font-semibold text-ink">
                一个闭环，三段，十五分钟。
              </h2>
            </div>
            <p className="max-w-[24rem] text-body text-muted">
              读、讲、复盘必须发生在同一次训练里。少一段，表达就退回「看过等于会了」。
            </p>
          </div>
          <div className="mt-11 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <Card key={s.n} className="group p-7 transition-transform duration-300 hover:-translate-y-1">
                <span className="num text-[16px] text-accent">{s.n}</span>
                <h3 className="mt-8 font-serif text-[22px] font-semibold text-ink">{s.title}</h3>
                <p className="mt-3 text-[16px] leading-7 text-muted">{s.body}</p>
                <span className="mt-7 block h-px w-full bg-line" />
                <span className="mt-4 inline-flex items-center gap-1.5 text-[16px] text-muted">
                  <Sparkles className="h-4 w-4 text-accent" aria-hidden /> 确定性指标 + AI 结构化评审
                </span>
              </Card>
            ))}
          </div>
        </section>

        <section id="modes" className="mx-auto w-full max-w-[1240px] px-5 pb-20 md:px-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
                      进去看看 <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="manifesto" className="relative mx-auto w-full max-w-[1240px] px-5 pb-24 md:px-8">
          <Card className="relative overflow-hidden px-7 py-14 md:px-16">
            <Quote className="h-7 w-7 text-accent/60" aria-hidden />
            <blockquote className="mt-6 max-w-[880px] font-serif text-[28px] font-medium leading-[1.65] text-ink md:text-[34px]">
              「表达的问题，很少出在嘴上。多数时候，是我们从来没有把那个概念，用自己的话完整地讲通过一次。」
            </blockquote>
            <div className="mt-8 flex items-center gap-3">
              <span className="h-px w-10 bg-accent/50" />
              <p className="text-[16px] text-muted">论衡设计手记 · 关于「复述」</p>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-7">
              <div className="flex items-center gap-2 text-[16px] text-muted">
                <BarChart3 className="h-4 w-4" aria-hidden /> 六维评估：结构、论证、用词、流畅、逻辑、稳定
              </div>
              <Link href="/register" className="btn-primary h-11 px-6">
                开始第一次练习 <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </Card>
        </section>
      </main>

      <footer className="border-t border-line/70 bg-surface/40">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col justify-between gap-4 px-5 py-8 text-[16px] text-muted md:flex-row md:items-center md:px-8">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span>论衡 Lunheng · 逻辑与表达训练场</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <span>演示账号可浏览完整训练数据</span>
            <span>隐私：录音默认不落盘</span>
            <span>© 2026 论衡</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
