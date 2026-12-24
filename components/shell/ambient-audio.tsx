"use client";

import { useEffect, useRef, useState } from "react";
import { Music, Pause, Play, Volume2, X } from "lucide-react";
import { cn } from "@/lib/utils";

type AmbientMode = "white" | "music";

export function AmbientAudio() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<AmbientMode>("white");
  const [volume, setVolume] = useState(0.45);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopRef.current?.();
      void ctxRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (masterRef.current && ctxRef.current) {
      masterRef.current.gain.setTargetAtTime(volume * 0.22, ctxRef.current.currentTime, 0.08);
    }
  }, [volume]);

  function getContext() {
    if (!ctxRef.current) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
      masterRef.current = ctxRef.current.createGain();
      masterRef.current.gain.value = volume * 0.22;
      masterRef.current.connect(ctxRef.current.destination);
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  }

  function stop() {
    stopRef.current?.();
    stopRef.current = null;
    setPlaying(false);
  }

  function startWhite(ctx: AudioContext, master: GainNode) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 750;
    filter.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.value = 0.72;
    source.connect(filter).connect(gain).connect(master);
    source.start();
    stopRef.current = () => {
      source.stop();
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  function startMusic(ctx: AudioContext, master: GainNode) {
    const padGain = ctx.createGain();
    padGain.gain.value = 0.12;
    padGain.connect(master);
    const padA = ctx.createOscillator();
    const padB = ctx.createOscillator();
    padA.type = "sine";
    padB.type = "sine";
    padA.frequency.value = 130.81;
    padB.frequency.value = 196;
    padA.connect(padGain);
    padB.connect(padGain);
    padA.start();
    padB.start();

    const notes = [261.63, 329.63, 392, 523.25, 392, 329.63];
    let index = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const playNote = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = notes[index % notes.length];
      index += 1;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      osc.connect(gain).connect(master);
      osc.start(now);
      osc.stop(now + 1.5);
      const timer = setTimeout(() => {
        timers.delete(timer);
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {
          // 节点已经自然停止
        }
      }, 1600);
      timers.add(timer);
    };
    playNote();
    const interval = setInterval(playNote, 1150);
    stopRef.current = () => {
      clearInterval(interval);
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      padA.stop();
      padB.stop();
      padA.disconnect();
      padB.disconnect();
      padGain.disconnect();
    };
  }

  function start(nextMode: AmbientMode = mode) {
    const ctx = getContext();
    const master = masterRef.current;
    if (!ctx || !master) return;
    stop();
    if (nextMode === "white") startWhite(ctx, master);
    else startMusic(ctx, master);
    setMode(nextMode);
    setPlaying(true);
  }

  function toggle() {
    if (playing) stop();
    else start();
  }

  function switchMode(next: AmbientMode) {
    if (playing) start(next);
    else setMode(next);
  }

  return (
    <div className="fixed bottom-[calc(86px+env(safe-area-inset-bottom))] right-4 z-50 flex flex-col items-end gap-2 md:bottom-6 md:right-6">
      {open ? (
        <div className="card w-[248px] p-4 shadow-float">
          <div className="flex items-center justify-between">
            <div>
              <p className="label-caps text-muted">AMBIENT / 专注声场</p>
              <p className="mt-0.5 font-serif text-[18px] text-ink">{playing ? "正在播放" : "让环境安静一点"}</p>
            </div>
            <button
              type="button"
              aria-label="关闭声音面板"
              onClick={() => setOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-bg-deep hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                { key: "white", label: "白噪音", desc: "雨落窗边" },
                { key: "music", label: "轻音乐", desc: "缓慢钢琴" },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => switchMode(item.key)}
                aria-pressed={mode === item.key}
                className={cn(
                  "rounded-inner border px-3 py-2 text-left transition",
                  mode === item.key
                    ? "border-accent/50 bg-accent/10 text-ink"
                    : "border-line bg-white/45 text-muted hover:border-accent/30",
                )}
              >
                <span className="block text-[15px] font-medium">{item.label}</span>
                <span className="mt-0.5 block text-[12px] text-muted-2">{item.desc}</span>
              </button>
            ))}
          </div>
          <label className="mt-3 flex items-center gap-2 text-[14px] text-muted">
            <Volume2 className="h-4 w-4 shrink-0" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              className="h-1.5 w-full accent-[var(--accent)]"
              aria-label="音量"
            />
          </label>
          <button
            type="button"
            onClick={toggle}
            className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-pill bg-ink text-[15px] font-medium text-white transition hover:opacity-90"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? "暂停" : "开始播放"}
          </button>
          <p className="mt-2 text-center text-[12px] leading-5 text-muted-2">全部声音在本地合成，不耗流量，也不会上传。</p>
        </div>
      ) : null}
      <button
        type="button"
        aria-label="打开白噪音与轻音乐"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full border border-line bg-white/85 text-ink shadow-soft backdrop-blur transition hover:-translate-y-0.5 hover:border-accent/40",
          playing && "border-accent/50 text-accent-deep",
        )}
      >
        {playing ? <Pause className="h-5 w-5" /> : <Music className="h-5 w-5" />}
      </button>
    </div>
  );
}
