"use client";

import { TranscriptVersions } from "@/features/training/transcript-versions";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock3, Keyboard, Loader2, Mic, Pause, RefreshCw, RotateCcw, Sparkles, Square, TriangleAlert } from "lucide-react";
import type { ConceptContent, SourceRef } from "@/prisma/seed-data/types";
import type { PauseInput } from "@/lib/evaluation/types";
import { saveTrainingNote, submitTrainingSession } from "./actions";
import { useRecorder } from "./use-recorder";
import { StandardAnswer } from "./standard-answer";
import { buildStandardAnswer } from "@/lib/training/standard-answer";
import { cn } from "@/lib/utils";
import { MIC_CHECK_STEPS, MIC_ISSUE_COPY, formatBytes, idSuffix } from "@/lib/voice/voice-utils";

type ConceptProp = {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  domain: string;
  difficulty: string;
  oneLiner: string;
  content: ConceptContent;
  sources: SourceRef[];
  tags: string[];
  order: number;
};

type Props = {
  concept: ConceptProp;
  sessionId: string;
  initialNote: string;
  initialStudySec: number;
  demoMode: boolean;
  coachTip?: {
    brief: string;
    example: string;
    question: string;
    provider: "mock" | "openai" | "mock-fallback";
  };
};



const STUDY_LIMIT_SEC = 15 * 60;
const STUDY_LIMIT_MS = STUDY_LIMIT_SEC * 1000;

function clampStudyMs(ms: number) {
  return Math.min(STUDY_LIMIT_MS, Math.max(0, ms));
}

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TrainingWorkspace({ concept, sessionId, initialNote, initialStudySec, demoMode, coachTip }: Props) {
  const content = concept.content;
  const [step, setStep] = useState<"read" | "record">("read");
  const [note, setNote] = useState(initialNote);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [noteOpen, setNoteOpen] = useState(true);
  const storageKey = `lunheng:study-timer:${sessionId}`;
  const elapsedMs = useRef(clampStudyMs(initialStudySec * 1000));
  const restoredTimer = useRef(false);
  const lastTick = useRef<number | null>(null);
  const [activeSec, setActiveSec] = useState(() => Math.floor(elapsedMs.current / 1000));
  const [textTranscript, setTextTranscript] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, startSubmit] = useTransition();
  const recorder = useRecorder({ context: [concept.title, concept.oneLiner, ...concept.tags].join(" ") });

  const noteRef = useRef(note);
  const activeRef = useRef(activeSec);
  const savedNoteRef = useRef(initialNote);
  const saveTimer = useRef<number | null>(null);

  noteRef.current = note;
  activeRef.current = activeSec;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!restoredTimer.current) {
      restoredTimer.current = true;
      try {
        const stored = window.localStorage.getItem(storageKey);
        if (stored !== null && Number.isFinite(Number(stored))) {
          elapsedMs.current = clampStudyMs(Number(stored));
        }
      } catch {
        // Timing still works if browser storage is unavailable.
      }
      setActiveSec(Math.floor(elapsedMs.current / 1000));
    }
    if (step !== "read") return;

    lastTick.current = document.hidden ? null : performance.now();
    const tick = () => {
      if (lastTick.current === null || elapsedMs.current >= STUDY_LIMIT_MS) return;
      const now = performance.now();
      elapsedMs.current = clampStudyMs(elapsedMs.current + now - lastTick.current);
      lastTick.current = now;
      setActiveSec(Math.floor(elapsedMs.current / 1000));
      try {
        window.localStorage.setItem(storageKey, String(elapsedMs.current));
      } catch {
        // Keep counting in memory.
      }
    };
    const pause = () => {
      tick();
      lastTick.current = null;
    };
    const syncVisibility = () => {
      if (document.hidden) pause();
      else if (lastTick.current === null) lastTick.current = performance.now();
    };
    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", syncVisibility);
    return () => {
      pause();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", syncVisibility);
    };
  }, [step, storageKey]);

  const restartTimer = () => {
    elapsedMs.current = 0;
    if (lastTick.current !== null) lastTick.current = performance.now();
    setActiveSec(0);
    try {
      window.localStorage.setItem(storageKey, "0");
    } catch {
      // The current page can still restart the countdown.
    }
  };

  const persistNote = async (value: string) => {
    setSaving(true);
    const res = await saveTrainingNote({ sessionId, note: value, studySec: activeRef.current });
    setSaving(false);
    if (res.ok) {
      savedNoteRef.current = value;
      setSavedAt(new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }));
    }
  };

  const scheduleSave = (value: string) => {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      if (value !== savedNoteRef.current) void persistNote(value);
    }, 1200);
  };

  useEffect(() => {
    if (note === savedNoteRef.current) return;
    scheduleSave(note);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  // The save helper intentionally reads the latest note through a ref.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note]);

  const goRecord = async () => {
    if (note !== savedNoteRef.current) await persistNote(note);
    setStep("record");
  };

  const submit = () => {
    setSubmitError("");
    if (recorder.inputMode === "voice" && recorder.finalizing) return;
    const transcript = recorder.inputMode === "voice" ? recorder.transcript : textTranscript;
    if (transcript.trim().length < 10) {
      setSubmitError("至少说一句完整的话，再提交复盘。");
      return;
    }
    const durationSec =
      recorder.inputMode === "voice" ? Math.round(recorder.elapsed) : Math.round(Math.max(30, transcript.replace(/\s/g, "").length / 3.3));
    const pauses: PauseInput[] = recorder.inputMode === "voice" ? recorder.pauses : [];
    if (recorder.status === "recording") recorder.stop();
    startSubmit(async () => {
      const res = await submitTrainingSession({
        sessionId,
        transcript,
        durationSec,
        pauses,
        studySec: activeRef.current,
        inputMode: recorder.inputMode,
      });
      if (res && !res.ok) setSubmitError(res.message);
    });
  };

  const remaining = STUDY_LIMIT_SEC - activeSec;
  const readingProgress = Math.floor((activeSec / STUDY_LIMIT_SEC) * 100);
  const plainExplanation =
    content.plain?.trim() ||
    `${concept.oneLiner} 换成生活里的话：${(content.oneExample || content.example || "").split("。")[0]}。`;
  const standardAnswer = buildStandardAnswer(concept, content);
  const liveTranscript = recorder.inputMode === "voice" ? recorder.transcript : textTranscript;
  const recorderStatusText =
    recorder.status === "recording"
      ? recorder.captureWarning
        ? "还剩 30 秒，准备收尾"
        : "正在听你说…"
      : recorder.status === "requesting"
        ? "正在请求麦克风…"
        : recorder.status === "stopping"
          ? "正在整理录音…"
          : recorder.status === "recorded"
            ? "录音已保存，可以试听"
            : recorder.status === "error"
              ? "录音没有开始"
              : "点一下，开始说";

  return (
    <div className="pb-16">
      <div className="mb-5 hidden items-center gap-2 text-[16px] text-muted md:flex">
        <Link href="/practice" className="link-quiet">
          练习
        </Link>
        <span className="text-muted-2">›</span>
        <span>概念精讲</span>
        <span className="text-muted-2">›</span>
        <span className="text-ink-soft">{concept.title}</span>
      </div>

      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 md:mb-6 md:gap-4">
        <div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="heading-serif text-[26px] leading-none md:text-[40px]">{concept.title}</h1>
            <span className="hidden font-label text-[16px] uppercase tracking-[0.18em] text-muted md:inline">{concept.titleEn}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-pill border border-line bg-white/55 p-1">
            <StepPill active={step === "read"} onClick={() => setStep("read")} label="01 精讲" />
            <StepPill active={step === "record"} onClick={() => void goRecord()} label="02 复述" />
            <span className="inline-flex h-8 items-center rounded-pill px-3 text-[16px] text-muted-2">03 复盘</span>
          </div>
          <div className="pill h-9 gap-2 px-4 font-mono text-[16px] tabular-nums text-ink-soft">
            <Clock3 className="h-3.5 w-3.5 text-accent" />
            {fmt(remaining)} <span className="font-sans text-[16px] text-muted">{step === "record" ? "精讲暂停" : "剩余"}</span>
          </div>
          {step === "read" && remaining === 0 ? (
            <button type="button" onClick={restartTimer} className="btn-secondary">重新计时</button>
          ) : null}
        </div>
      </div>

      {step === "read" ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_460px]">
          <article className="card overflow-hidden">
            <div className="p-7 pb-5 md:p-9 md:pb-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-pill bg-accent/12 px-3 py-1 text-[16px] font-medium text-accent-deep">{concept.domain}</span>
                {concept.sources[0] ? (
                  <span className="rounded-pill border border-line bg-white/45 px-3 py-1 text-[16px] text-ink-soft">
                    {concept.sources[0].author ? `${concept.sources[0].author} · ` : ""}
                    {concept.sources[0].title}
                  </span>
                ) : null}
                <span className="rounded-pill border border-line bg-white/45 px-3 py-1 text-[16px] text-ink-soft">
                  精讲 15 分钟
                </span>
              </div>

              <p className="mt-6 text-pretty font-serif text-[19px] leading-[1.9] text-ink md:text-[20px]">
                {content.definition}
              </p>
              <p className="mt-3 max-w-3xl text-[16px] leading-7 text-ink-soft">{content.why}</p>
              <div className="mt-5 rounded-inner border border-accent/25 bg-accent/[0.07] p-4 md:p-5">
                <div className="label-caps mb-2 text-accent-deep">先用大白话说一遍</div>
                <p className="text-[16px] leading-7 text-ink">{plainExplanation}</p>
              </div>
            </div>

            <div className="space-y-6 px-7 pb-6 md:px-9">
              {content.sections.map((section, i) => (
                <section key={`${section.heading}-${i}`} className="grid gap-2 md:grid-cols-[110px_minmax(0,1fr)] md:gap-5">
                  <h2 className="heading-serif text-[16px] leading-7 text-ink">
                    <span className="num mr-2 text-[16px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {section.heading}
                  </h2>
                  <div className="space-y-3">
                    {section.body.map((p, idx) => (
                      <p key={idx} className="text-[16px] leading-[1.95] text-ink-soft">
                        {p}
                      </p>
                    ))}
                    {section.list?.length ? (
                      <ul className="space-y-1.5">
                        {section.list.map((item) => (
                          <li key={item} className="flex gap-2 text-[16px] leading-6 text-ink-soft">
                            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-sage" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {section.quote ? (
                      <blockquote className="rounded-inner border-l-2 border-accent/60 bg-accent/[0.07] px-5 py-4">
                        <p className="font-serif text-[16px] leading-7 text-ink">「{section.quote.text}」</p>
                        <footer className="mt-2 text-[16px] text-muted">— {section.quote.from}</footer>
                      </blockquote>
                    ) : null}
                  </div>
                </section>
              ))}
            </div>

            <div className="border-t border-line bg-white/20 px-7 py-6 md:px-9">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-inner border border-line bg-white/45 p-4">
                  <div className="label-caps mb-1.5">一个例子</div>
                  <p className="text-[16px] leading-6 text-ink-soft">{content.oneExample}</p>
                </div>
                <div className="rounded-inner border border-line bg-white/45 p-4">
                  <div className="label-caps mb-1.5">一个反例</div>
                  <p className="text-[16px] leading-6 text-ink-soft">{content.oneCounter}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-3 rounded-inner border border-accent/20 bg-accent/[0.06] p-4">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-accent-deep" />
                <div>
                  <div className="text-[16px] font-medium text-accent-deep">常见误解</div>
                  <p className="mt-1 text-[16px] leading-6 text-ink-soft">{content.misconception}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-line px-7 py-6 md:px-9">
              <StandardAnswer title={concept.title} text={standardAnswer} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-7 py-4 md:px-9">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[16px] text-muted">相关概念</span>
                {content.related.slice(0, 4).map((r) => (
                  <span key={r} className="pill px-2.5 py-1 text-[16px]">
                    {r}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2 text-[16px] text-muted">
                阅读进度
                <span className="h-1 w-20 overflow-hidden rounded-pill bg-line">
                  <span className="block h-full rounded-pill bg-accent" style={{ width: `${readingProgress}%` }} />
                </span>
                <span className="num">{readingProgress}%</span>
              </div>
            </div>
          </article>

          <aside className="space-y-4">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div className="label-caps">NOTES / 用自己的话记</div>
                <span className="flex items-center gap-1 text-[16px] text-muted">
                  {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3 text-sage" />}
                  {saving ? "保存中" : savedAt ? `已保存 ${savedAt}` : "自动保存"}
                </span>
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={6}
                placeholder="别抄原文。用「它解决什么问题、一个例子、有什么代价」三句话写。"
                className="textarea-base mt-3 min-h-[142px] bg-white/45"
              />
              <p className="mt-2 text-[16px] leading-5 text-muted">笔记在「复述」环节会被隐藏，请先记住结构。</p>
            </div>

            {coachTip ? (
              <div className="card p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="label-caps">COACH / 今日提示</div>
                  <span className="rounded-pill border border-line px-2 py-0.5 text-[12px] text-muted">
                    {coachTip.provider === "openai" ? "AI" : coachTip.provider === "mock-fallback" ? "规则回退" : "规则"}
                  </span>
                </div>
                <p className="mt-2 text-[16px] leading-6 text-ink-soft">{coachTip.brief}</p>
                <details className="mt-2 text-[16px] leading-6 text-muted">
                  <summary className="cursor-pointer select-none">例子与追问</summary>
                  <p className="mt-2 text-ink-soft">{coachTip.example}</p>
                  <p className="mt-1 text-ink-soft">{coachTip.question}</p>
                </details>
              </div>
            ) : null}

            <div className="card p-5">
              <div className="label-caps">PROMPTS / 复述时请回答</div>
              <ol className="mt-3 space-y-2.5">
                {content.prompts.slice(0, 3).map((q, i) => (
                  <li key={q} className="flex gap-3 border-b border-line pb-2.5 text-[16px] leading-6 text-ink-soft last:border-none last:pb-0">
                    <span className="num text-[16px] text-muted">Q{i + 1}</span>
                    {q}
                  </li>
                ))}
              </ol>
            </div>

            <div className="card bg-gradient-to-br from-accent/[0.14] to-white/40 p-5">
              <h2 className="heading-serif text-[18px]">准备好了，就开始说</h2>
              <p className="mt-1.5 text-[16px] leading-5 text-muted">笔记将隐藏，计时 3–5 分钟；说不满 3 分钟也算一次完整训练。</p>
              <button onClick={() => void goRecord()} className="btn-primary mt-4 w-full">
                <Mic className="h-4 w-4" /> 我已理解，开始复述
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_460px]">
          <div className="card overflow-hidden">
              <div className="border-b border-line px-5 py-3.5 md:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="label-caps">02 复述</div>
                    <h2 className="mt-1 heading-serif text-[20px]">合上笔记，说给一个没听过的人</h2>
                  </div>
                  <div className="flex rounded-pill border border-line bg-white/50 p-1 text-[15px]">
                    <button
                      onClick={() => recorder.setInputMode("voice")}
                      className={cn("rounded-pill px-3 py-1.5", recorder.inputMode === "voice" ? "bg-white text-ink shadow-soft" : "text-muted")}
                    >
                      麦克风
                    </button>
                    <button
                      onClick={() => {
                        if (recorder.status === "recording" || recorder.status === "requesting") recorder.stop();
                        recorder.setInputMode("text");
                      }}
                      className={cn("rounded-pill px-3 py-1.5", recorder.inputMode === "text" ? "bg-white text-ink shadow-soft" : "text-muted")}
                    >
                      文字输入
                    </button>
                  </div>
                </div>
              </div>

            <div className="grid gap-6 p-5 md:grid-cols-[280px_minmax(0,1fr)] md:p-6">
              <div className="min-w-0">
                {recorder.inputMode === "voice" ? (
                  <>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => (recorder.status === "recording" ? recorder.stop() : void recorder.start())}
                        disabled={submitting || recorder.finalizing || recorder.status === "requesting" || recorder.status === "stopping"}
                        aria-label={recorder.status === "recording" ? "停止录音" : "开始录音"}
                        className={cn(
                          "relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border transition-all",
                          recorder.status === "recording"
                            ? "border-danger/30 bg-danger/10 text-danger"
                            : "border-accent/25 bg-accent/10 text-accent-deep hover:bg-accent/15",
                          (recorder.status === "requesting" || recorder.status === "stopping") && "opacity-60",
                        )}
                      >
                        {recorder.status === "recording" ? <Square className="h-5 w-5 fill-current" /> : <Mic className="h-6 w-6" />}
                        {recorder.status === "recording" ? <span className="absolute inset-0 animate-ping rounded-full border border-danger/25" /> : null}
                      </button>
                      <div className="min-w-0">
                        <div className="num text-[30px] leading-none tracking-tight text-ink">{fmt(recorder.elapsed)}</div>
                        <div className="mt-1 text-[14px] font-medium text-ink-soft" aria-live="polite">
                          {recorderStatusText}
                        </div>
                        <div className="mt-0.5 text-[12px] text-muted">录音只用于本次转写，不落盘</div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex h-8 flex-1 items-end gap-[3px]" aria-label="实时音量">
                        {Array.from({ length: 12 }).map((_, i) => {
                          const active = recorder.status === "recording";
                          const shaped = Math.max(0, Math.sin((i / 11) * Math.PI));
                          const height = active ? 4 + Math.round(recorder.volume * 26 * (0.5 + shaped * 0.7)) : 3;
                          return (
                            <span
                              key={i}
                              className={cn("w-[4px] rounded-pill transition-[height] duration-100", active ? "bg-accent/80" : "bg-line")}
                              style={{ height: `${Math.min(30, height)}px` }}
                            />
                          );
                        })}
                      </div>
                      <span className="num shrink-0 text-[12px] text-muted">
                        峰值 {Math.round(recorder.stats.peak * 100)}% · 人声 {(recorder.stats.voicedMs / 1000).toFixed(1)}s
                      </span>
                    </div>

                    <MicPanel recorder={recorder} />

                    {recorder.audioUrl && recorder.status !== "recording" ? (
                      <div className="mt-3 rounded-inner border border-line bg-white/50 p-3">
                        <div className="mb-1 flex items-center justify-between text-[12px] text-muted">
                          <span>本次录音 · 可以试听</span>
                          <span className="num">{formatBytes(recorder.audioBytes)}</span>
                        </div>
                        <audio
                          src={recorder.audioUrl}
                          controls
                          className="h-8 w-full"
                          aria-label="试听本次录音"
                        />
                      </div>
                    ) : null}

                    <div className="mt-4 md:hidden">
                      <button
                        onClick={submit}
                        disabled={submitting || (recorder.inputMode === "voice" && recorder.finalizing) || liveTranscript.trim().length < 10 || recorder.status === "recording" || recorder.status === "requesting"}
                        className="btn-primary w-full"
                      >
                        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                        {submitting ? "Judge 正在生成复盘…" : recorder.status === "recording" ? "请先停止录音" : recorder.finalizing && recorder.inputMode === "voice" ? "正在转写…" : "提交，生成复盘"}
                      </button>
                      <p className="mt-1.5 text-center text-[12px] text-muted">提交后生成复盘：评分、逐句改写与下一次的动作。</p>
                    </div>
                  </>
                ) : (
                  <div className="rounded-inner border border-line bg-white/40 p-4">
                    <div className="label-caps mb-2">TEXT / 直接把想说的话打出来</div>
                    <p className="text-[16px] leading-6 text-muted">适合没有麦克风或不想录音的场合。时长按字数估算，评测标准完全一致。</p>
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="transcript" className="text-[16px] font-medium text-ink-soft">
                      {recorder.inputMode === "voice" ? "实时转写（可修改）" : "你的复述"}
                    </label>
                    <div className="flex items-center gap-2">
                      {recorder.inputMode === "voice" ? (
                        <span
                          className={cn(
                            "rounded-pill px-2 py-1 text-[16px]",
                            recorder.transcriptState === "listening" && "bg-sage/10 text-sage",
                            recorder.transcriptState === "finalizing" && "bg-accent/10 text-accent-deep",
                            recorder.transcriptState === "done" && "bg-sage/10 text-sage",
                            recorder.transcriptState === "no-speech" && "bg-danger/10 text-danger",
                            recorder.transcriptState === "device-silent" && "bg-danger/10 text-danger",
                            (recorder.transcriptState === "error" || recorder.transcriptState === "unsupported") && "bg-accent/10 text-accent-deep",
                            (recorder.transcriptState === "idle" || recorder.transcriptState === "connecting") && "bg-white/50 text-muted",
                          )}
                        >
                          {recorder.transcriptState === "connecting"
                            ? "正在连接转写…"
                            : recorder.transcriptState === "listening"
                              ? recorder.chunkCount > 0
                                ? `正在听写 · 第 ${recorder.chunkCount} 段`
                                : "正在听写"
                              : recorder.transcriptState === "finalizing"
                                ? "正在转写…"
                                : recorder.transcriptState === "done"
                                  ? "转写完成"
                                  : recorder.transcriptState === "device-silent"
                                    ? "麦克风没有输入信号"
                                    : recorder.transcriptState === "no-speech"
                                      ? "没有检测到人声"
                                    : recorder.transcriptState === "unsupported"
                                      ? "转写未完成"
                                    : recorder.transcriptState === "error"
                                      ? "转写待重试"
                                      : "等待开始"}
                        </span>
                      ) : null}
                      <span className="num text-[16px] text-muted">{liveTranscript.replace(/\s/g, "").length} 字</span>
                    </div>
                  </div>
                  <textarea
                    id="transcript"
                    readOnly={recorder.inputMode === "voice" && (recorder.finalizing || recorder.status === "recording")}
                    value={liveTranscript}
                    onChange={(e) => (recorder.inputMode === "voice" ? recorder.setTranscript(e.target.value) : setTextTranscript(e.target.value))}
                    rows={5}
                    placeholder={
                      recorder.inputMode === "voice"
                        ? "说话时文字会出现在这里；识别不准可以手动改。"
                        : "例如：程序正义关心的不是结果好不好，而是结果怎么来的……"
                    }
                    className="textarea-base min-h-[130px] bg-white/55 text-[16px] leading-7 md:min-h-[170px]"
                  />
                </div>

                {recorder.inputMode === "voice" && <TranscriptVersions recorder={recorder} />}
                {recorder.issue !== "none" ? (
                  <div role="status" className="mt-3 rounded-inner border border-accent/25 bg-accent/[0.06] p-3 text-[14px] leading-6 text-accent-deep">
                    <p className="font-medium">{MIC_ISSUE_COPY[recorder.issue].title}</p>
                    <p className="mt-0.5 text-ink-soft">{MIC_ISSUE_COPY[recorder.issue].body}</p>
                    <p className="mt-1">{MIC_ISSUE_COPY[recorder.issue].action}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-medium">
                      {recorder.issue === "device-silent" ? (
                        <button onClick={recorder.useSystemDefault} className="inline-flex items-center gap-1.5 underline underline-offset-4">
                          <Mic className="h-3.5 w-3.5" /> 用系统默认设备
                        </button>
                      ) : null}
                      <button
                        onClick={() => {
                          recorder.reset();
                          recorder.setInputMode("text");
                        }}
                        className="inline-flex items-center gap-1.5 underline underline-offset-4"
                      >
                        <Keyboard className="h-3.5 w-3.5" /> 改用文字输入
                      </button>
                      <button onClick={() => void recorder.testMicrophone()} className="inline-flex items-center gap-1.5 underline underline-offset-4">
                        <Mic className="h-3.5 w-3.5" /> 检查麦克风 3 秒
                      </button>
                    </div>
                  </div>
                ) : recorder.transcriptMessage ? (
                  <div className="mt-3 rounded-inner border border-line bg-white/40 p-3 text-[14px] leading-6 text-muted">
                    <div className="flex gap-2">
                      {recorder.finalizing ? <Loader2 className="mt-1 h-4 w-4 animate-spin" /> : null}
                      <span role="status">{recorder.transcriptMessage}</span>
                    </div>
                    {recorder.retryable ? (
                      <button onClick={recorder.retryTranscription} className="mt-2 inline-flex items-center gap-1.5 font-medium text-accent-deep underline underline-offset-4">
                        <RefreshCw className="h-3.5 w-3.5" /> 重试转写
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {recorder.error ? (
                  <div role="alert" className="mt-3 flex gap-2 rounded-inner border border-danger/25 bg-danger/[0.06] p-3 text-[16px] leading-6 text-danger">
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    {recorder.error}
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-inner border border-line bg-white/35 px-4 py-3">
                  <div className="flex items-center gap-4 text-[14px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Pause className="h-4 w-4 text-accent" /> 停顿 {recorder.inputMode === "voice" ? recorder.pauses.length : "自动估算"} 次
                    </span>
                    <span>·</span>
                    <span>{recorder.inputMode === "voice" ? "录音与转写不写入数据库" : "文字直接进入评测"}</span>
                  </div>
                  {recorder.status === "recorded" || recorder.status === "error" ? (
                    <button onClick={recorder.reset} className="inline-flex items-center gap-1.5 text-[14px] text-accent-deep underline-offset-4 hover:underline">
                      <RotateCcw className="h-4 w-4" /> 重录
                    </button>
                  ) : null}
                </div>

                {submitError ? <p className="mt-3 text-[16px] text-danger">{submitError}</p> : null}

                <div className="hidden md:block">
                  <button
                    onClick={submit}
                    disabled={submitting || (recorder.inputMode === "voice" && recorder.finalizing) || liveTranscript.trim().length < 10 || recorder.status === "recording" || recorder.status === "requesting"}
                    className="btn-primary mt-5 w-full"
                  >
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                    {submitting ? "Judge 正在生成复盘…" : recorder.status === "recording" ? "请先停止录音" : "提交，生成复盘"}
                  </button>
                  <p className="mt-2 text-center text-[13px] text-muted">提交后生成复盘：评分、逐句改写与下一次的动作。</p>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <div className="label-caps">PROMPTS / 卡住时看这里</div>
              <ol className="mt-3 space-y-3">
                {content.prompts.slice(0, 3).map((q, i) => (
                  <li key={q} className="flex gap-3 text-[16px] leading-6 text-ink-soft">
                    <span className="num text-[16px] text-accent">{String.fromCharCode(65 + i)}</span>
                    {q}
                  </li>
                ))}
              </ol>
            </div>
            <details className="card p-5">
              <summary className="label-caps cursor-pointer select-none">JUDGE / 复盘会看什么</summary>
              <ul className="mt-3 space-y-2.5 text-[14px] leading-5 text-ink-soft">
                <li className="flex gap-2"><span className="mt-2 h-1 w-1 rounded-full bg-accent" />停顿是否落在该停的地方，而不是句中。</li>
                <li className="flex gap-2"><span className="mt-2 h-1 w-1 rounded-full bg-accent" />有没有用「就是」「然后」填满思考。</li>
                <li className="flex gap-2"><span className="mt-2 h-1 w-1 rounded-full bg-accent" />结构与例子，是否让陌生人也能复述。</li>
              </ul>
            </details>
            <div className="card bg-white/35 p-5">
              <div className="flex items-center gap-2 text-[16px] text-muted">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                {demoMode ? "规则评测 · 本地运行" : "真实模型评测"}
              </div>
              <p className="mt-2 text-[16px] leading-5 text-muted">
                同一个转写文本会得到同样的分数，方便对照训练前后的变化。
              </p>
            </div>
            <button onClick={() => setStep("read")} className="btn-secondary w-full">
              回到精讲
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

function StepPill({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center rounded-pill px-3 text-[16px] transition",
        active ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
      )}
    >
      {label}
    </button>
  );
}

type RecorderApi = ReturnType<typeof useRecorder>;

const EMPTY_MIC_STATE = {
  supported: true,
  label: "",
  deviceId: "",
  readyState: "none" as const,
  muted: false,
  enabled: true,
  contextState: "none" as const,
  sampleRate: null as number | null,
  channelCount: null as number | null,
};

/** 麦克风折叠面板：默认只显示“设备名 + 采集状态”，点开才有设备、实测、回放与自检步骤。 */
function MicPanel({ recorder }: { recorder: RecorderApi }) {
  const mic = recorder.micState ?? EMPTY_MIC_STATE;
  const stateOk = mic.supported && mic.readyState === "live" && !mic.muted && mic.contextState === "running";
  const sampling = recorder.status === "recording" || recorder.status === "requesting";
  const stateLabel = !mic.supported
    ? "浏览器不支持"
    : mic.muted
      ? "系统静音"
      : sampling && mic.readyState === "ended"
        ? "设备已断开"
        : sampling && mic.contextState === "suspended"
          ? "音频被挂起"
          : sampling
            ? "采集正常"
            : "待检测";
  const activeLabel = recorder.selectedDeviceId ? recorder.deviceLabel || recorder.micState?.label || "已选设备" : "系统默认输入";

  return (
    <details className="mt-4 rounded-inner border border-line bg-white/35">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5">
        <span className="flex min-w-0 items-center gap-2 text-[14px] text-ink-soft">
          <Mic className="h-3.5 w-3.5 shrink-0 text-accent" />
          <span className="truncate">{activeLabel}</span>
        </span>
        <span
          className={cn(
            "shrink-0 rounded-pill px-2 py-0.5 text-[12px]",
            stateOk ? "bg-sage/12 text-sage" : "bg-accent/10 text-accent-deep",
          )}
        >
          {stateLabel}
        </span>
      </summary>

      <div className="space-y-2.5 border-t border-line px-3 py-3">
        <p className="text-[12px] leading-5 text-muted">
          {mic.supported
            ? `实际设备：${mic.label || "—"}（ID 后四位 ${idSuffix(mic.deviceId)}）${mic.sampleRate ? ` · ${mic.sampleRate} Hz · ${mic.channelCount ?? 1} 声道` : ""}`
            : "当前浏览器拿不到麦克风列表。"}
        </p>

        <div className="flex gap-2">
          <select
            value={recorder.selectedDeviceId}
            onChange={(event) => recorder.selectDevice(event.target.value)}
            disabled={recorder.status === "recording"}
            aria-label="选择麦克风"
            className="h-9 min-w-0 flex-1 rounded-inner border border-line bg-white/55 px-2 text-[14px] text-ink-soft outline-none"
          >
            {recorder.devices.map((device) => (
              <option key={device.deviceId || "default"} value={device.deviceId}>
                {device.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={recorder.useSystemDefault}
            disabled={!recorder.selectedDeviceId}
            className="shrink-0 rounded-pill border border-line px-3 text-[13px] text-ink-soft transition hover:bg-white/60 disabled:opacity-40"
          >
            用默认
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void recorder.testMicrophone()}
            disabled={recorder.testingMic || recorder.status === "recording"}
            className="inline-flex items-center gap-1.5 rounded-pill bg-accent/10 px-3 py-1.5 text-[13px] font-medium text-accent-deep transition hover:bg-accent/15 disabled:opacity-50"
          >
            {recorder.testingMic ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mic className="h-3.5 w-3.5" />}
            {recorder.testingMic ? "正在检测…" : "检查麦克风 3 秒"}
          </button>
          <button
            type="button"
            onClick={() => void recorder.refreshDevices()}
            className="inline-flex items-center gap-1.5 rounded-pill border border-line px-3 py-1.5 text-[13px] text-muted transition hover:bg-white/60"
          >
            <RefreshCw className="h-3.5 w-3.5" /> 刷新设备
          </button>
        </div>

        {recorder.deviceNotice ? <p className="text-[12px] leading-5 text-accent-deep">{recorder.deviceNotice}</p> : null}

        {recorder.micTest ? (
          <div
            className={cn(
              "rounded-inner border p-2.5 text-[12px] leading-5",
              recorder.micTest.ok ? "border-sage/30 bg-sage/8 text-sage" : "border-danger/25 bg-danger/[0.05] text-danger",
            )}
          >
            <p className="font-medium">{recorder.micTest.message}</p>
            <p className="mt-0.5 text-muted">{recorder.micTest.detail}</p>
            <p className="mt-0.5 text-muted">
              峰值 {Math.round(recorder.micTest.peak * 100)}% · 人声占比 {Math.round(recorder.micTest.voicedRatio * 100)}%
            </p>
            {recorder.micTest.audioUrl ? (
              <audio src={recorder.micTest.audioUrl} controls className="mt-1.5 h-8 w-full" aria-label="回放刚才 3 秒" />
            ) : null}
          </div>
        ) : (
          <p className="text-[12px] leading-5 text-muted">点「检查麦克风 3 秒」：录一段并回放，确认真的是这个设备在收音。</p>
        )}

        <ol className="grid gap-1 text-[12px] leading-5 text-muted">
          {MIC_CHECK_STEPS.map((step) => (
            <li key={step}>· {step}</li>
          ))}
        </ol>

      </div>
    </details>
  );
}
