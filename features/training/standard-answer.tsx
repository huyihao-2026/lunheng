"use client";

import { useEffect, useState } from "react";
import { Headphones, Pause, Square, Volume2 } from "lucide-react";

type Props = {
  title: string;
  text: string;
};

export function StandardAnswer({ title, text }: Props) {
  const [open, setOpen] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const timer = window.setTimeout(() => {
      // 某些浏览器需要先触发一次 getVoices，后续朗读才会选用中文音色。
      window.speechSynthesis.getVoices();
    }, 300);
    return () => {
      window.clearTimeout(timer);
      window.speechSynthesis.cancel();
    };
  }, []);

  function stop() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function speak() {
    if (!supported || typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    if (speaking) {
      stop();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN";
    utterance.rate = 0.92;
    utterance.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const chinese =
      voices.find((voice) => voice.lang === "zh-CN") ??
      voices.find((voice) => voice.lang.toLowerCase().startsWith("zh"));
    if (chinese) utterance.voice = chinese;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <section
      data-testid="standard-answer"
      className="rounded-inner border border-accent/25 bg-accent/[0.06] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Headphones className="mt-1 h-4 w-4 shrink-0 text-accent-deep" />
          <div>
            <h2 className="heading-serif text-[20px] text-ink">标准答案</h2>
            <p className="mt-1 text-[14px] leading-5 text-muted">
              {title} · 先听一遍，再跟着读一遍，最后合上内容自己讲。
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (speaking) stop();
            setOpen((value) => !value);
          }}
          className="text-[14px] text-muted underline decoration-line underline-offset-4 transition hover:text-ink"
          aria-expanded={open}
        >
          {open ? "收起答案" : "展开答案"}
        </button>
      </div>

      {open ? (
        <>
          <p className="mt-4 whitespace-pre-wrap text-[16px] leading-8 text-ink-soft">{text}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={speak}
              disabled={!supported}
              aria-pressed={speaking}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-pill bg-ink px-4 text-[15px] font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {speaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {speaking ? "停止朗读" : "跟读"}
            </button>
            {speaking ? (
              <span className="inline-flex items-center gap-1.5 text-[14px] text-muted">
                <Pause className="h-3.5 w-3.5" /> 正在朗读，跟着节奏说
              </span>
            ) : supported ? (
              <span className="text-[14px] text-muted">浏览器会朗读这段标准答案</span>
            ) : (
              <span className="text-[14px] text-muted">当前浏览器不支持朗读，可以直接看文字跟读</span>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}
