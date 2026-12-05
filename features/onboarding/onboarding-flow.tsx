"use client";

import { useActionState, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, GraduationCap, Sparkles, Target } from "lucide-react";
import { GOAL_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { completeOnboardingAction, type OnboardingState } from "./actions";

const MINUTES = [10, 15, 30] as const;
const TARGETS = [
  { id: "CET4", label: "四级 CET4" },
  { id: "CET6", label: "六级 CET6" },
] as const;
const DIFFICULTIES = ["入门", "严肃", "学术"] as const;
const REMINDERS = ["08:00", "12:30", "19:00", "21:00", "22:00"] as const;

export function OnboardingFlow({ name }: { name: string }) {
  const [state, formAction, pending] = useActionState<OnboardingState, FormData>(
    completeOnboardingAction,
    null,
  );
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<number>(15);
  const [groupSize, setGroupSize] = useState<number>(20);
  const [level, setLevel] = useState<string>("CET4");
  const [difficulty, setDifficulty] = useState<string>("严肃");
  const [reminder, setReminder] = useState("21:00");
  const [localError, setLocalError] = useState("");

  function toggleGoal(id: string) {
    setLocalError("");
    setGoals((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id].slice(0, 4)));
  }

  function next() {
    if (step === 0 && goals.length === 0) {
      setLocalError("先选一个最想解决的问题");
      return;
    }
    setLocalError("");
    setStep((s) => Math.min(2, s + 1));
  }

  const summaryGoal = GOAL_OPTIONS.find((g) => g.id === goals[0])?.label ?? "把话说清楚";

  return (
    <div className="mx-auto grid min-h-[calc(100dvh-2rem)] max-w-[1180px] items-center gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_520px]">
      <div className="hidden lg:block">
        <p className="label-caps">WELCOME / 第一次见面</p>
        <h1 className="mt-4 font-serif text-[52px] leading-[1.16] tracking-[-0.03em] text-ink">
          先定一个目标，
          <br />
          再开始练。
        </h1>
        <p className="mt-5 max-w-[430px] text-[13px] leading-7 text-muted">
          {name}，论衡不替你写答案。它给你一个概念、一段安静的时间、一次复述，然后逐句告诉你哪里虚、哪里绕。
        </p>
        <div className="mt-10 space-y-4">
          {[
            { icon: Target, title: "一次只练一件事", desc: "每天 15 分钟，读完、复述、复盘。" },
            { icon: Clock3, title: "节奏由你定", desc: "10 分钟起步也可以，不追求打卡。" },
            { icon: Sparkles, title: "零密钥也能完整跑", desc: "演示模式使用确定性评测，可复现。" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white/40 text-accent-deep">
                <item.icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[12.5px] text-ink">{item.title}</p>
                <p className="mt-0.5 text-[10.5px] text-muted">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form action={formAction} className="card overflow-hidden">
        {goals.map((goal) => (
          <input key={goal} type="hidden" name="goals" value={goal} />
        ))}
        <div className="flex items-center justify-between border-b border-line px-7 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-[11px] font-medium text-white">
              {step + 1}
            </span>
            <div>
              <p className="label-caps">SETUP / 三步开始</p>
              <p className="mt-0.5 text-[11px] text-muted">
                {step === 0 ? "你想先解决什么？" : step === 1 ? "每天留多少时间？" : "什么时候提醒你？"}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn("h-1.5 w-6 rounded-pill", i <= step ? "bg-accent" : "bg-line-strong")} />
            ))}
          </div>
        </div>

        <div className="px-7 py-6">
          <div className={step === 0 ? "" : "hidden"}>
            <p className="text-[12px] text-muted">可以多选，之后随时能改。</p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {GOAL_OPTIONS.map((goal) => {
                const selected = goals.includes(goal.id);
                return (
                  <button
                    key={goal.id}
                    type="button"
                    onClick={() => toggleGoal(goal.id)}
                    aria-pressed={selected}
                    className={cn(
                      "rounded-inner border p-4 text-left transition",
                      selected
                        ? "border-accent/55 bg-accent/10 shadow-soft"
                        : "border-line bg-white/30 hover:border-line-strong",
                    )}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-[12.5px] text-ink">{goal.label}</span>
                      <span
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full border",
                          selected ? "border-accent bg-accent text-white" : "border-line-strong text-transparent",
                        )}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[10px] leading-5 text-muted">{goal.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={step === 1 ? "" : "hidden"}>
            <p className="text-[12px] text-muted">时间越短，越要一次只练一个概念。</p>
            <div className="mt-4">
              <p className="label-caps">DAILY / 每日目标</p>
              <input type="hidden" name="dailyMinutes" value={minutes} />
              <div className="mt-2 grid grid-cols-3 gap-2">
                {MINUTES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMinutes(m)}
                    className={cn(
                      "rounded-inner border px-3 py-3 text-center transition",
                      minutes === m ? "border-accent bg-accent/10" : "border-line bg-white/30",
                    )}
                  >
                    <span className="num text-[18px] text-ink">{m}</span>
                    <span className="ml-1 text-[10px] text-muted">分钟</span>
                  </button>
                ))}
              </div>
              <label className="mt-2 flex items-center gap-2 text-[10px] text-muted">
                自定义
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={minutes}
                  onChange={(e) => setMinutes(Math.max(5, Math.min(120, Number(e.target.value) || 5)))}
                  className="h-8 w-20 rounded-pill border border-line bg-white/35 px-3 text-center text-[11px] text-ink outline-none focus:border-accent/50"
                />
                分钟 / 天
              </label>
            </div>

            <div className="mt-5">
              <p className="label-caps">ENGLISH / 目标级别</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TARGETS.map((t) => (
                  <label key={t.id} className={cn("cursor-pointer rounded-pill border px-3.5 py-1.5 text-[10.5px]", level === t.id ? "border-sage/50 bg-sage/15 text-sage" : "border-line bg-white/30 text-muted")}>
                    <input type="radio" name="level" value={t.id} checked={level === t.id} onChange={() => setLevel(t.id)} className="sr-only" />
                    {t.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <p className="label-caps">WORDS / 每组词数</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {[10, 16, 20, 30].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setGroupSize(size)}
                    className={cn("rounded-pill border px-3 py-1.5 text-[10.5px]", groupSize === size ? "border-accent/50 bg-accent/10 text-accent-deep" : "border-line bg-white/30 text-muted")}
                  >
                    {size}
                  </button>
                ))}
                <label className="flex items-center gap-1.5 text-[10px] text-muted">
                  自定义
                  <input
                    type="number"
                    min={5}
                    max={50}
                    name="wordGroupSize"
                    value={groupSize}
                    onChange={(e) => setGroupSize(Math.max(5, Math.min(50, Number(e.target.value) || 5)))}
                    className="h-8 w-16 rounded-pill border border-line bg-white/35 px-2 text-center text-[11px] text-ink outline-none focus:border-accent/50"
                  />
                </label>
              </div>
            </div>

            <div className="mt-5">
              <p className="label-caps">DIFFICULTY / 概念难度</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {DIFFICULTIES.map((d) => (
                  <label key={d} className={cn("cursor-pointer rounded-pill border px-3.5 py-1.5 text-[10.5px]", difficulty === d ? "border-accent/50 bg-accent/10 text-accent-deep" : "border-line bg-white/30 text-muted")}>
                    <input type="radio" name="difficulty" value={d} checked={difficulty === d} onChange={() => setDifficulty(d)} className="sr-only" />
                    {d}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className={step === 2 ? "" : "hidden"}>
            <p className="text-[12px] text-muted">提醒只是提醒，不会替你练。</p>
            <div className="mt-4">
              <p className="label-caps">REMINDER / 每天几点</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {REMINDERS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setReminder(t)}
                    className={cn("rounded-pill border px-3 py-1.5 text-[10.5px]", reminder === t ? "border-accent/50 bg-accent/10 text-accent-deep" : "border-line bg-white/30 text-muted")}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <label className="mt-3 flex items-center gap-2 text-[10px] text-muted">
                自定义时间
                <input
                  type="time"
                  name="reminder"
                  value={reminder}
                  onChange={(e) => setReminder(e.target.value)}
                  className="h-9 rounded-pill border border-line bg-white/35 px-3 text-[11px] text-ink outline-none focus:border-accent/50"
                />
              </label>
            </div>

            <div className="mt-6 rounded-inner border border-line bg-paper/50 p-4">
              <p className="label-caps">YOUR FIRST WEEK / 你的第一周</p>
              <ul className="mt-3 space-y-2 text-[11px] text-ink-soft">
                <li className="flex items-center gap-2"><Target className="h-3.5 w-3.5 text-accent" /> 先围绕「{summaryGoal}」练 3 个概念</li>
                <li className="flex items-center gap-2"><Clock3 className="h-3.5 w-3.5 text-accent" /> 每天 {minutes} 分钟，精讲 + 复述 + 复盘</li>
                <li className="flex items-center gap-2"><GraduationCap className="h-3.5 w-3.5 text-accent" /> 英语从 {level} 开始，每组 {groupSize} 词，难度「{difficulty}」</li>
              </ul>
            </div>
          </div>

          {localError || state?.error ? (
            <p className="mt-4 text-[11px] text-danger">{localError || state?.error}</p>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-line px-7 py-4">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-1.5 text-[11px] text-muted transition hover:text-ink disabled:opacity-30"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> 上一步
          </button>
          {step < 2 ? (
            <button key="next" type="button" onClick={next} className="btn-primary h-10 px-5 text-[12px]">
              继续 <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button key="submit" type="submit" disabled={pending} className="btn-primary h-10 px-5 text-[12px] disabled:opacity-60">
              {pending ? "正在准备…" : "开始今天的 15 分钟"} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
