"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PauseInput } from "@/lib/evaluation/types";
import {
  classifyMicError,
  classifySpeechError,
  nextRecorderStatus,
  type RecorderStatus,
  type TranscriptState,
} from "@/lib/voice/voice-utils";

export type InputMode = "voice" | "text";
export type { RecorderStatus, TranscriptState };

const SILENCE_RMS = 0.012;
const SILENCE_MIN_SEC = 1.2;
const MAX_SEC = 300;

type AsrResponse = {
  text?: string;
  provider?: string;
  durationMs?: number;
  code?: string;
  message?: string;
  note?: string;
};

export function useRecorder(options?: { lang?: string; serverAsrEnabled?: boolean }) {
  const [status, setStatusState] = useState<RecorderStatus>("idle");
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const [transcript, setTranscriptText] = useState("");
  const [transcriptState, setTranscriptState] = useState<TranscriptState>("idle");
  const [transcriptMessage, setTranscriptMessage] = useState("");
  const [asrProvider, setAsrProvider] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [pauses, setPauses] = useState<PauseInput[]>([]);
  const [volume, setVolume] = useState(0);
  const [audioBytes, setAudioBytes] = useState(0);
  const [error, setError] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [retryable, setRetryable] = useState(false);

  const committedRef = useRef("");
  const elapsedRef = useRef(0);
  const startedAtRef = useRef(0);
  const recognizerRef = useRef<SpeechRecognition | null>(null);
  const stoppingRef = useRef(false);
  const srFailedRef = useRef(false);
  const srFatalRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);
  const audioUrlRef = useRef("");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);
  const silenceStartRef = useRef<number | null>(null);
  const pauseStartMsRef = useRef(0);
  const lastVolumeAtRef = useRef(0);
  const statusRef = useRef<RecorderStatus>("idle");
  const restartTimerRef = useRef<number | null>(null);
  const stopTracksTimerRef = useRef<number | null>(null);

  const setStatusSafe = useCallback((s: RecorderStatus) => {
    statusRef.current = s;
    setStatusState(s);
  }, []);

  const setTranscript = useCallback((value: string) => {
    committedRef.current = value;
    setTranscriptText(value);
  }, []);

  const cleanupMedia = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (restartTimerRef.current) window.clearTimeout(restartTimerRef.current);
    restartTimerRef.current = null;
    if (stopTracksTimerRef.current) window.clearTimeout(stopTracksTimerRef.current);
    stopTracksTimerRef.current = null;
    try {
      recognizerRef.current?.abort();
    } catch {
      // 已结束
    }
    recognizerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
    analyserNodeRef.current = null;
    dataRef.current = null;
    silenceStartRef.current = null;
  }, []);

  useEffect(() => () => {
    cleanupMedia();
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
  }, [cleanupMedia]);

  const transcribeBlob = useCallback(
    async (blob: Blob) => {
      setError("");
      setRetryable(false);
      setTranscriptState("finalizing");
      setTranscriptMessage("");
      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      try {
        const response = await fetch("/api/asr", { method: "POST", body: form });
        const data = (await response.json().catch(() => ({}))) as AsrResponse;
        if (!response.ok) {
          setTranscriptState("error");
          setTranscriptMessage(data.message ?? "服务端转写失败，录音已保留。");
          setRetryable(true);
          return;
        }
        setAsrProvider(data.provider ?? "");
        const text = (data.text ?? "").trim();
        if (!text) {
          setTranscriptState("error");
          setTranscriptMessage("转写没有返回文字。录音已保留，可以重试或直接输入。");
          setRetryable(true);
          return;
        }
        setTranscript(text);
        setTranscriptState("done");
        setTranscriptMessage(data.note ?? "已由服务端补全转写，可继续修改。");
      } catch {
        setTranscriptState("error");
        setTranscriptMessage("转写请求失败，录音已保留。可以重试或直接输入。");
        setRetryable(true);
      }
    },
    [setTranscript],
  );

  const maybeServerTranscribe = useCallback(
    (blob: Blob) => {
      const hasGoodBrowserText = committedRef.current.trim().length >= 5 && !srFailedRef.current;
      if (hasGoodBrowserText) {
        setTranscriptState("done");
        return;
      }
      if (!options?.serverAsrEnabled) {
        setTranscriptState("unsupported");
        setTranscriptMessage("当前浏览器没有可用的实时转写，录音已保留。可以继续手动输入，或换用支持语音识别的浏览器。");
        setRetryable(false);
        return;
      }
      if (!blob.size) {
        setTranscriptState("error");
        setTranscriptMessage("没有捕获到音频数据，请检查麦克风后重录。");
        return;
      }
      void transcribeBlob(blob);
    },
    [transcribeBlob, options?.serverAsrEnabled],
  );

  const retryTranscription = useCallback(() => {
    if (audioBlobRef.current) void transcribeBlob(audioBlobRef.current);
  }, [transcribeBlob]);

  const loop = useCallback(() => {
    const analyser = analyserNodeRef.current;
    const data = dataRef.current;
    if (!analyser || !data) return;
    const tick = () => {
      if (statusRef.current !== "recording") return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) {
        const x = (v - 128) / 128;
        sum += x * x;
      }
      const rms = Math.sqrt(sum / data.length);
      const now = performance.now();
      if (now - lastVolumeAtRef.current > 90) {
        setVolume(Math.min(1, rms * 9));
        lastVolumeAtRef.current = now;
      }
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
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const attachRecognition = useCallback(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) {
      srFailedRef.current = true;
      setTranscriptState("unsupported");
      setTranscriptMessage("当前浏览器不做实时转写。录音会保留，停止后自动请求服务端转写。");
      return;
    }
    const rec = new SR();
    rec.lang = options?.lang ?? "zh-CN";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onstart = () => {
      if (statusRef.current === "recording") {
        setTranscriptState("listening");
        setTranscriptMessage("");
      }
    };
    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const alt = result[0];
        if (!alt) continue;
        if (result.isFinal) committedRef.current += alt.transcript;
        else interim += alt.transcript;
      }
      setTranscriptText(committedRef.current + interim);
      setTranscriptState("listening");
    };
    rec.onerror = (event) => {
      const classified = classifySpeechError(event.error);
      srFailedRef.current = true;
      srFatalRef.current = classified.fatal;
      setTranscriptState("error");
      setTranscriptMessage(classified.message);
    };
    rec.onend = () => {
      if (stoppingRef.current || statusRef.current !== "recording" || srFatalRef.current) return;
      if (restartTimerRef.current) window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = window.setTimeout(() => {
        if (statusRef.current !== "recording" || stoppingRef.current) return;
        try {
          rec.start();
        } catch {
          // 浏览器会拒绝过快重启；下一次 onend 再试。
        }
      }, 350);
    };
    recognizerRef.current = rec;
    try {
      rec.start();
    } catch {
      srFailedRef.current = true;
      setTranscriptState("unsupported");
      setTranscriptMessage("实时转写启动失败。录音会继续，停止后自动请求服务端转写。");
    }
  }, [options?.lang]);

  const start = useCallback(async () => {
    if (statusRef.current === "recording" || statusRef.current === "requesting") return;
    setError("");
    setTranscriptMessage("");
    setAsrProvider("");
    setRetryable(false);
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatusSafe("error");
      setInputMode("text");
      setError("当前浏览器不支持录音，已切换为文字输入。评测标准完全一样。");
      return;
    }
    setStatusSafe(nextRecorderStatus(statusRef.current, "request"));
    setTranscriptState("connecting");
    setElapsed(0);
    setPauses([]);
    setVolume(0);
    setAudioBytes(0);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      audioUrlRef.current = "";
      return "";
    });
    committedRef.current = "";
    setTranscriptState("idle");
    chunksRef.current = [];
    audioBlobRef.current = null;
    srFailedRef.current = false;
    srFatalRef.current = false;
    stoppingRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
      const mediaRecorder = new MediaRecorder(stream, { mimeType: mime });
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
          const total = chunksRef.current.reduce((n, b) => n + b.size, 0);
          setAudioBytes(total);
        }
      };
      mediaRecorder.onerror = () => {
        setStatusSafe("error");
        setError("录音过程出错，已保留已捕获部分。可以停止后重录，或改用文字。");
      };
      mediaRecorder.onstop = () => {
        const blob = chunksRef.current.length
          ? new Blob(chunksRef.current, { type: mediaRecorder.mimeType || "audio/webm" })
          : null;
        audioBlobRef.current = blob;
        if (blob && blob.size > 0) {
          setAudioBytes(blob.size);
          const url = URL.createObjectURL(blob);
          audioUrlRef.current = url;
          setAudioUrl(url);
        }
        setStatusSafe("recorded");
        if (stopTracksTimerRef.current) window.clearTimeout(stopTracksTimerRef.current);
        stopTracksTimerRef.current = window.setTimeout(() => {
          stream.getTracks().forEach((t) => t.stop());
          if (audioCtxRef.current) void audioCtxRef.current.close().catch(() => undefined);
          audioCtxRef.current = null;
        }, 200);
        if (blob) {
          window.setTimeout(() => maybeServerTranscribe(blob), 700);
        }
      };
      mediaRecorder.start(1000);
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

      const now = performance.now();
      startedAtRef.current = now;
      pauseStartMsRef.current = now;
      elapsedRef.current = 0;
      setStatusSafe(nextRecorderStatus(statusRef.current, "started"));
      attachRecognition();
      loop();
    } catch (err) {
      const classified = classifyMicError(err);
      setStatusSafe("error");
      setInputMode("text");
      setError(classified.message);
      cleanupMedia();
    }
  }, [attachRecognition, cleanupMedia, loop, maybeServerTranscribe, setStatusSafe]);

  const stop = useCallback(() => {
    if (statusRef.current !== "recording" && statusRef.current !== "requesting") return;
    stoppingRef.current = true;
    setStatusSafe(nextRecorderStatus(statusRef.current, "stop"));
    elapsedRef.current = Math.max(0, (performance.now() - startedAtRef.current) / 1000);
    setElapsed(elapsedRef.current);
    setVolume(0);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    try {
      recognizerRef.current?.stop();
    } catch {
      // 识别可能尚未启动
    }
    try {
      mediaRecorderRef.current?.requestData();
    } catch {
      // 某些浏览器不支持
    }
    try {
      mediaRecorderRef.current?.stop();
    } catch {
      // 未开始录音
    }
    mediaRecorderRef.current = null;
  }, [setStatusSafe]);

  useEffect(() => {
    if (status !== "recording") return;
    const timer = window.setInterval(() => {
      const next = Math.max(0, (performance.now() - startedAtRef.current) / 1000);
      elapsedRef.current = next;
      setElapsed(next);
      if (next >= MAX_SEC) stop();
    }, 250);
    return () => window.clearInterval(timer);
  }, [status, stop]);

  const reset = useCallback(() => {
    cleanupMedia();
    stoppingRef.current = true;
    committedRef.current = "";
    setTranscriptState("idle");
    setTranscriptMessage("");
    setPauses([]);
    setElapsed(0);
    setVolume(0);
    setAudioBytes(0);
    setStatusSafe("idle");
    setError("");
    setAsrProvider("");
    setRetryable(false);
    audioBlobRef.current = null;
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      audioUrlRef.current = "";
      return "";
    });
  }, [cleanupMedia, setStatusSafe]);

  return {
    status,
    inputMode,
    setInputMode,
    transcript,
    setTranscript,
    transcriptState,
    transcriptMessage,
    asrProvider,
    retryable,
    elapsed,
    pauses,
    volume,
    audioBytes,
    error,
    audioUrl,
    start,
    stop,
    reset,
    retryTranscription,
    captureWarning: status === "recording" && elapsed >= MAX_SEC - 30,
  };
}
