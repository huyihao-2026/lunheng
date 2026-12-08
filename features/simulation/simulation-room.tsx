"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Loader2, Mic, Send, Square, Timer, Waves } from "lucide-react";
import type { SimulationScenario, SimulationTurn } from "@/lib/simulation/engine";
import { useRecorder } from "@/features/training/use-recorder";
import { finishSimulationSession } from "@/features/simulation/actions";
import { cn } from "@/lib/utils";

type Scores = { logic: number; stability: number; clarity: number; risk: string };
type ChatMessage = { id: string; role: "interviewer" | "user"; text: string; durationSec?: number };

const MODES = [
  { key: "行为", label: "行为面", desc: "讲经历、讲选择" },
  { key: "技术", label: "技术面", desc: "追问方案与细节" },
  { key: "压力", label: "压力面", desc: "打断 / 质疑 / 限时" },
  { key: "群面", label: "群面", desc: "多角色博弈（P1）" },
];

function formatClock(total: number) {
  const s = Math.max(0, Math.floor(total));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function SimulationRoom({
  sessionId,
  scenario,
  candidateName,
  initialTurns,
  remainingSec,
  initialScores,
}: {
  sessionId: string;
  scenario: SimulationScenario;
  candidateName: string;
  initialTurns: SimulationTurn[];
  remainingSec: number;
  initialScores: Scores;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialTurns.map((t) => ({ id: t.id, role: t.role === "user" ? "user" : "interviewer", text: t.text })),
  );
  const [answer, setAnswer] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [scores, setScores] = useState<Scores>(initialScores);
  const [hint, setHint] = useState("");
  const [hintVisible, setHintVisible] = useState(false);
  const [remaining, setRemaining] = useState(remainingSec);
  const [round, setRound] = useState(1);
  const [followUpSec, setFollowUpSec] = useState(0);
  const [error, setError] = useState("");
  const [inputMode, setInputMode] = useState<"voice" | "text">("text");
  const [aiProvider, setAiProvider] = useState<"mock" | "openai" | "mock-fallback">("mock");
  const recorder = useRecorder();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const answerCount = messages.filter((m) => m.role === "user").length;
  const followUpCount = Math.max(0, messages.filter((m) => m.role === "interviewer").length - 1);

  useEffect(() => {
    const timer = window.setInterval(() => setRemaining((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (followUpSec <= 0) return;
    const timer = window.setInterval(() => setFollowUpSec((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [followUpSec]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, streamText]);

  useEffect(() => {
    if (recorder.transcript) setAnswer(recorder.transcript);
  }, [recorder.transcript]);

  async function send(text: string) {
    const value = text.trim();
    if (value.length < 6) {
      setError("至少说一句完整的话，面试官才好追问。");
      return;
    }
    setError("");
    setStreaming(true);
    setStreamText("");
    setHintVisible(false);
    const userMessage: ChatMessage = {
      id: `local-${Date.now()}`,
      role: "user",
      text: value,
      durationSec: recorder.elapsed > 0 ? Math.round(recorder.elapsed) : Math.max(20, Math.round(value.length / 3.3)),
    };
    setMessages((prev) => [...prev, userMessage]);
    setAnswer("");

    try {
      const response = await fetch(`/api/simulation/sessions/${sessionId}/turn`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answer: value,
          durationSec: userMessage.durationSec ?? 0,
          pauses: recorder.pauses,
        }),
      });
      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => ({}))) as { error?: string; reportUrl?: string };
        if (data.reportUrl) window.location.href = data.reportUrl;
        throw new Error(data.error ?? "面试官没有回应，请稍后再试。");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";
      while (true) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(chunk, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const event of events) {
          const line = event.trim().replace(/^data:\s*/, "");
          if (!line) continue;
          let payload: {
            type: string;
            text?: string;
            message?: SimulationTurn;
            scores?: Scores;
            hint?: string;
            isFollowUp?: boolean;
            round?: number;
            provider?: "mock" | "openai" | "mock-fallback";
          };
          try {
            payload = JSON.parse(line) as typeof payload;
          } catch {
            continue;
          }
          if (payload.type === "start" && payload.provider) setAiProvider(payload.provider);
          if (payload.type === "delta" && payload.text) {
            assembled += payload.text;
            setStreamText(assembled);
          }
          if (payload.type === "done" && payload.message) {
            setMessages((prev) => [
              ...prev,
              { id: payload.message?.id ?? `i-${Date.now()}`, role: "interviewer", text: payload.message?.text ?? assembled },
            ]);
            setStreamText("");
            if (payload.scores) setScores(payload.scores);
            if (payload.hint) setHint(payload.hint);
            if (typeof payload.round === "number") setRound(payload.round);
            if (payload.isFollowUp) setFollowUpSec(30);
            if (payload.provider) setAiProvider(payload.provider);
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "网络中断，回答没有送达。");
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
    } finally {
      setStreaming(false);
      setStreamText("");
      recorder.reset();
    }
  }

  async function toggleMic() {
    if (recorder.status === "recording") {
      recorder.stop();
      setInputMode("text");
    } else {
      setInputMode("voice");
      await recorder.start();
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1560px] px-5 pb-10 pt-7 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-caps text-muted">SIMULATION / 面试房间</p>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <h1 className="font-serif text-[38px] leading-tight md:text-[46px]">
              {scenario.mode}面 · {scenario.title.split("·")[0]?.trim()}
            </h1>
            <span className="text-[16px] text-muted">
              第 {round} 题 / 共 {questionsTotal(scenario)} 题 · {scenario.role}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-white/60 px-3 py-1.5 font-mono text-[16px] text-ink-soft">
            <Timer className="h-3.5 w-3.5" /> 剩余 {formatClock(remaining)}
          </span>
          <span className="rounded-pill bg-accent/10 px-3 py-1.5 text-[16px] text-accent-deep">
            {scenario.mode}面
          </span>
          <form action={finishSimulationSession}>
            <input type="hidden" name="sessionId" value={sessionId} />
            <button
              type="submit"
              disabled={streaming || answerCount === 0}
              className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-white/70 px-4 py-2 text-[16px] text-ink-soft transition hover:border-accent/40 hover:text-accent-deep disabled:cursor-not-allowed disabled:opacity-40"
            >
              结束面试 <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[280px_minmax(0,1fr)_304px]">
        <aside className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#5E5347] font-serif text-[26px] text-white">
                {scenario.persona.slice(0, 1)}
              </div>
              <div>
                <p className="font-serif text-[20px]">{scenario.persona.split(/[，,。]/)[0]}</p>
                <p className="mt-0.5 text-[16px] text-muted">{scenario.role}</p>
                <p className="mt-1 flex items-center gap-1.5 text-[16px] text-sage">
                  <span className="h-1.5 w-1.5 rounded-full bg-sage" /> AI 面试官 · 已就绪
                </p>
              </div>
            </div>

            <p className="label-caps mt-6 text-muted">MODE / 面试模式</p>
            <div className="mt-3 space-y-1.5">
              {MODES.map((mode) => {
                const active = scenario.mode === mode.key;
                return (
                  <div
                    key={mode.key}
                    className={cn(
                      "rounded-inner border px-3 py-2.5",
                      active ? "border-accent/40 bg-accent/10" : "border-transparent",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className={cn("text-[16px]", active ? "font-medium text-ink" : "text-muted")}>{mode.label}</span>
                      {active ? <span className="text-[16px] text-accent-deep">进行中</span> : null}
                    </div>
                    <p className="mt-0.5 text-[16px] text-muted-2">{mode.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[16px]">
              <div>
                <p className="text-muted-2">场景</p>
                <p className="mt-1 text-[16px] leading-5 text-ink-soft">{scenario.orgStyle}</p>
              </div>
              <div>
                <p className="text-muted-2">难度</p>
                <p className="mt-1 text-accent">
                  {"●".repeat(scenario.mode === "压力" ? 4 : 3)}
                  <span className="text-line-strong">{"●".repeat(scenario.mode === "压力" ? 0 : 1)}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="card-flat p-4">
            <p className="label-caps text-muted">JOB / 岗位</p>
            <p className="mt-2 text-[16px] leading-6 text-ink-soft">
              {candidateName} · 校招 · {scenario.language === "en" ? "英文" : "中文"}
            </p>
            <p className="mt-1 text-[16px] leading-5 text-muted-2">面试官已读取你的场景卡，不会问与岗位无关的问题。</p>
          </div>
        </aside>

        <section className="card flex min-h-[620px] flex-col overflow-hidden xl:max-h-[660px]">
          <div className="flex items-center justify-between border-b border-line px-5 py-3 text-[16px] text-muted">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent/10 px-2.5 py-1 text-accent-deep">{scenario.mode}面</span>
              <span>追问 {followUpCount} 次</span>
              <span className="rounded-full bg-line/60 px-2 py-0.5 text-[12px] text-muted">
                {aiProvider === "openai" ? "AI" : aiProvider === "mock-fallback" ? "规则回退" : "规则"}
              </span>
            </div>
            <span className="flex items-center gap-1.5">
              <span className={cn("h-1.5 w-1.5 rounded-full", recorder.status === "recording" ? "animate-pulse bg-danger" : "bg-muted-2")} />
              {recorder.status === "recording" ? `录音中 · 已转写 ${answer.length} 字` : "麦克风待命"}
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.map((message) =>
              message.role === "interviewer" ? (
                <div key={message.id} className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5E5347] font-serif text-[16px] text-white">
                    {scenario.persona.slice(0, 1)}
                  </span>
                  <div className="max-w-[86%]">
                    <p className="mb-1 text-[16px] text-muted">
                      面试官 · {scenario.persona.split(/[，,。]/)[0]} <span className="ml-2 text-muted-2">刚刚</span>
                    </p>
                    <div className="rounded-[18px] rounded-tl-md bg-white/75 px-4 py-3 text-[16px] leading-7 text-ink-soft shadow-soft">
                      {message.text}
                    </div>
                  </div>
                </div>
              ) : (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[80%]">
                    <p className="mb-1 text-right text-[16px] text-muted">
                      你 {message.durationSec ? `· ${formatClock(message.durationSec)}` : ""} ·{" "}
                      {message.durationSec
                        ? `${Math.round((message.text.length / Math.max(1, message.durationSec)) * 60)} 字/分`
                        : "文字"}
                    </p>
                    <div className="rounded-[18px] rounded-tr-md bg-accent/10 px-4 py-3 text-[16px] leading-7 text-ink-soft">
                      {message.text}
                    </div>
                  </div>
                </div>
              ),
            )}

            {streamText ? (
              <div className="flex items-start gap-2.5">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#5E5347] font-serif text-[16px] text-white">
                  {scenario.persona.slice(0, 1)}
                </span>
                <div className="max-w-[86%] rounded-[18px] rounded-tl-md bg-white/75 px-4 py-3 text-[16px] leading-7 text-ink-soft shadow-soft">
                  {streamText}
                  <span className="ml-0.5 inline-block h-4 w-1 animate-pulse-soft bg-accent align-middle" />
                </div>
              </div>
            ) : null}

            {followUpSec > 0 ? (
              <div className="ml-9 flex items-center gap-2 text-[16px] text-muted">
                <div className="h-1 w-32 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-danger/70 transition-all" style={{ width: `${(followUpSec / 30) * 100}%` }} />
                </div>
                {followUpSec} 秒内给出直接回答
              </div>
            ) : null}

            <div ref={bottomRef} />
          </div>

          <div className="border-t border-line px-5 py-3">
            {hintVisible && hint ? (
              <div className="mb-2 flex items-start gap-2 rounded-inner bg-sage/10 px-3 py-2 text-[16px] leading-5 text-sage">
                <Waves className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {hint}
              </div>
            ) : null}
            {error ? <p className="mb-2 text-[16px] text-danger">{error}</p> : null}
            <div className="flex items-end gap-2">
              <button
                type="button"
                aria-label={recorder.status === "recording" ? "停止录音" : "开始录音"}
                onClick={toggleMic}
                disabled={streaming}
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition",
                  recorder.status === "recording"
                    ? "border-danger/30 bg-danger text-white"
                    : "border-line bg-white/70 text-ink-soft hover:border-accent/40 hover:text-accent-deep",
                )}
              >
                {recorder.status === "recording" ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <div className="min-w-0 flex-1">
                <textarea
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) void send(answer);
                  }}
                  rows={2}
                  placeholder={recorder.status === "recording" ? "正在听…也可以直接改文字" : "输入你的回答，或点左侧麦克风说话"}
                  className="input-base min-h-[48px] w-full resize-none py-2.5 text-[16px] leading-6"
                />
                <div className="mt-1 flex items-center justify-between text-[16px] text-muted-2">
                  <span>
                    {recorder.error ||
                      (inputMode === "voice"
                        ? recorder.transcriptState === "no-speech"
                          ? "没有检测到人声，请检查麦克风或直接输入"
                          : recorder.transcriptState === "finalizing"
                            ? "正在整理文字…"
                            : recorder.transcriptState === "listening"
                              ? recorder.chunkCount > 0
                                ? `正在听写 · 第 ${recorder.chunkCount} 段`
                                : "正在听写…"
                              : "录音只用于转写，不保存音频"
                        : "Ctrl/⌘ + Enter 发送")}
                  </span>
                  <span className="flex items-center gap-2">
                    {recorder.retryable ? (
                      <button
                        type="button"
                        onClick={recorder.retryTranscription}
                        className="text-[16px] text-accent-deep underline underline-offset-4"
                      >
                        重试转写
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setHintVisible((v) => !v)}
                      disabled={!hint}
                      className="rounded-full border border-line px-2 py-0.5 text-[16px] text-muted transition hover:text-accent-deep disabled:opacity-40"
                    >
                      提示 1/1
                    </button>
                    <button
                      type="button"
                      onClick={() => void send("这个问题我暂时没有例子，想先换一个角度。")}
                      disabled={streaming}
                      className="text-[16px] text-muted hover:text-ink disabled:opacity-40"
                    >
                      跳过
                    </button>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void send(answer)}
                disabled={streaming || answer.trim().length < 6}
                className="flex h-11 shrink-0 items-center gap-1.5 rounded-pill bg-accent px-4 text-[16px] font-medium text-white shadow-soft transition hover:bg-accent-deep disabled:cursor-not-allowed disabled:opacity-40"
              >
                {streaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                提交回答
              </button>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <p className="label-caps text-muted">LIVE SCORE / 实时评估</p>
              <span className="text-[16px] text-muted-2">随回答更新</span>
            </div>
            <div className="mt-4 space-y-4">
              {[
                { label: "逻辑结构", value: scores.logic },
                { label: "抗压稳定", value: scores.stability },
                { label: "表达清晰", value: scores.clarity },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex items-end justify-between text-[16px]">
                    <span className="text-ink-soft">{item.label}</span>
                    <span className="font-mono text-[16px] text-ink">{item.value}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        item.value < 65 ? "bg-danger/80" : item.value > 80 ? "bg-sage" : "bg-accent",
                      )}
                      style={{ width: `${Math.max(4, Math.min(100, item.value))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className={cn("mt-4 rounded-inner p-3 text-[16px] leading-5", scores.stability < 65 ? "bg-danger/10 text-danger" : "bg-sage/10 text-sage")}>
              <p className="font-medium">{scores.stability < 65 ? "抗压偏低" : "状态稳定"}</p>
              <p className="mt-1 opacity-90">{scores.risk}</p>
            </div>
          </div>

          <div className="card-flat p-4">
            <p className="label-caps text-muted">AGENT / 轨迹</p>
            <ul className="mt-3 space-y-2 text-[16px] leading-5 text-muted">
              <li className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-sage" /> 已读取场景卡与评分 rubric</li>
              <li className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-accent" /> {streaming ? "正在根据你的回答生成追问…" : "等待你的回答"}</li>
              <li className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-muted-2" /> 第 {round} / {questionsTotal(scenario)} 轮</li>
            </ul>
          </div>

          <div className="card-flat p-4">
            <p className="label-caps text-muted">RUBRIC / 本场看什么</p>
            <ul className="mt-3 space-y-1.5 text-[16px] leading-5 text-ink-soft">
              {scenario.rubric.slice(0, 5).map((item) => (
                <li key={item.key} className="flex gap-2">
                  <span className="text-accent">·</span>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function questionsTotal(scenario: SimulationScenario) {
  return Math.max(6, scenario.questions.length);
}
