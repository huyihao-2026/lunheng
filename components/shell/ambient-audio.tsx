"use client";

import { useEffect, useRef, useState } from "react";
import { CloudRain, Music, Pause, Play, Volume2, X } from "lucide-react";
import { cn } from "@/lib/utils";

type AmbientMode = "rain" | "music";

const CHORDS: number[][] = [
  [146.83, 220.0, 293.66, 369.99],
  [123.47, 185.0, 246.94, 293.66],
  [98.0, 146.83, 196.0, 246.94],
  [110.0, 164.81, 220.0, 277.18],
];

// D 大调五声音阶：没有明显的儿歌式旋律，随机落点更像环境钢琴。
const MELODY = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25];

function noiseBuffer(ctx: AudioContext, seconds: number) {
  const buffer = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let smooth = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      smooth += (white - smooth) * 0.06;
      data[i] = white * 0.55 + smooth * 0.8;
    }
  }
  return buffer;
}

function rainDropBuffer(ctx: AudioContext, seconds = 9) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(2, Math.floor(rate * seconds), rate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    const dropCount = Math.floor(seconds * 17);
    for (let d = 0; d < dropCount; d += 1) {
      const start = Math.floor(Math.random() * data.length);
      const length = Math.floor(rate * (0.025 + Math.random() * 0.09));
      const frequency = 900 + Math.random() * 3200;
      const amplitude = 0.1 + Math.random() * 0.36;
      for (let i = 0; i < length && start + i < data.length; i += 1) {
        const progress = i / length;
        const envelope = Math.exp(-progress * 4.2);
        const click = (Math.random() * 2 - 1) * 0.85;
        const ping = Math.sin((2 * Math.PI * frequency * i) / rate) * 0.18;
        data[start + i] += (click + ping) * envelope * amplitude;
      }
    }
  }
  return buffer;
}

function reverbBuffer(ctx: AudioContext, seconds = 3.2) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(2, Math.floor(rate * seconds), rate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i += 1) {
      const progress = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - progress, 2.6);
    }
  }
  return buffer;
}

export function AmbientAudio() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<AmbientMode>("rain");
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
      masterRef.current.gain.setTargetAtTime(volume * 0.45, ctxRef.current.currentTime, 0.08);
    }
  }, [volume]);

  function getContext() {
    if (!ctxRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
      masterRef.current = ctxRef.current.createGain();
      masterRef.current.gain.value = volume * 0.45;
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

  function startRain(ctx: AudioContext, master: GainNode) {
    const nodes: AudioNode[] = [];
    const sources: AudioBufferSourceNode[] = [];
    const timers: number[] = [];
    const rainBus = ctx.createGain();
    rainBus.gain.value = 0.82;
    rainBus.connect(master);
    nodes.push(rainBus);

    // 远处雨幕：低通后的宽频噪声，避免“白噪音”那种沙沙的电子感。
    const body = ctx.createBufferSource();
    body.buffer = noiseBuffer(ctx, 5);
    body.loop = true;
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = "lowpass";
    bodyFilter.frequency.value = 480;
    bodyFilter.Q.value = 0.4;
    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0.26;
    body.connect(bodyFilter).connect(bodyGain).connect(rainBus);
    sources.push(body);
    nodes.push(bodyFilter, bodyGain);

    // 近处雨丝：带通后的细噪声。
    const hiss = ctx.createBufferSource();
    hiss.buffer = noiseBuffer(ctx, 4);
    hiss.loop = true;
    const hissHigh = ctx.createBiquadFilter();
    hissHigh.type = "highpass";
    hissHigh.frequency.value = 1100;
    const hissLow = ctx.createBiquadFilter();
    hissLow.type = "lowpass";
    hissLow.frequency.value = 6200;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.12;
    hiss.connect(hissHigh).connect(hissLow).connect(hissGain).connect(rainBus);
    sources.push(hiss);
    nodes.push(hissHigh, hissLow, hissGain);

    // 打在玻璃上的雨滴：独立滴答层，左右声道各自随机。
    const drops = ctx.createBufferSource();
    drops.buffer = rainDropBuffer(ctx);
    drops.loop = true;
    const dropHigh = ctx.createBiquadFilter();
    dropHigh.type = "highpass";
    dropHigh.frequency.value = 520;
    const dropLow = ctx.createBiquadFilter();
    dropLow.type = "lowpass";
    dropLow.frequency.value = 5600;
    const dropGain = ctx.createGain();
    dropGain.gain.value = 0.78;
    drops.connect(dropHigh).connect(dropLow).connect(dropGain).connect(rainBus);
    sources.push(drops);
    nodes.push(dropHigh, dropLow, dropGain);

    // 很慢的呼吸感，让雨量有轻微起伏。
    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.065;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.055;
    lfo.connect(lfoGain);
    lfoGain.connect(rainBus.gain);
    sources.push(lfo as unknown as AudioBufferSourceNode);
    nodes.push(lfoGain);

    timers.push(
      window.setInterval(() => {
        if (!ctxRef.current) return;
        rainBus.gain.setTargetAtTime(0.76 + Math.random() * 0.14, ctx.currentTime, 1.5);
      }, 4200),
    );

    for (const source of sources) source.start();
    stopRef.current = () => {
      for (const timer of timers) window.clearInterval(timer);
      for (const source of sources) {
        try {
          source.stop();
        } catch {
          // 可能已经自然停止
        }
        source.disconnect();
      }
      for (const node of nodes) {
        try {
          node.disconnect();
        } catch {
          // 已断开
        }
      }
    };
  }

  function startMusic(ctx: AudioContext, master: GainNode) {
    const dry = ctx.createGain();
    dry.gain.value = 0.55;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    const convolver = ctx.createConvolver();
    convolver.buffer = reverbBuffer(ctx);
    const bus = ctx.createGain();
    bus.gain.value = 0.8;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 2400;
    lowpass.Q.value = 0.5;
    dry.connect(master);
    wet.connect(master);
    bus.connect(lowpass);
    lowpass.connect(dry);
    lowpass.connect(convolver);
    convolver.connect(wet);

    const nodes: AudioNode[] = [dry, wet, convolver, bus, lowpass];
    const sources = new Set<AudioScheduledSourceNode>();
    const timers = new Set<number>();
    let stopped = false;
    let chordIndex = 0;
    let lastNote = -1;

    const track = (source: AudioScheduledSourceNode) => {
      sources.add(source);
      source.onended = () => sources.delete(source);
    };

    const playNote = (
      frequency: number,
      when: number,
      duration: number,
      amplitude: number,
      type: OscillatorType,
      detune = 0,
    ) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = frequency;
      osc.detune.value = detune;
      const gain = ctx.createGain();
      const attack = Math.min(0.5, duration * 0.2);
      gain.gain.setValueAtTime(0, when);
      gain.gain.linearRampToValueAtTime(amplitude, when + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      osc.connect(gain).connect(bus);
      track(osc);
      osc.start(when);
      osc.stop(when + duration + 0.15);
    };

    const playChord = () => {
      const chord = CHORDS[chordIndex % CHORDS.length];
      chordIndex += 1;
      const when = ctx.currentTime + 0.05;
      for (const frequency of chord) {
        playNote(frequency, when, 10.5, 0.022, "sine", -4);
        playNote(frequency, when + 0.04, 10.5, 0.016, "triangle", 5);
      }
    };

    playChord();
    timers.add(window.setInterval(playChord, 8600));

    const scheduleNote = () => {
      if (stopped) return;
      const delay = 620 + Math.random() * 960;
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        if (stopped) return;
        if (Math.random() < 0.82) {
          let index = Math.floor(Math.random() * MELODY.length);
          if (index === lastNote) index = (index + 1 + Math.floor(Math.random() * 2)) % MELODY.length;
          lastNote = index;
          const frequency = MELODY[index];
          const octave = Math.random() < 0.22 ? 2 : 1;
          const when = ctx.currentTime + 0.04;
          playNote(frequency * octave, when, 2.8 + Math.random() * 1.6, 0.06, "sine");
          playNote(frequency * octave * 2.005, when + 0.012, 1.8, 0.018, "triangle", 2);
        }
        scheduleNote();
      }, delay);
      timers.add(timer);
    };
    scheduleNote();

    stopRef.current = () => {
      stopped = true;
      for (const timer of timers) window.clearTimeout(timer);
      timers.clear();
      for (const source of sources) {
        try {
          source.stop();
        } catch {
          // 已停止
        }
      }
      sources.clear();
      for (const node of nodes) {
        try {
          node.disconnect();
        } catch {
          // 已断开
        }
      }
    };
  }

  function start(nextMode: AmbientMode = mode) {
    const ctx = getContext();
    const master = masterRef.current;
    if (!ctx || !master) return;
    stop();
    if (nextMode === "rain") startRain(ctx, master);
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
        <div className="card w-[264px] p-4 shadow-float">
          <div className="flex items-center justify-between">
            <div>
              <p className="label-caps text-muted">ENVIRONMENT / 环境音</p>
              <p className="mt-0.5 font-serif text-[18px] text-ink">{playing ? "正在播放" : "已暂停"}</p>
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
                { key: "rain", label: "雨声", desc: "雨滴与窗边雨幕" },
                { key: "music", label: "慢钢琴", desc: "和弦与长混响" },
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
                <span className="flex items-center gap-1.5 text-[15px] font-medium">
                  {item.key === "rain" ? <CloudRain className="h-4 w-4" /> : <Music className="h-4 w-4" />}
                  {item.label}
                </span>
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
          <p className="mt-2 text-center text-[12px] leading-5 text-muted-2">声音由浏览器本地实时合成，不上传。</p>
        </div>
      ) : null}
      <button
        type="button"
        aria-label="打开雨声与钢琴"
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
