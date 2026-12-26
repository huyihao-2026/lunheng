"use client";

import { TranscriptVersions } from "@/features/training/transcript-versions";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock3, Mic, RefreshCw, Sparkles, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRecorder } from "@/features/training/use-recorder";
import { MicSource } from "@/components/voice/mic-source";
import { submitTopicSession } from "@/features/topic/actions";

type TopicView = {
  id: string;
  code: string;
  title: string;
  category: string;
  difficulty: string;
  background: string;
  requirement: string;
  angles: string[];
  followUps: string[];
};

const WAVE = [8, 15, 22, 12, 28, 18, 34, 10, 24, 30, 14, 20, 36, 12, 26, 17, 31, 9, 23, 28, 15, 33, 19, 11, 27, 21, 35, 13, 25, 29];

function fmt(sec: number) {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function TopicWorkspace({
  topic,
  sessionId,
  remaining,
}: {
  topic: TopicView;
  sessionId: string;
  remaining: number;
}) {
  const recorder = useRecorder({ context: topic.title });
  const recorderRef = useRef(recorder);
  recorderRef.current = recorder;
  const [stage, setStage] = useState<"prep" | "statement">("prep");
  const [prepLeft, setPrepLeft] = useState(30);
  const [statementLeft, setStatementLeft] = useState(180);
  const [statementStart, setStatementStart] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [timeUp, setTimeUp] = useState(false);

  useEffect(() => {
    if (stage !== "prep") return;
    const timer = window.setInterval(() => {
      setPrepLeft((v) => {
        if (v <= 1) {
          window.clearInterval(timer);
          setStage("statement");
          setStatementStart(Date.now());
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== "statement") return;
    const timer = window.setInterval(() => {
      const left = 180 - Math.floor((Date.now() - statementStart) / 1000);
      setStatementLeft(Math.max(0, left));
      if (left <= 0) {
        setTimeUp(true);
        if (recorderRef.current.status === "recording") recorderRef.current.stop();
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [stage, statementStart]);

  const transcript = recorder.transcript;
  const spoken = recorder.status === "recording" || recorder.status === "recorded";
  const durationSec = spoken
    ? Math.max(1, Math.round(recorder.elapsed))
    : Math.min(180, Math.max(25, Math.round(transcript.replace(/\s/g, "").length / 3.3)));

  const skeleton = useMemo(() => {
    const text = transcript;
    return [
      { key: "立场", hint: "先给一句明确判断", done: /(我认为|我觉得|我的观点|我的判断|结论是)/.test(text) },
      { key: "理由一", hint: "最硬的那个理由", done: /(因为|首先|第一|理由)/.test(text) },
      { key: "理由二", hint: "换一个角度", done: /(其次|第二|另一个|再者|而且)/.test(text) },
      { key: "反例 / 让步", hint: "承认边界，更可信", done: /(但是|不过|有人会说|反例|当然|代价)/.test(text) },
    ];
  }, [transcript]);

  const observation = useMemo(() => {
    if (transcript.length < 8) return "开始说之后，这里会给一条只关于表达的观察。";
    const filler = (transcript.match(/就是|然后|其实|这个|那个|嗯|呃/g) ?? []).length;
    const early = /^(我认为|我觉得|我的观点|我的判断)/.test(transcript.trim());
    if (!early && filler >= 3) return `你已经用了 ${filler} 个填充词，观点出现得偏晚。下次先给判断，再展开。`;
    if (!early) return "开头可以先给一句明确判断，让听众知道该往哪儿听。";
    if (filler >= 3) return `观点给得早，很好；但「就是 / 然后」出现了 ${filler} 次。例子前停半秒会比补词更有力。`;
    return "节奏稳，观点清楚。结束前补一句「它的代价是……」，会更完整。";
  }, [transcript]);

  function beginStatement() {
    setStage("statement");
    setStatementStart(Date.now());
  }

  async function handleSubmit() {
    setError("");
    if (recorder.finalizing || recorder.status === "recording") { setError("请先停止录音并等待转写完成。"); return; }
    if (transcript.trim().length < 10) {
      setError("至少说一句完整的话，再提交。");
      return;
    }
    setSubmitting(true);

    const result = await submitTopicSession({
      sessionId,
      transcript: transcript.trim(),
      durationSec,
      pauses: recorder.pauses,
      inputMode: spoken ? "voice" : "text",
    });
    if (result && !result.ok) {
      setError(result.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="pb-16">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[16px] text-muted">
            <span className="label-caps">RANDOM TOPIC / 随机话题</span>
            <span className="text-line-strong">/</span>
            <span>训练 · 第二 tab</span>
          </div>
          <h1 className="heading-serif text-[34px] leading-tight md:text-[40px]">3 分钟，说清你的看法</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/training/topic" className="btn-secondary gap-2">
            <RefreshCw className="h-4 w-4" /> 换一题
          </Link>
          <span className="pill px-3 py-2 text-[16px] text-muted">今日剩余 {remaining} 次</span>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <section className="card overflow-hidden">
            <div className="p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill bg-accent/10 px-2.5 py-1 text-[16px] text-accent-deep">{topic.category}</span>
                <span className="text-[16px] text-muted">难度 {topic.difficulty}</span>
                <span className="text-[16px] text-muted">来源 · 本周新题</span>
                <span className="num ml-auto text-[16px] text-muted">NO.{topic.code}</span>
              </div>
              <div className="label-caps mt-7">TOPIC / 题目</div>
              <h2 className="mt-4 max-w-[14em] font-serif text-[42px] leading-[1.22] tracking-tight md:text-[56px]">
                {topic.title}
              </h2>
              <div className="mt-7 max-w-2xl space-y-1.5 text-[16px] leading-6 text-muted">
                <p>背景：{topic.background}</p>
                <p>要求：{topic.requirement}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-6 border-t border-line px-6 py-4 md:px-8">
              <div>
                <div className="text-[16px] text-muted">准备</div>
                <div className="num mt-0.5 text-[16px]">{stage === "prep" ? `${prepLeft} 秒` : "已开始"}</div>
              </div>
              <div className="h-8 w-px bg-line" />
              <div>
                <div className="text-[16px] text-muted">陈述</div>
                <div className="num mt-0.5 text-[16px]">3 分钟</div>
              </div>
              <div className="h-8 w-px bg-line" />
              <div>
                <div className="text-[16px] text-muted">评分维度</div>
                <div className="mt-0.5 text-[16px] text-ink-soft">观点 · 论证 · 例证 · 语言</div>
              </div>
              {stage === "prep" ? (
                <button type="button" onClick={beginStatement} className="btn-primary ml-auto gap-2">
                  <Mic className="h-4 w-4" /> 开始陈述
                </button>
              ) : (
                <span className="ml-auto inline-flex items-center gap-2 rounded-pill bg-accent/10 px-4 py-2 text-[16px] text-accent-deep">
                  <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-accent" /> 陈述中
                </span>
              )}
            </div>
          </section>

          <section className="card p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div className="label-caps">SKELETON / 表达脚手架</div>
              <span className="text-[16px] text-muted">边讲边点亮，不计分</span>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {skeleton.map((s) => (
                <div
                  key={s.key}
                  className={cn(
                    "rounded-inner border px-3.5 py-3 transition",
                    s.done ? "border-accent/30 bg-accent/[0.08]" : "border-line bg-white/35",
                  )}
                >
                  <div className="flex items-center gap-1.5 text-[16px] font-medium text-ink-soft">
                    {s.done ? <Check className="h-3 w-3 text-accent-deep" /> : <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />}
                    {s.key}
                  </div>
                  <div className="mt-1 text-[16px] text-muted">{s.hint}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="card p-5 md:p-6">
            <div className="label-caps">TRANSCRIPT / 边讲边转写</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {recorder.inputMode === "voice" ? (
                <button
                  type="button"
                  disabled={recorder.finalizing || recorder.status === "requesting"}
                  onClick={() => (recorder.status === "recording" ? recorder.stop() : void recorder.start())}
                  className={cn("btn-secondary gap-2", recorder.status === "recording" && "border-danger/30 text-danger")}
                >
                  {recorder.status === "recording" ? <Square className="h-3.5 w-3.5" /> : <Mic className="h-4 w-4" />}
                  {recorder.status === "recording" ? "停止录音" : "开始录音"}
                </button>
              ) : null}
              <button type="button" disabled={recorder.finalizing || recorder.status === "recording" || recorder.status === "requesting"} onClick={() => recorder.setInputMode(recorder.inputMode === "voice" ? "text" : "voice")} className="text-[16px] text-muted underline-offset-4 hover:underline">
                改用{recorder.inputMode === "voice" ? "文字" : "语音"}
              </button>
              <span className="ml-auto num text-[16px] text-muted">
                {fmt(durationSec)} · {transcript.replace(/\s/g, "").length} 字
              </span>
            </div>
            <textarea
              readOnly={recorder.finalizing || recorder.status === "recording"}
              value={transcript}
              onChange={(e) => recorder.setTranscript(e.target.value)}
              placeholder="开始陈述后，你的话会出现在这里；识别不准可以直接改。"
              className="input-base mt-3 min-h-[150px] w-full resize-y bg-white/45 leading-7"
            />
            {recorder.inputMode === "voice" ? (
              <div className="mt-3">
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
            ) : null}
            {recorder.inputMode === "voice" && <TranscriptVersions recorder={recorder} />}
            {recorder.inputMode === "voice" && (recorder.transcriptState === "connecting" || recorder.transcriptState === "listening" || recorder.transcriptState === "finalizing" || recorder.transcriptMessage) ? (
              <p className="mt-2 flex flex-wrap items-center gap-2 text-[16px] text-muted" role="status" aria-live="polite">
                <span>{recorder.transcriptMessage || "正在连接转写…"}</span>
                {recorder.chunkCount > 0 ? <span>· 已收到 {recorder.chunkCount} 段</span> : null}
                {recorder.retryable ? (
                  <button type="button" onClick={recorder.retryTranscription} className="inline-flex items-center gap-1 text-accent-deep underline underline-offset-4">
                    <RefreshCw className="h-3.5 w-3.5" /> 重试转写
                  </button>
                ) : null}
                {recorder.transcriptState === "no-speech" ? (
                  <>
                    <button type="button" onClick={recorder.reset} className="text-accent-deep underline underline-offset-4">重新录</button>
                    <button type="button" onClick={() => { recorder.reset(); recorder.setInputMode("text"); }} className="text-accent-deep underline underline-offset-4">改用文字</button>
                  </>
                ) : null}
              </p>
            ) : null}
            {error ? <p className="mt-2 text-[16px] text-danger">{error}</p> : null}
            {recorder.error ? <p className="mt-2 text-[16px] text-danger" role="alert">{recorder.error}</p> : null}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card overflow-hidden">
            <div className="border-b border-line px-5 py-3">
              <div className="label-caps">STATEMENT / 陈述中</div>
            </div>
            <div className="px-5 py-5">
              <div className="num text-center font-serif text-[64px] leading-none tracking-tight">{fmt(stage === "prep" ? 180 : statementLeft)}</div>
              <div className="mt-2 text-center text-[16px] text-muted">
                {stage === "prep" ? "还没开始 · 先用 30 秒列骨架" : timeUp ? "时间到 · 建议立刻收尾" : `还剩 ${fmt(statementLeft)} · 建议在此收尾`}
              </div>
              <div className="mt-5 flex h-12 items-end justify-center gap-[3px]">
                {WAVE.map((h, i) => (
                  <span
                    key={i}
                    className={cn("w-[3px] rounded-full", recorder.status === "recording" ? "animate-pulse-soft bg-accent/70" : "bg-accent/25")}
                    style={{ height: `${h}px`, animationDelay: `${(i % 7) * 0.12}s` }}
                  />
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-[16px] text-muted">
                <span>语速 {transcript.length ? Math.round(transcript.replace(/\s/g, "").length / Math.max(0.5, durationSec / 60)) : "—"} 字/分</span>
                <span>停顿 {recorder.pauses.length} 次</span>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <div className="label-caps">PROMPT / 卡住时看这里</div>
            <ol className="mt-3 space-y-2.5">
              {[
                "先说反方最强的一点，再反驳",
                "举一个具体到人名 / 场景的例子",
                "承认一个例外，会显得更可信",
              ].map((p, i) => (
                <li key={p} className="flex items-start gap-2 text-[16px] leading-5 text-ink-soft">
                  <span className="num mt-0.5 text-[16px] text-accent-deep">{String.fromCharCode(65 + i)}</span>
                  {p}
                </li>
              ))}
            </ol>
            {topic.angles[0] ? (
              <p className="mt-4 border-t border-line pt-3 text-[16px] leading-5 text-muted">本题可用角度：{topic.angles.slice(0, 2).join("；")}</p>
            ) : null}
          </section>

          <section className="rounded-card border border-sage/20 bg-sage/[0.07] px-4 py-3.5">
            <div className="flex items-center gap-1.5 text-[16px] font-medium tracking-[0.08em] text-sage">
              <Sparkles className="h-3 w-3" /> AI 观察
            </div>
            <p className="mt-1.5 text-[16px] leading-5 text-ink-soft">{observation}</p>
          </section>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || recorder.finalizing || recorder.status === "requesting" || recorder.status === "recording" || stage === "prep"}
            className="btn-primary w-full gap-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Judge 正在复盘…" : timeUp ? "结束并评分" : stage === "prep" ? "准备完成后开始" : "结束并评分"}
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="flex items-center justify-center gap-1 text-center text-[16px] text-muted">
            <Clock3 className="h-3 w-3" /> 满 3 分钟自动结束计时；录音不上传、不落盘。
          </p>
        </aside>
      </div>
    </div>
  );
}
