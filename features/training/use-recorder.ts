"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PauseInput } from "@/lib/evaluation/types";

export type RecorderStatus = "idle" | "requesting" | "recording" | "stopped" | "denied" | "unsupported";
export type InputMode = "voice" | "text";

const SILENCE_RMS = 0.012;
const SILENCE_MIN_SEC = 1.2;

export function useRecorder(options?: { lang?: string }) {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const [transcript, setTranscriptState] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [pauses, setPauses] = useState<PauseInput[]>([]);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");

  const committedRef = useRef("");
  const elapsedRef = useRef(0);
  const startedAtRef = useRef(0);
  const recognizerRef = useRef<SpeechRecognition | null>(null);
  const stoppingRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const silenceStartRef = useRef<number | null>(null);
  const pauseStartMsRef = useRef(0);

  const setTranscript = useCallback((value: string) => {
    committedRef.current = value;
    setTranscriptState(value);
  }, []);

  const teardown = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    recognizerRef.current?.abort();
    recognizerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
    silenceStartRef.current = null;
  }, []);

  useEffect(() => () => teardown(), [teardown]);

  const loop = useCallback(() => {
    const analyser = audioCtxRef.current;
    if (!analyser) return;
    const tick = () => {
      if (statusRef.current !== "recording") return;
      const analyserNode = analyserNodeRef.current;
      if (analyserNode && dataRef.current) {
        analyserNode.getByteTimeDomainData(dataRef.current);
        let sum = 0;
        for (const v of dataRef.current) {
          const x = (v - 128) / 128;
          sum += x * x;
        }
        const rms = Math.sqrt(sum / dataRef.current.length);
        const now = performance.now();
        if (rms < SILENCE_RMS) {
          if (silenceStartRef.current == null) silenceStartRef.current = now;
        } else if (silenceStartRef.current != null) {
          const dur = (now - silenceStartRef.current) / 1000;
          if (dur >= SILENCE_MIN_SEC) {
            const startSec = Math.max(0, (silenceStartRef.current - pauseStartMsRef.current) / 1000);
            setPauses((prev) => [...prev, { start: startSec, end: startSec + dur, duration: Math.round(dur * 10) / 10 }]);
          }
          silenceStartRef.current = null;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const statusRef = useRef<RecorderStatus>("idle");

  const setStatusSafe = useCallback((s: RecorderStatus) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  const start = useCallback(async () => {
    setError("");
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatusSafe("unsupported");
      setInputMode("text");
      return;
    }
    setStatusSafe("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      mediaRecorder.onstop = () => {
        if (!chunksRef.current.length) return;
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setAudioUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      };
      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      audioCtxRef.current = ctx;
      await ctx.resume().catch(() => undefined);
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      analyserNodeRef.current = analyser;
      dataRef.current = new Uint8Array(analyser.fftSize);

      const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
      if (SR) {
        const rec = new SR();
        rec.lang = options?.lang ?? "zh-CN";
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (event) => {
          let interim = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const alt = result[0];
            if (!alt) continue;
            if (result.isFinal) committedRef.current += alt.transcript;
            else interim += alt.transcript;
          }
          setTranscriptState(committedRef.current + interim);
        };
        rec.onerror = (event) => {
          if (event.error === "not-allowed" || event.error === "service-not-allowed") {
            setError("浏览器拒绝了语音识别权限，可以先用文字输入。");
            setInputMode("text");
          }
        };
        rec.onend = () => {
          if (!stoppingRef.current && statusRef.current === "recording") {
            try {
              rec.start();
            } catch {
              // 浏览器在短间隔内会拒绝重复 start，忽略即可。
            }
          }
        };
        recognizerRef.current = rec;
        try {
          rec.start();
        } catch {
          setError("语音识别启动失败，可改用文字输入。");
        }
      } else {
        setError("当前浏览器不支持实时语音识别，已切换为文字输入。录音仍会计时。");
      }

      const now = performance.now();
      startedAtRef.current = now;
      pauseStartMsRef.current = now;
      elapsedRef.current = 0;
      setElapsed(0);
      setPauses([]);
      setStatusSafe("recording");
      loop();
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setStatusSafe("denied");
        setError("没有拿到麦克风权限。你可以直接用文字输入，评测逻辑完全一样。");
      } else {
        setStatusSafe("unsupported");
        setError("无法启动麦克风，已切换为文字输入。");
      }
      setInputMode("text");
    }
  }, [loop, options?.lang, setStatusSafe]);

  const stop = useCallback(() => {
    stoppingRef.current = true;
    setStatusSafe("stopped");
    elapsedRef.current = Math.max(0, (performance.now() - startedAtRef.current) / 1000);
    setElapsed(elapsedRef.current);
    try {
      mediaRecorderRef.current?.stop();
    } catch {
      // 未开始录音时忽略。
    }
    mediaRecorderRef.current = null;
    teardown();
  }, [setStatusSafe, teardown]);

  useEffect(() => {
    if (status !== "recording") return;
    const timer = window.setInterval(() => {
      const next = Math.max(0, (performance.now() - startedAtRef.current) / 1000);
      elapsedRef.current = next;
      setElapsed(next);
      if (next >= 300) stop();
    }, 250);
    return () => window.clearInterval(timer);
  }, [status, stop]);

  return {
    status,
    inputMode,
    setInputMode,
    transcript,
    setTranscript,
    elapsed,
    pauses,
    error,
    audioUrl,
    start,
    stop,
    reset: () => {
      teardown();
      committedRef.current = "";
      setTranscriptState("");
      setPauses([]);
      setElapsed(0);
      setStatusSafe("idle");
      setError("");
      setAudioUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return "";
      });
    },
  };
}
