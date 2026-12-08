"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PauseInput } from "@/lib/evaluation/types";
import {
  classifyMicError,
  nextRecorderStatus,
  type RecorderStatus,
  type TranscriptState,
} from "@/lib/voice/voice-utils";
import { mergeTranscript, stripTrailingRepeat } from "@/lib/voice/merge";
import { encodeWav } from "@/lib/voice/wav";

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
  seq?: number;
};

function createSessionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID().replace(/-/g, "");
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export function useRecorder(options?: { lang?: string }) {
  const lang = options?.lang ?? "zh";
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
  const [chunkCount, setChunkCount] = useState(0);
  const [chunkPending, setChunkPending] = useState(0);

  const committedRef = useRef("");
  const elapsedRef = useRef(0);
  const startedAtRef = useRef(0);
  const stoppingRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);
  const audioUrlRef = useRef("");
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const workletRef = useRef<AudioWorkletNode | null>(null);
  const dataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);
  const silenceStartRef = useRef<number | null>(null);
  const pauseStartMsRef = useRef(0);
  const lastVolumeAtRef = useRef(0);
  const statusRef = useRef<RecorderStatus>("idle");
  const stopTracksTimerRef = useRef<number | null>(null);
  const sessionRef = useRef("");
  const chunkSeqRef = useRef(0);
  const chunkTextRef = useRef("");
  const chunkFailureRef = useRef(0);
  const chunkChainRef = useRef<Promise<void>>(Promise.resolve());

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
    if (stopTracksTimerRef.current) window.clearTimeout(stopTracksTimerRef.current);
    stopTracksTimerRef.current = null;
    try {
      workletRef.current?.disconnect();
    } catch {
      // 已断开
    }
    workletRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
    analyserNodeRef.current = null;
    dataRef.current = null;
    silenceStartRef.current = null;
  }, []);

  useEffect(
    () => () => {
      cleanupMedia();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    },
    [cleanupMedia],
  );

  const requestChunk = useCallback(
    async (blob: Blob, seq: number, sessionId: string) => {
      const form = new FormData();
      form.append("audio", blob, `chunk-${seq}.wav`);
      form.append("language", lang);
      setChunkPending((n) => n + 1);
      try {
        const response = await fetch(`/api/asr?mode=chunk&sessionId=${encodeURIComponent(sessionId)}&seq=${seq}`, {
          method: "POST",
          body: form,
        });
        const data = (await response.json().catch(() => ({}))) as AsrResponse;
        if (sessionRef.current !== sessionId) return;
        if (!response.ok) {
          chunkFailureRef.current += 1;
          if (chunkFailureRef.current <= 2) {
            setTranscriptMessage(data.message ?? "实时转写稍慢，停止后会补全。录音已保留。");
          }
          return;
        }
        setAsrProvider(data.provider ?? "whisper");
        const text = (data.text ?? "").trim();
        if (!text) return;
        chunkTextRef.current = mergeTranscript(chunkTextRef.current, text);
        setTranscript(chunkTextRef.current);
        if (!stoppingRef.current) setTranscriptState("listening");
        setTranscriptMessage(
          stoppingRef.current ? `已转写 ${seq + 1} 段，正在整理…` : `已转写 ${seq + 1} 段，继续听…`,
        );
      } catch {
        chunkFailureRef.current += 1;
        if (chunkFailureRef.current <= 2) setTranscriptMessage("实时转写稍慢，停止后会补全。录音已保留。");
      } finally {
        if (sessionRef.current === sessionId) setChunkPending((n) => Math.max(0, n - 1));
      }
    },
    [setTranscript, lang],
  );

  const enqueueChunk = useCallback(
    (blob: Blob) => {
      const sessionId = sessionRef.current;
      if (!sessionId) return;
      const seq = chunkSeqRef.current++;
      setChunkCount((n) => n + 1);
      chunkChainRef.current = chunkChainRef.current.then(() => requestChunk(blob, seq, sessionId)).catch(() => undefined);
    },
    [requestChunk],
  );

  const transcribeBlob = useCallback(
    async (blob: Blob) => {
      const sessionId = sessionRef.current;
      setError("");
      setRetryable(false);
      setTranscriptState("finalizing");
      setTranscriptMessage("正在整理完整转写…");
      const form = new FormData();
      form.append("audio", blob, "recording.webm");
      form.append("language", lang);
      try {
        const response = await fetch("/api/asr", { method: "POST", body: form });
        const data = (await response.json().catch(() => ({}))) as AsrResponse;
        if (sessionRef.current !== sessionId) return;
        if (!response.ok) {
          if (chunkTextRef.current.trim()) {
            setTranscript(chunkTextRef.current);
            setTranscriptState("done");
            setTranscriptMessage("完整转写未成功，已保留分块转写；可以继续修改。");
            return;
          }
          setTranscriptState("error");
          setTranscriptMessage(data.message ?? "服务端转写失败，录音已保留。");
          setRetryable(true);
          return;
        }
        setAsrProvider(data.provider ?? "");
        const text = stripTrailingRepeat((data.text ?? "").trim());
        if (text) {
          setTranscript(text);
          setTranscriptState("done");
          setTranscriptMessage("转写完成，可以修改后提交。");
        } else if (chunkTextRef.current.trim()) {
          setTranscript(chunkTextRef.current);
          setTranscriptState("done");
          setTranscriptMessage("已使用分块转写，可以修改后提交。");
        } else {
          setTranscriptState("error");
          setTranscriptMessage("转写没有返回文字。录音已保留，可以重试或直接输入。");
          setRetryable(true);
        }
      } catch {
        if (sessionRef.current !== sessionId) return;
        if (chunkTextRef.current.trim()) {
          setTranscript(chunkTextRef.current);
          setTranscriptState("done");
          setTranscriptMessage("完整转写失败，已保留分块转写；可以继续修改。");
          return;
        }
        setTranscriptState("error");
        setTranscriptMessage("转写请求失败，录音已保留。可以重试或直接输入。");
        setRetryable(true);
      }
    },
    [setTranscript, lang],
  );

  const retryTranscription = useCallback(() => {
    if (audioBlobRef.current) void transcribeBlob(audioBlobRef.current);
  }, [transcribeBlob]);

  const finalize = useCallback(
    async (blob: Blob | null) => {
      setStatusSafe("recorded");
      await chunkChainRef.current.catch(() => undefined);
      if (blob && blob.size > 0) {
        await transcribeBlob(blob);
      } else if (chunkTextRef.current.trim()) {
        setTranscriptState("done");
        setTranscriptMessage("已使用分块转写，可以修改后提交。");
      } else {
        setTranscriptState("error");
        setTranscriptMessage("没有捕获到可用音频，请重录或改用文字。");
      }
    },
    [setStatusSafe, transcribeBlob],
  );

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
          setPauses((prev) => [
            ...prev,
            { start: startSec, end: startSec + dur, duration: Math.round(dur * 10) / 10 },
          ]);
        }
        silenceStartRef.current = null;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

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
    setChunkCount(0);
    setChunkPending(0);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      audioUrlRef.current = "";
      return "";
    });
    committedRef.current = "";
    setTranscriptState("idle");
    chunksRef.current = [];
    audioBlobRef.current = null;
    chunkTextRef.current = "";
    chunkSeqRef.current = 0;
    chunkFailureRef.current = 0;
    chunkChainRef.current = Promise.resolve();
    sessionRef.current = createSessionId();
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
        const tracks = stream;
        stopTracksTimerRef.current = window.setTimeout(() => {
          tracks.getTracks().forEach((t) => t.stop());
          if (audioCtxRef.current) void audioCtxRef.current.close().catch(() => undefined);
          audioCtxRef.current = null;
        }, 250);
        window.setTimeout(() => void finalize(blob), 120);
      };
      mediaRecorder.start(1000);
      mediaRecorderRef.current = mediaRecorder;

      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      audioCtxRef.current = ctx;
      await ctx.resume().catch(() => undefined);
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      analyserNodeRef.current = analyser;
      dataRef.current = new Uint8Array(analyser.fftSize);

      try {
        await ctx.audioWorklet.addModule("/worklets/pcm-capture.js");
        const worklet = new AudioWorkletNode(ctx, "pcm-capture");
        const mute = ctx.createGain();
        mute.gain.value = 0;
        source.connect(worklet);
        worklet.connect(mute);
        mute.connect(ctx.destination);
        worklet.port.onmessage = (event: MessageEvent<{ type: string; pcm?: Float32Array }>) => {
          if (event.data.type !== "chunk" || !event.data.pcm) return;
          enqueueChunk(encodeWav(event.data.pcm));
        };
        workletRef.current = worklet;
      } catch {
        setTranscriptMessage("实时分块不可用，停止后会一次性转写。");
      }

      const now = performance.now();
      startedAtRef.current = now;
      pauseStartMsRef.current = now;
      elapsedRef.current = 0;
      setStatusSafe(nextRecorderStatus(statusRef.current, "started"));
      setTranscriptState("listening");
      setTranscriptMessage("正在边录边转写…");
      loop();
    } catch (err) {
      const classified = classifyMicError(err);
      setStatusSafe("error");
      setInputMode("text");
      setError(classified.message);
      cleanupMedia();
    }
  }, [cleanupMedia, enqueueChunk, finalize, loop, setStatusSafe]);

  const stop = useCallback(() => {
    if (statusRef.current !== "recording" && statusRef.current !== "requesting") return;
    stoppingRef.current = true;
    setStatusSafe(nextRecorderStatus(statusRef.current, "stop"));
    setTranscriptState("finalizing");
    setTranscriptMessage("正在收尾转写，录音已保留…");
    elapsedRef.current = Math.max(0, (performance.now() - startedAtRef.current) / 1000);
    setElapsed(elapsedRef.current);
    setVolume(0);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    try {
      workletRef.current?.disconnect();
    } catch {
      // 已断开
    }
    workletRef.current = null;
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
    chunkTextRef.current = "";
    sessionRef.current = createSessionId();
    setTranscriptState("idle");
    setTranscriptMessage("");
    setPauses([]);
    setElapsed(0);
    setVolume(0);
    setAudioBytes(0);
    setChunkCount(0);
    setChunkPending(0);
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
    chunkCount,
    chunkPending,
    start,
    stop,
    reset,
    retryTranscription,
    captureWarning: status === "recording" && elapsed >= MAX_SEC - 30,
  };
}
