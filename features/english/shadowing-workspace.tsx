"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Headphones, Mic, Pause, Play, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRecorder } from "@/features/training/use-recorder";
import { MicSource } from "@/components/voice/mic-source";
import { scoreShadowing, type ShadowResult } from "@/lib/english/shadowing";
import type { ShadowSentence } from "@/lib/data/shadowing";
import { cn } from "@/lib/utils";

const CHINESE_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];

function sentenceNumber(id: number) {
  return CHINESE_DIGITS[id] ?? String(id);
}

function speak(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

function renderSentence(text: string, highlights: string[] = []) {
  return text.split(/(\s+)/).map((token, i) => {
    const clean = token.replace(/[^a-zA-Z']/g, "").toLowerCase();
    if (highlights.includes(clean)) {
      return (
        <span key={i} className="rounded-[4px] bg-accent/15 px-0.5">
          {token}
        </span>
      );
    }
    return <span key={i}>{token}</span>;
  });
}

function barTone(score: number) {
  if (score < 60) return "bg-danger";
  if (score < 80) return "bg-accent";
  return "bg-sage";
}

export function ShadowingWorkspace({
  sentence,
  total,
  index,
}: {
  sentence: ShadowSentence;
  total: number;
  index: number;
}) {
  const recorder = useRecorder({ lang: "en" });
  const [result, setResult] = useState<ShadowResult | null>(null);
  const startedAtRef = useRef(0);
  const [manual, setManual] = useState("");
  const [showText, setShowText] = useState(false);
  const [tutor, setTutor] = useState<{
    corrections: { phrase: string; issue: string; fix: string }[];
    pronunciationTip: string;
    rewrite: string;
    provider: "mock" | "openai" | "mock-fallback";
  } | null>(null);
  const [tutorLoading, setTutorLoading] = useState(false);
  const [scoring, setScoring] = useState(false);
  const pendingDurationRef = useRef(0);

  const phonemes = result?.phonemes ?? sentence.phonemes;
  const nextIndex = sentence.id >= total ? 1 : sentence.id + 1;
  const score = result?.overall ?? 0;
  const confidence = result && result.totalWords ? Math.round((result.matchedWords / result.totalWords) * 100) : null;

  function begin() {
    setResult(null);
    setTutor(null);
    setShowText(false);
    startedAtRef.current = Date.now();
    void recorder.start();
  }

  async function loadTutor(next: ShadowResult, transcript: string) {
    setTutorLoading(true);
    try {
      const response = await fetch("/api/english/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sentenceId: sentence.id,
          transcript,
          scores: { accuracy: next.accuracy, stress: next.stress, fluency: next.fluency },
        }),
      });
      if (!response.ok) return;
      setTutor(await response.json());
    } finally {
      setTutorLoading(false);
    }
  }

  function finish() {
    const duration = Math.max(1, (Date.now() - startedAtRef.current) / 1000);
    pendingDurationRef.current = duration;
    setScoring(true);
    recorder.stop();
  }

  useEffect(() => {
    if (!pendingDurationRef.current) return;
    if (recorder.status !== "recorded") return;
    if (["device-silent", "no-speech", "error"].includes(recorder.transcriptState)) {
      pendingDurationRef.current = 0;
      setScoring(false);
      return;
    }
    if (recorder.transcriptState !== "done" && recorder.transcriptState !== "error") return;
    const duration = pendingDurationRef.current;
    pendingDurationRef.current = 0;
    setScoring(false);
    const transcript = recorder.transcript.trim();
    const next = scoreShadowing(sentence, transcript, duration);
    setResult(next);
    if (transcript.length > 0) void loadTutor(next, transcript);
  }, [recorder.status, recorder.transcriptState, recorder.transcript, sentence]);

  function scoreManual() {
    const words = manual.trim().split(/\s+/).filter(Boolean).length;
    const duration = Math.max(2, words / 2.2);
    recorder.setTranscript(manual);
    const next = scoreShadowing(sentence, manual, duration);
    setResult(next);
    void loadTutor(next, manual);
  }

  const waveform = Array.from({ length: 34 }, (_, i) => {
    const stress = sentence.stress[i % sentence.stress.length] ?? 1;
    return 7 + stress * 7 + ((i * 13) % 7);
  });

  return (
    <div className="space-y-4 pb-24 lg:pb-0">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_392px]">
        <section className="card overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-7 py-4">
            <div className="flex items-center gap-4 text-[16px] text-muted">
              <span className="text-ink-soft">原声 · 美音</span>
              <span>语速 0.9×</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speak(sentence.text, 0.9)}
                className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-white/40 px-3 py-1.5 text-[16px] text-ink-soft transition hover:bg-white/70"
              >
                <Volume2 className="h-3 w-3" /> 原音
              </button>
              <button
                type="button"
                onClick={() => speak(sentence.text, 0.62)}
                className="inline-flex items-center gap-1.5 rounded-pill border border-line px-3 py-1.5 text-[16px] text-muted transition hover:bg-white/50"
              >
                <Headphones className="h-3 w-3" /> 慢速
              </button>
            </div>
          </header>

          <div className="px-8 pb-4 pt-6">
            <p className="font-serif text-[32px] leading-[1.5] tracking-[-0.01em] text-ink md:text-[38px]">
              {renderSentence(sentence.text, sentence.highlights)}
            </p>
            <p className="mt-2 font-label text-[16px] text-muted">{sentence.ipa}</p>
            <p className="mt-2 text-[16px] text-muted">{sentence.translation}</p>

            <div className="mt-5 flex h-16 items-end gap-1.5 border-b border-line px-1 pb-2">
              {waveform.map((h, i) => (
                <span
                  key={i}
                  className={cn("flex-1 rounded-t-[2px]", i % 7 === 0 ? "bg-accent" : "bg-[rgba(74,58,42,0.16)]")}
                  style={{ height: `${h * 1.9}px` }}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[16px] text-muted">
              <span>重音</span>
              <span>连读</span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4 border-t border-line pt-3">
              <div>
                <p className="text-[16px] text-muted">本次得分</p>
                <p className="num mt-1 text-[26px] text-ink">{result ? score : "—"}</p>
              </div>
              <div>
                <p className="text-[16px] text-muted">录音时长</p>
                <p className="num mt-1 text-[26px] text-ink">
                  {recorder.elapsed ? `${recorder.elapsed.toFixed(0).padStart(2, "0")}s` : "—"}
                </p>
              </div>
              <div>
                <p className="text-[16px] text-muted">识别置信度</p>
                <p className="num mt-1 text-[26px] text-ink">{confidence != null ? `${confidence}%` : "—"}</p>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-9 gap-2 text-[16px]"
                disabled={!recorder.audioUrl}
                onClick={() => {
                  if (recorder.audioUrl) void new Audio(recorder.audioUrl).play();
                }}
              >
                <Headphones className="h-3.5 w-3.5" /> 听我的录音
              </Button>
              <Button type="button" className="h-9 gap-2 bg-accent text-white hover:bg-accent-deep" onClick={recorder.status === "recording" ? finish : begin}>
                {recorder.status === "recording" ? <Pause className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                {scoring ? recorder.finalizing ? recorder.transcriptMessage : "正在评分…" : recorder.status === "recording" ? "结束并评分" : "跟读这一句"}
              </Button>
              <button
                type="button"
                onClick={() => {
                  recorder.reset();
                  setResult(null);
                }}
                className="inline-flex h-9 items-center gap-1.5 px-2 text-[16px] text-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 重来
              </button>
              <button type="button" onClick={() => setShowText((v) => !v)} className="text-[16px] text-muted underline decoration-line underline-offset-4">
                没有麦克风？手动输入
              </button>
            </div>

            <details className="mt-4 rounded-inner border border-line bg-white/30 px-3 py-2">
              <summary className="cursor-pointer text-[15px] text-muted">输入设备与麦克风检测</summary>
              <div className="mt-2">
                <MicSource
                  compact
                  devices={recorder.devices}
                  selectedDeviceId={recorder.selectedDeviceId}
                  deviceLabel={recorder.deviceLabel}
                  onSelect={recorder.selectDevice}
                  onTest={() => void recorder.testMicrophone()}
                  testing={recorder.testingMic}
                  micTest={recorder.micTest}
                  disabled={recorder.status === "recording"}
                />
              </div>
            </details>

            {showText ? (
              <div className="mt-3 rounded-inner border border-line bg-white/40 p-3">
                <textarea
                  value={manual}
                  onChange={(e) => setManual(e.target.value)}
                  rows={2}
                  placeholder="输入你刚才读出的英文，系统按词重合与时长评分。"
                  className="w-full resize-none bg-transparent text-[16px] leading-5 text-ink outline-none placeholder:text-muted"
                />
                <div className="mt-2 flex justify-end">
                  <Button type="button" variant="outline" className="h-8 text-[16px]" onClick={scoreManual} disabled={!manual.trim()}>
                    用这段文字评分
                  </Button>
                </div>
              </div>
            ) : null}

            {recorder.status === "recording" ? (
              <p className="mt-2 flex items-center gap-2 text-[16px] text-accent">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> 正在录音，说完点「结束并评分」
              </p>
            ) : null}
            {recorder.error ? <p className="mt-2 text-[16px] text-danger">{recorder.error}</p> : null}
            {["device-silent", "no-speech", "error"].includes(recorder.transcriptState) ? (
              <p role="status" className="mt-2 text-[16px] leading-6 text-danger">
                {recorder.transcriptMessage || "没有识别到朗读内容，请重录或改用文字。"}
              </p>
            ) : null}
            {result ? <p className="mt-2 text-[16px] leading-4 text-muted">{result.note}</p> : null}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="label-caps">PHONEME / 音素诊断</span>
              <span className="text-[16px] text-muted">{result ? "逐音对比" : "目标音素"}</span>
            </div>
            <div className="mt-3 space-y-3">
              {phonemes.map((p) => (
                <div key={`${p.symbol}-${p.word}`}>
                  <div className="flex items-center justify-between text-[16px]">
                    <span className="text-ink-soft">
                      <span className="text-danger">{p.symbol}</span> {p.word}
                    </span>
                    <span className="num text-[16px] text-muted">{result ? p.score : "待录音"}</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-pill bg-[rgb(var(--track-rgb)/0.55)]">
                    {result ? <div className={cn("h-full rounded-pill", barTone(p.score))} style={{ width: `${p.score}%` }} /> : null}
                  </div>
                  <p className="mt-1 text-[16px] leading-4 text-muted">{p.tip}</p>
                </div>
              ))}
            </div>
          </section>

          {result ? (
            <section className="card px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="label-caps">TUTOR / 这遍怎么改</span>
                <span className="text-[12px] text-muted">
                  {tutorLoading ? "分析中…" : tutor?.provider === "openai" ? "AI" : tutor?.provider === "mock-fallback" ? "规则回退" : "规则"}
                </span>
              </div>
              {tutorLoading ? (
                <p className="mt-3 text-[16px] text-muted">正在看你的转写与这三项分数…</p>
              ) : tutor ? (
                <div className="mt-3 space-y-2.5">
                  <p className="text-[16px] leading-6 text-ink-soft">{tutor.pronunciationTip}</p>
                  {tutor.corrections.slice(0, 3).map((item, index) => (
                    <div key={`${item.phrase}-${index}`} className="rounded-inner border border-line px-3 py-2">
                      <p className="text-[16px] text-muted line-through">{item.phrase}</p>
                      <p className="mt-1 text-[16px] text-ink">{item.fix}</p>
                      <p className="mt-1 text-[16px] leading-4 text-muted">{item.issue}</p>
                    </div>
                  ))}
                  <p className="text-[16px] text-muted">更顺的一句：{tutor.rewrite}</p>
                </div>
              ) : (
                <p className="mt-3 text-[16px] text-muted">录一遍或输入整句后，这里会给出最多三条修正。</p>
              )}
            </section>
          ) : null}

          {sentence.fixes.length ? (
            <section className="card px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="label-caps">CHINGLISH / 中式表达修正</span>
                <span className="text-[16px] text-danger">{sentence.fixes.length} 处</span>
              </div>
              <div className="mt-2 space-y-2.5">
                {sentence.fixes.map((fix) => (
                  <div key={fix.wrong} className="rounded-inner border border-danger/15 bg-danger/5 px-3 py-2.5">
                    <p className="text-[16px] text-danger line-through decoration-danger/40">{fix.wrong}</p>
                    <p className="mt-1 text-[16px] text-sage">{fix.right}</p>
                    <p className="mt-1 text-[16px] leading-4 text-muted">{fix.why}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section
            className="card px-5 py-4"
            style={{
              background:
                "linear-gradient(180deg, rgb(var(--accent-rgb) / 0.10), rgb(var(--surface-rgb) / 0.70))",
            }}
          >
            <span className="label-caps">NEXT / 下一句建议</span>
            <p className="mt-3 font-serif text-[16px] leading-6 text-ink">{sentence.next.text}</p>
            <p className="mt-1 text-[16px] text-muted">{sentence.next.translation}</p>
            <Link
              href={`/english/shadowing?i=${nextIndex}`}
              className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-pill bg-accent text-[16px] text-white transition hover:bg-accent-deep"
            >
              直接进入 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </aside>
      </div>

      <section className="card grid gap-5 px-7 py-4 md:grid-cols-3">
        {[
          { label: "发音准确", value: result?.accuracy ?? 0, tone: "accent" as const },
          { label: "重音节奏", value: result?.stress ?? 0, tone: "accent" as const },
          { label: "流利连贯", value: result?.fluency ?? 0, tone: "sage" as const },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <span className="w-16 shrink-0 text-[16px] text-muted">{item.label}</span>
            <div className="flex-1">
              <Progress value={item.value} tone={item.tone} />
            </div>
            <span className="num w-7 text-right text-[16px] text-ink">{result ? item.value : "—"}</span>
          </div>
        ))}
      </section>

      <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 flex items-center gap-2 border-t border-line bg-card/95 px-3 py-2 shadow-[0_-8px_24px_rgb(var(--shadow-rgb)/0.12)] backdrop-blur lg:hidden">
        <Button
          type="button"
          variant="outline"
          className="h-12 flex-1 gap-1.5 px-2 text-[16px]"
          disabled={!recorder.audioUrl}
          onClick={() => {
            if (recorder.audioUrl) void new Audio(recorder.audioUrl).play();
          }}
        >
          <Headphones className="h-4 w-4" /> 听录音
        </Button>
        <Button
          type="button"
          className="h-12 flex-[1.4] gap-1.5 bg-accent px-3 text-[16px] text-white hover:bg-accent-deep"
          onClick={recorder.status === "recording" ? finish : begin}
        >
          {recorder.status === "recording" ? <Pause className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {recorder.status === "recording" ? "结束评分" : "跟读这句"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-12 px-3 text-[16px]"
          onClick={() => {
            recorder.reset();
            setResult(null);
          }}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center justify-between text-[16px] text-muted">
        <span>
          句 {String(index).padStart(2, "0")} · {sentence.focus} · {sentence.level}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Play className="h-3 w-3 text-accent" /> 录音只存在本页内存，刷新即丢弃
        </span>
      </div>
    </div>
  );
}
