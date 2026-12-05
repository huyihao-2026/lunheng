import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Flame,
  Languages,
  Mic,
  MonitorPlay,
  Quote,
  Sparkles,
  Target,
} from "lucide-react";
import { Logo } from "@/components/shell/logo";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress, ScoreRing } from "@/components/ui/progress";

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
  { icon: Target, title: "每日练习", body: "一个概念，15 分钟闭环。", href: "/login" },
  { icon: BookOpen, title: "概念精讲", body: "24 张 1200–2200 字深度卡片。", href: "/login" },
  { icon: MonitorPlay, title: "面试模拟", body: "8 个真实场景，追问到你答实。", href: "/login" },
  { icon: Languages, title: "英语表达", body: "100 词 + 跟读音素纠错。", href: "/login" },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <header className="mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-6 md:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 text-[13px] text-muted md:flex">
          <a href="#how" className="transition hover:text-ink">怎么练</a>
          <a href="#modes" className="transition hover:text-ink">四种练法</a>
          <a href="#manifesto" className="transition hover:text-ink">为什么是论衡</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden h-10 items-center rounded-pill px-4 text-[13px] text-ink-soft hover:bg-white/50 sm:flex">
            登录
          </Link>
          <Link href="/register" className="btn-primary h-10 px-5 text-[13px]">
            免费开始 <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main id="main">
        <section className="relative mx-auto grid w-full max-w-[1240px] items-center gap-12 px-5 pb-16 pt-10 md:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:pb-24 lg:pt-16">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-pill border border-white/70 bg-white/50 px-3 py-1.5 text-[11.5px] text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              AI 逻辑表达训练场 · 零密钥可完整演示
            </div>
            <h1 className="mt-7 font-serif text-[52px] font-semibold leading-[1.22] tracking-[0.01em] text-ink sm:text-[64px]">
              不是多练，
              <br />
              而是<span className="relative mx-1 inline-block text-accent-deep">
                练对
                <svg className="absolute -bottom-2 left-0 w-full" height="8" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden>
                  <path d="M1 6 C 30 1, 70 1, 99 5" style={{ stroke: "rgb(var(--accent-rgb))" }} strokeWidth="2" fill="none" strokeLinecap="round" />
                </svg>
              </span>
              。
            </h1>
            <p className="mt-6 max-w-[470px] text-[15px] leading-8 text-muted">
              读一个概念，合上笔记，用自己的话讲一遍。论衡不教你背金句，它把「思考如何变成表达」拆成每天 15 分钟，再逐句告诉你哪里虚。
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register" className="btn-primary h-12 px-7 text-[14px]">
                开始今天的 15 分钟 <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="btn-secondary h-12 px-6 text-[14px]">
                进入演示账号
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-[11.5px] text-muted">
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-sage" /> 无需信用卡</span>
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-sage" /> 录音默认不落盘</span>
              <span className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-sage" /> 中文优先</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="pointer-events-none absolute -left-16 top-10 h-[360px] w-[360px] rounded-full border border-white/70" />
            <div className="pointer-events-none absolute -left-4 top-24 h-[220px] w-[220px] rounded-full border border-white/60" />
            <div className="pointer-events-none absolute right-2 top-0 h-[430px] w-[430px] rounded-full bg-[radial-gradient(circle_at_40%_32%,rgba(255,252,246,0.9),rgba(246,215,168,0.3)_44%,transparent_70%)]" />
            <Card className="relative z-10 overflow-hidden p-6">
              <div className="flex items-center justify-between">
                <span className="label-caps">TODAY&apos;S PRACTICE / 今天</span>
                <Badge tone="accent">第 12 次</Badge>
              </div>
              <h2 className="mt-5 font-serif text-[30px] font-semibold leading-[1.35] text-ink">
                什么是
                <br />
                「程序正义」
              </h2>
              <p className="mt-3 text-[12.5px] leading-6 text-muted">
                它关心的不是结果是否公正，而是达成结果的方式能否经得起追问。
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge>政治哲学</Badge>
                <Badge>罗尔斯《正义论》</Badge>
                <Badge tone="sage">15 分钟精讲</Badge>
              </div>
              <div className="mt-7 flex items-center gap-6 rounded-inner border border-line bg-white/40 p-4">
                <ScoreRing value={82} size={92} stroke={8} sub="上次" />
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <div className="flex justify-between text-[10.5px] text-muted"><span>结构</span><span className="num">88</span></div>
                    <Progress value={88} className="mt-1.5" />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10.5px] text-muted"><span>用词</span><span className="num">74</span></div>
                    <Progress value={74} className="mt-1.5" />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10.5px] text-muted"><span>流畅</span><span className="num">80</span></div>
                    <Progress value={80} className="mt-1.5" />
                  </div>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between rounded-inner border border-dashed border-line-strong px-4 py-3">
                <div className="flex items-center gap-2.5 text-[12px] text-ink-soft">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10"><Mic className="h-3.5 w-3.5 text-accent-deep" /></span>
                  只说 3 分钟，也算一次完整训练
                </div>
                <Flame className="h-4 w-4 text-accent" />
              </div>
            </Card>

            <div className="absolute -bottom-7 -left-3 z-20 rounded-inner border border-white/80 bg-paper/90 px-4 py-3 shadow-float backdrop-blur-md sm:-left-8">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">NEXT / 下次只改一件事</p>
              <p className="mt-1.5 font-serif text-[13px] text-ink">举例之前，主动停 1 秒</p>
            </div>
          </div>
        </section>

        <section className="border-y border-white/50 bg-white/20">
          <div className="mx-auto grid w-full max-w-[1240px] grid-cols-2 gap-y-8 px-5 py-9 md:grid-cols-4 md:px-8">
            {[
              ["128", "个概念，分 7 类"],
              ["24", "张深度精讲卡"],
              ["8", "个面试场景"],
              ["100", "个英语高频词"],
            ].map(([n, label]) => (
              <div key={label} className="text-center">
                <p className="num text-[34px] font-medium leading-none text-ink">{n}</p>
                <p className="mt-2 text-[11.5px] text-muted">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto w-full max-w-[1240px] px-5 py-20 md:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="label-caps text-accent-deep">HOW IT WORKS / 怎么练</p>
              <h2 className="mt-4 font-serif text-[38px] font-semibold leading-tight text-ink">
                一个闭环，三段，十五分钟。
              </h2>
            </div>
            <p className="max-w-[380px] text-[13px] leading-7 text-muted">
              读、讲、复盘必须发生在同一次训练里。少一段，表达就退回「看过等于会了」。
            </p>
          </div>
          <div className="mt-11 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <Card key={s.n} className="group p-7 transition-transform duration-300 hover:-translate-y-1">
                <span className="num text-[12px] text-accent">{s.n}</span>
                <h3 className="mt-8 font-serif text-[22px] font-semibold text-ink">{s.title}</h3>
                <p className="mt-3 text-[13px] leading-7 text-muted">{s.body}</p>
                <span className="mt-7 block h-px w-full bg-line" />
                <span className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] text-muted">
                  <Sparkles className="h-3 w-3 text-accent" /> 确定性指标 + AI 结构化评审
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
                  <Card className="h-full p-6 transition-all duration-300 group-hover:bg-white/85">
                    <span className="flex h-11 w-11 items-center justify-center rounded-inner border border-white bg-white/60">
                      <Icon className="h-5 w-5 text-accent-deep" strokeWidth={1.6} />
                    </span>
                    <h3 className="mt-6 font-serif text-[19px] font-semibold">{m.title}</h3>
                    <p className="mt-2 text-[12.5px] leading-6 text-muted">{m.body}</p>
                    <span className="mt-5 flex items-center gap-1 text-[11.5px] text-accent-deep opacity-0 transition group-hover:opacity-100">
                      进去看看 <ArrowRight className="h-3 w-3" />
                    </span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        <section id="manifesto" className="relative mx-auto w-full max-w-[1240px] px-5 pb-24 md:px-8">
          <Card className="relative overflow-hidden px-7 py-14 md:px-16">
            <div className="pointer-events-none absolute -right-16 -top-24 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgb(var(--accent-rgb)/0.16),transparent_65%)]" />
            <Quote className="h-7 w-7 text-accent/60" />
            <blockquote className="mt-6 max-w-[880px] font-serif text-[28px] font-medium leading-[1.65] text-ink md:text-[34px]">
              「表达的问题，很少出在嘴上。多数时候，是我们从来没有把那个概念，用自己的话完整地讲通过一次。」
            </blockquote>
            <div className="mt-8 flex items-center gap-3">
              <span className="h-px w-10 bg-accent/50" />
              <p className="text-[12px] text-muted">论衡设计手记 · 关于「复述」</p>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-7">
              <div className="flex items-center gap-2 text-[12px] text-muted">
                <BarChart3 className="h-4 w-4" /> 六维评估：结构、论证、用词、流畅、逻辑、稳定
              </div>
              <Link href="/register" className="btn-primary h-11 px-6">
                开始第一次练习 <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </section>
      </main>

      <footer className="border-t border-white/60 bg-white/20">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col justify-between gap-4 px-5 py-8 text-[11.5px] text-muted md:flex-row md:items-center md:px-8">
          <div className="flex items-center gap-3">
            <Logo compact />
            <span>论衡 Lunheng · 逻辑与表达训练场</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <span>演示数据 DEMO DATA</span>
            <span>隐私：录音默认不落盘</span>
            <span>© 2026 论衡</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
