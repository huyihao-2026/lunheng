"use client";

import { proofread, topicHints } from "@/lib/voice/editor";


import { useCallback, useEffect, useRef, useState } from "react";
import type { PauseInput } from "@/lib/evaluation/types";
import {
  classifyMicError,
  classifyRecorderIssue,
  EMPTY_SPEECH_STATS,
  evaluateMicTest,
  MIC_ISSUE_COPY,
  nextRecorderStatus,
  type AudioInputDevice,
  type MicDeviceState,
  type MicTestResult,
  type RecorderIssue,
  type RecorderStatus,
  type SpeechStats,
  type TranscriptState,
} from "@/lib/voice/voice-utils";
import { guardTranscript } from "@/lib/voice/guard";
import { mergeTranscript } from "@/lib/voice/merge";
import { encodeWav } from "@/lib/voice/wav";
// 服务端已经完成繁简转换和标点处理，客户端无需加载整份词典。
function makeRecorder(stream: MediaStream) {
  for (const mimeType of ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"]) {
    try {
      if (MediaRecorder.isTypeSupported?.(mimeType)) return new MediaRecorder(stream, { mimeType });
    } catch { /* 部分内置浏览器声明支持，但初始化失败。 */ }
  }
  return new MediaRecorder(stream);
}

function audioFileName(blob: Blob) {
  const type = blob.type.split(";")[0].toLowerCase();
  return "recording." + (type === "audio/mp4" ? "m4a" : type === "audio/ogg" ? "ogg" : type === "audio/wav" ? "wav" : "webm");
}

export type InputMode = "voice" | "text";
export type { RecorderStatus, SpeechStats, TranscriptState, AudioInputDevice, MicTestResult };

const SILENCE_MIN_SEC = 1.2;
const MAX_SEC = 300;
const VOICE_CHUNK_MS = 50;

type AsrResponse = {
  text?: string;
  original?: string;
  provider?: string;
  durationMs?: number;
  code?: string;
  message?: string;
  note?: string;
  seq?: number;
};

type WorkletChunk = {
  type: "chunk";
  pcm?: Float32Array;
  rms?: number;
  peak?: number;
  voicedMs?: number;
};

function createSessionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID().replace(/-/g, "");
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function deviceLabel(device: MediaDeviceInfo, index: number) {
  const label = device.label.trim();
  if (label) return label;
  return device.deviceId === "default" ? "系统默认麦克风" : `麦克风 ${index + 1}`;
}

export function useRecorder(options?: { lang?: string; context?: string }) {
  const lang = options?.lang ?? "zh";
  const [status, setStatusState] = useState<RecorderStatus>("idle");
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const context = options?.context ?? "";
  const [alternative, setAlternative] = useState("");
  const [original, setOriginal] = useState("");
  const [waitSec, setWaitSec] = useState(0);
  const [transcript, setTranscriptText] = useState("");
  const [transcriptState, setTranscriptState] = useState<TranscriptState>("idle");
  const [transcriptMessage, setTranscriptMessage] = useState("");
  const finalizing = transcriptState === "finalizing";
  useEffect(() => {
    setWaitSec(0);
    if (!finalizing) return;
    const start = Date.now();
    const timer = window.setInterval(() => setWaitSec(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, [finalizing]);
  const progress = "正在转写 · 已等待 " + waitSec + " 秒" + (waitSec >= 15 ? "，录音较长或服务繁忙，请勿刷新页面。" : "，请稍候…");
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
  const [skippedChunks, setSkippedChunks] = useState(0);
  const [devices, setDevices] = useState<AudioInputDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [deviceLabelText, setDeviceLabelText] = useState("");
  const [micState, setMicState] = useState<MicDeviceState | null>(null);
  const [issue, setIssueState] = useState<RecorderIssue>("none");
  const [deviceNotice, setDeviceNotice] = useState("");
  const [stats, setStats] = useState<SpeechStats>({ ...EMPTY_SPEECH_STATS });
  const [micTest, setMicTest] = useState<MicTestResult | null>(null);
  const [testingMic, setTestingMic] = useState(false);

  const preview = useRef<AbortController | null>(null);
  const whole = useRef<AbortController | null>(null);
  const metering = useRef(false);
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
  const statsRef = useRef<SpeechStats>({ ...EMPTY_SPEECH_STATS });
  const statsTickRef = useRef(0);
  const tickTsRef = useRef(0);
  const lastThresholdSentRef = useRef(0);
  const testStreamRef = useRef<MediaStream | null>(null);
  const selectedDeviceRef = useRef("");
  const issueRef = useRef<RecorderIssue>("none");
  const micTestUrlRef = useRef("");

  const setIssue = useCallback((next: RecorderIssue) => {
    issueRef.current = next;
    setIssueState(next);
  }, []);

  /** 把真实轨道状态同步到界面：这是区分“设备没声”和“用户没说话”的证据。 */
  const syncMicState = useCallback((track: MediaStreamTrack | null, ctx: AudioContext | null) => {
    if (!track) return;
    const settings = track.getSettings?.() ?? {};
    setMicState({
      supported: true,
      label: track.label || "系统默认麦克风",
      deviceId: settings.deviceId ?? "",
      readyState: track.readyState === "ended" ? "ended" : "live",
      muted: Boolean(track.muted),
      enabled: track.enabled,
      contextState: ctx ? (ctx.state as "running" | "suspended" | "closed") : "none",
      sampleRate: settings.sampleRate ?? 0,
      channelCount: settings.channelCount ?? 0,
    });
    if (track.muted) setIssue("device-silent");
  }, [setIssue]);

  const setStatusSafe = useCallback((s: RecorderStatus) => {
    statusRef.current = s;
    setStatusState(s);
  }, []);

  const setTranscript = useCallback((value: string) => {
    setTranscriptText(value);
  }, []);

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const seen = new Set<string>();
      const inputs: AudioInputDevice[] = [];
      list
        .filter((item) => item.kind === "audioinput")
        .forEach((item, index) => {
          // "default"/"communications" 是别名，和真实设备重复；统一用下面的「系统默认」项。
          if (item.deviceId === "default" || item.deviceId === "communications") return;
          const label = deviceLabel(item, index);
          const key = `${item.deviceId}|${label}`;
          if (seen.has(key)) return;
          seen.add(key);
          inputs.push({ deviceId: item.deviceId, label });
        });
      setDevices([{ deviceId: "", label: "系统默认（跟随系统）" }, ...inputs]);
      // 已选设备消失时明确回退到系统默认，并提示，不静默沿用错误设备。
      const stillThere = selectedDeviceRef.current && inputs.some((d) => d.deviceId === selectedDeviceRef.current);
      if (selectedDeviceRef.current && !stillThere) {
        selectedDeviceRef.current = "";
        setSelectedDeviceId("");
        setDeviceNotice("之前选中的麦克风已断开，已切回系统默认输入。");
      }
    } catch {
      // 权限未授予时枚举可能失败
    }
  }, []);

  const selectDevice = useCallback((deviceId: string) => {
    selectedDeviceRef.current = deviceId;
    setSelectedDeviceId(deviceId);
    setMicTest(null);
    setDeviceNotice("");
    setIssue("none");
  }, [setIssue]);

  const useSystemDefault = useCallback(() => {
    selectedDeviceRef.current = "";
    setSelectedDeviceId("");
    setMicTest(null);
    setIssue("none");
    setDeviceNotice("已改为跟随系统默认输入；录音时会重新读取当前默认设备。");
    void refreshDevices();
  }, [refreshDevices, setIssue]);

  const cleanupMedia = useCallback(() => {
    sessionRef.current = "";
    preview.current?.abort();
    whole.current?.abort();
    mediaRecorderRef.current = null;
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

  useEffect(() => {
    void refreshDevices();
    const handler = () => void refreshDevices();
    navigator.mediaDevices?.addEventListener?.("devicechange", handler);
    return () => {
      navigator.mediaDevices?.removeEventListener?.("devicechange", handler);
    };
  }, [refreshDevices]);

  useEffect(
    () => () => {
      cleanupMedia();
      testStreamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    },
    [cleanupMedia],
  );

  const requestChunk = useCallback(
    async (blob: Blob, seq: number, sessionId: string) => {
      if (sessionRef.current !== sessionId || stoppingRef.current || chunkFailureRef.current >= 2) return;
      const controller = new AbortController();
      preview.current = controller;
      const timer = window.setTimeout(() => controller.abort(), 10000);
      const form = new FormData();
      form.append("audio", blob, `chunk-${seq}.wav`);
      form.append("language", lang);
      if (lang === "zh") for (const word of topicHints(context)) form.append("hint", word);
      setChunkPending((n) => n + 1);
      try {
        const response = await fetch(`/api/asr?mode=chunk&sessionId=${encodeURIComponent(sessionId)}&seq=${seq}`, {
          method: "POST",
          body: form,
          signal: controller.signal,
        });
        const data = (await response.json().catch(() => ({}))) as AsrResponse;
        if (sessionRef.current !== sessionId || stoppingRef.current) return;
        if (!response.ok) {
          if (response.status === 422 || data.code === "ASR_HALLUCINATION") return;
          chunkFailureRef.current += 1;
          if (chunkFailureRef.current <= 2) {
            setTranscriptMessage(data.message ?? "实时转写稍慢，停止后会补全。录音已保留。");
          }
          return;
        }
        setAsrProvider(data.provider ?? "whisper");
        const guarded = guardTranscript(data.text ?? "");
        if (!guarded.ok) return;
        const text = guarded.text.trim();
        if (!text) return;
        chunkTextRef.current = mergeTranscript(chunkTextRef.current, text);
        setTranscript(lang === "zh" ? proofread(chunkTextRef.current, context).text : chunkTextRef.current);
        if (!stoppingRef.current) setTranscriptState("listening");
        setTranscriptMessage(
          stoppingRef.current ? `已转写 ${seq + 1} 段，正在整理…` : `已转写 ${seq + 1} 段，继续听…`,
        );
      } catch {
        if (sessionRef.current !== sessionId || stoppingRef.current) return;
        chunkFailureRef.current += 1;
        if (chunkFailureRef.current <= 2) setTranscriptMessage("实时转写稍慢，停止后会补全。录音已保留。");
      } finally {
        window.clearTimeout(timer);
        if (sessionRef.current === sessionId) setChunkPending((n) => Math.max(0, n - 1));
      }
    },
    [setTranscript, lang, context],
  );

  const enqueueChunk = useCallback(
    (blob: Blob) => {
      const sessionId = sessionRef.current;
      if (!sessionId || stoppingRef.current || chunkFailureRef.current >= 2) return;
      const seq = chunkSeqRef.current++;
      setChunkCount((n) => n + 1);
      chunkChainRef.current = chunkChainRef.current.then(() => requestChunk(blob, seq, sessionId)).catch(() => undefined);
    },
    [requestChunk],
  );

  const transcribeBlob = useCallback(
    async (blob: Blob) => {
      const sessionId = sessionRef.current;
      if (whole.current && !whole.current.signal.aborted) return;
      const controller = new AbortController();
      whole.current = controller;
      const timer = window.setTimeout(() => controller.abort(), 65000);
      setIssue("none");
      setError("");
      setRetryable(false);
      setTranscriptState("finalizing");
      setTranscriptMessage("正在整理完整转写…");
      try {
        const form = new FormData();
        form.append("audio", blob, audioFileName(blob));
        form.append("language", lang);
        if (lang === "zh") for (const word of topicHints(context)) form.append("hint", word);
        const response = await fetch("/api/asr", { method: "POST", body: form, signal: controller.signal });
        const data: AsrResponse = await response.json();
        if (sessionRef.current !== sessionId) return;
        const guarded = guardTranscript(data.text ?? "");
        if (response.ok && guarded.ok) {
          setAsrProvider(data.provider ?? "");
          const clean = lang === "en" ? guarded.text : guarded.text.replace(/([^。？！!?])$/, "$1。");
          const checked = lang === "zh" ? proofread(clean, context) : { text: clean, changes: [] };
          const previewText = chunkTextRef.current.trim();
          const count = (text: string) => text.replace(/[^一-龥a-z0-9]/gi, "").length;
          const loss = count(previewText) - count(checked.text);
          const shorter = lang === "zh" && loss >= Math.max(4, count(previewText) * 0.15);
          setOriginal(data.original || (checked.changes.length ? clean : ""));
          setAlternative(shorter ? checked.text : "");
          setTranscript(shorter ? previewText : checked.text);
          setTranscriptState("done");
          setTranscriptMessage(shorter ? "整段转写比实时稿短，已保留实时稿，请对照后提交。"
            : checked.changes.length ? "请核对用词：" + checked.changes.join("；")
            : data.original ? "已按本题术语校对，请核对原文。" : "转写完成，可以修改后提交。");
          return;
        }
        if (response.ok || data.code === "ASR_HALLUCINATION") {
          setTranscriptState("no-speech");
          setTranscriptMessage("没有识别到完整语音，可重试转写或改用文字。");
        } else {
          setTranscriptState("error");
          setTranscriptMessage(data.message || "转写服务暂时不可用，请重试。");
        }
      } catch {
        if (sessionRef.current !== sessionId) return;
        setTranscriptState("error");
        setTranscriptMessage(controller.signal.aborted ? "转写超时，录音已保留，可以重试。" : "网络中断，录音已保留，可以重试。");
      } finally {
        window.clearTimeout(timer);
        if (whole.current === controller) whole.current = null;
      }
      if (chunkTextRef.current.trim()) {
        setTranscriptState("done");
        setTranscriptMessage("只识别了部分内容，可补充文字或重试完整转写。");
      }
      setRetryable(true);
    },
    [setIssue, setTranscript, lang, context],
  );

  const retryTranscription = useCallback(() => {
    if (audioBlobRef.current) void transcribeBlob(audioBlobRef.current);
  }, [transcribeBlob]);

  const finalize = useCallback((blob: Blob | null) => {
    stoppingRef.current = true;
    preview.current?.abort();
    setStatusSafe("recorded");
    const stats = statsRef.current;
    const issue = classifyRecorderIssue(stats, { hasTranscript: Boolean(chunkTextRef.current) });
    // 音量计未运行或声音偏小时交给服务端识别，仅拦截持续数字静音。
    if (metering.current && issue === "device-silent" && stats.peak < 0.005 && stats.totalMs >= 1500) {
      setIssue(issue);
      setTranscriptState(issue);
      setTranscriptMessage("当前麦克风没有输入信号。请检查设备或改用文字。");
    } else if (blob?.size) {
      void transcribeBlob(blob);
    } else {
      setTranscriptState(chunkTextRef.current ? "done" : "error");
      setTranscriptMessage(chunkTextRef.current ? "已保留部分转写，请核对后提交。" : "没有收到录音，请重新录制或改用文字。");
    }
  }, [setIssue, setStatusSafe, transcribeBlob]);

  const loop = useCallback(() => {
    const analyser = analyserNodeRef.current;
    const data = dataRef.current;
    if (!analyser || !data) return;
    const tick = (ts: number) => {
      if (statusRef.current !== "recording") return;
      if (audioCtxRef.current?.state === "running") metering.current = true;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      let peak = 0;
      for (const v of data) {
        const x = (v - 128) / 128;
        sum += x * x;
        const abs = Math.abs(x);
        if (abs > peak) peak = abs;
      }
      const rms = Math.sqrt(sum / data.length);
      const current = statsRef.current;
      const dt = tickTsRef.current ? Math.min(250, ts - tickTsRef.current) : 16;
      tickTsRef.current = ts;
      const noiseFloor = rms < 0.03 ? Math.max(0.004, Math.min(0.03, current.noiseFloor * 0.97 + rms * 0.03)) : current.noiseFloor;
      const threshold = Math.max(0.010, noiseFloor * 1.8);
      const voiced = rms >= threshold;
      const next: SpeechStats = {
        totalMs: current.totalMs + dt,
        voicedMs: current.voicedMs + (voiced ? dt : 0),
        peak: Math.max(current.peak, peak),
        voicedRatio: 0,
        noiseFloor,
      };
      next.voicedRatio = next.totalMs > 0 ? next.voicedMs / next.totalMs : 0;
      statsRef.current = next;

      // 2 秒内波形全平：直接判定为设备级静音，而不是等用户说完再报“没检测到人声”。
      if (metering.current && next.totalMs >= 2000 && next.peak < 0.002 && issueRef.current === "none") {
        setIssue("device-silent");
        setTranscriptMessage(`${MIC_ISSUE_COPY["device-silent"].title}。${MIC_ISSUE_COPY["device-silent"].action}`);
      }

      const now = performance.now();
      if (now - lastVolumeAtRef.current > 90) {
        setVolume(Math.min(1, rms * 9));
        lastVolumeAtRef.current = now;
      }
      if (now - statsTickRef.current > 220) {
        statsTickRef.current = now;
        setStats({ ...next });
      }
      if (workletRef.current && now - lastThresholdSentRef.current > 700) {
        lastThresholdSentRef.current = now;
        workletRef.current.port.postMessage({ type: "threshold", value: threshold });
      }

      if (!voiced) {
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
  }, [setIssue]);

  const start = useCallback(async () => {
    if (statusRef.current === "recording" || statusRef.current === "requesting" || statusRef.current === "stopping") return;
    cleanupMedia();
    metering.current = false;
    setError("");
    setTranscriptMessage("");
    setAsrProvider("");
    setRetryable(false);
    setMicTest(null);
    setIssue("none");
    setDeviceNotice("");
    if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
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
    setSkippedChunks(0);
    setStats({ ...EMPTY_SPEECH_STATS });
    statsRef.current = { ...EMPTY_SPEECH_STATS };
    tickTsRef.current = 0;
    statsTickRef.current = 0;
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      audioUrlRef.current = "";
      return "";
    });
    setAlternative("");
    setOriginal("");
    setTranscript("");
    chunksRef.current = [];
    audioBlobRef.current = null;
    chunkTextRef.current = "";
    chunkSeqRef.current = 0;
    chunkFailureRef.current = 0;
    chunkChainRef.current = Promise.resolve();
    sessionRef.current = createSessionId();
    const recordingId = sessionRef.current;
    stoppingRef.current = false;

    try {
      const chosen = selectedDeviceRef.current;
      const buildConstraints = (deviceId: string): MediaTrackConstraints => ({
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      });
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: buildConstraints(chosen) });
      } catch (err) {
        const name = err instanceof Error ? err.name : "";
        if (!chosen || (name !== "OverconstrainedError" && name !== "NotFoundError")) throw err;
        // 显式设备失效时只降级到系统默认，并在界面说明，绝不静默换设备。
        stream = await navigator.mediaDevices.getUserMedia({ audio: buildConstraints("") });
        selectedDeviceRef.current = "";
        setSelectedDeviceId("");
        setDeviceNotice("选中的麦克风不可用（可能已断开），已退回系统默认输入。");
      }
      if (sessionRef.current !== recordingId) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      streamRef.current = stream;
      const track = stream.getAudioTracks()[0];
      if (track) {
        setDeviceLabelText(track.label || "当前麦克风");
        syncMicState(track, null);
        track.addEventListener("mute", () => {
          setMicState((prev) => (prev ? { ...prev, muted: true } : prev));
          setIssue("device-silent");
          setTranscriptMessage(`${MIC_ISSUE_COPY["device-silent"].title}：系统把当前输入标记为静音。`);
        });
        track.addEventListener("unmute", () => {
          setMicState((prev) => (prev ? { ...prev, muted: false } : prev));
          setIssue("none");
        });
        track.addEventListener("ended", () => {
          setMicState((prev) => (prev ? { ...prev, readyState: "ended" } : prev));
          setIssue("device-silent");
          setTranscriptMessage("输入轨道已结束（设备被拔出或切走）。停止后重选设备再录。");
        });
      }
      void refreshDevices();

      const mediaRecorder = makeRecorder(stream);
      mediaRecorder.ondataavailable = (event) => {
        if (sessionRef.current !== recordingId || mediaRecorderRef.current !== mediaRecorder) return;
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
        if (sessionRef.current !== recordingId || mediaRecorderRef.current !== mediaRecorder) return;
        mediaRecorderRef.current = null;
        if (stopTracksTimerRef.current) window.clearTimeout(stopTracksTimerRef.current);
        stopTracksTimerRef.current = null;
        const blob = chunksRef.current.length
          ? new Blob(chunksRef.current, { type: mediaRecorder.mimeType || chunksRef.current[0].type || "audio/webm" })
          : null;
        audioBlobRef.current = blob;
        if (blob && blob.size > 0) {
          setAudioBytes(blob.size);
          const url = URL.createObjectURL(blob);
          audioUrlRef.current = url;
          setAudioUrl(url);
        }
        stream.getTracks().forEach(t => t.stop());
        void audioCtxRef.current?.close().catch(() => undefined);
        audioCtxRef.current = null;
        finalize(blob);
      };
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(1000);
      startedAtRef.current = pauseStartMsRef.current = performance.now();
      elapsedRef.current = 0;
      setStatusSafe("recording");
      setTranscriptState("listening");
      setTranscriptMessage("正在录音，停止后会整理完整文字。");
      try {
        const Ctx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        audioCtxRef.current = ctx;
        void ctx.resume().catch(() => undefined);
        if (track) {
          syncMicState(track, ctx);
          ctx.addEventListener("statechange", () => syncMicState(track, ctx));
        }
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);
        analyserNodeRef.current = analyser;
        dataRef.current = new Uint8Array(analyser.fftSize);

        loop();
        await ctx.audioWorklet.addModule("/worklets/pcm-capture.js");
        if (sessionRef.current !== recordingId || stoppingRef.current) return;
        const worklet = new AudioWorkletNode(ctx, "pcm-capture");
        const mute = ctx.createGain();
        mute.gain.value = 0;
        source.connect(worklet);
        worklet.connect(mute);
        mute.connect(ctx.destination);
        worklet.port.onmessage = (event: MessageEvent<WorkletChunk>) => {
          const payload = event.data;
          if (sessionRef.current !== recordingId || stoppingRef.current) return;
          if (payload.type !== "chunk" || !payload.pcm) return;
          const threshold = Math.max(0.006, statsRef.current.noiseFloor * 1.5);
          const chunkVoicedMs = payload.voicedMs ?? 0;
          const hasVoice = chunkVoicedMs >= VOICE_CHUNK_MS || ((payload.rms ?? 0) >= threshold && (payload.peak ?? 0) >= 0.02);
          if (!hasVoice) {
            setSkippedChunks((n) => n + 1);
            return;
          }
          enqueueChunk(encodeWav(payload.pcm));
        };
        workletRef.current = worklet;
      } catch {
        if (sessionRef.current !== recordingId || stoppingRef.current) return;
        setTranscriptMessage("实时分块不可用，停止后会一次性转写。");
      }

    } catch (err) {
      if (sessionRef.current !== recordingId) return;
      setTranscriptState("error");
      const classified = classifyMicError(err);
      setStatusSafe("error");
      setInputMode("text");
      setError(classified.message);
      cleanupMedia();
    }
  }, [cleanupMedia, enqueueChunk, finalize, loop, refreshDevices, setIssue, setStatusSafe, syncMicState, setTranscript]);

  const testMicrophone = useCallback(async () => {
    if (testingMic || statusRef.current === "recording") return;
    setTestingMic(true);
    setMicTest(null);
    setDeviceNotice("");
    if (micTestUrlRef.current) {
      URL.revokeObjectURL(micTestUrlRef.current);
      micTestUrlRef.current = "";
    }
    let ctx: AudioContext | null = null;
    let stream: MediaStream | null = null;
    let testRecorder: MediaRecorder | null = null;
    const testChunks: Blob[] = [];
    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        const copy = MIC_ISSUE_COPY.unsupported;
        setIssue("unsupported");
        setMicTest({
          ok: false,
          issue: "unsupported",
          message: copy.title,
          detail: copy.action,
          peak: 0,
          voicedRatio: 0,
          label: "",
          deviceId: "",
          audioUrl: "",
          muted: false,
          readyState: "none",
        });
        setTestingMic(false);
        return;
      }
      const chosen = selectedDeviceRef.current;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
          ...(chosen ? { deviceId: { exact: chosen } } : {}),
        },
      });
      testStreamRef.current = stream;
      const track = stream.getAudioTracks()[0];
      const label = track?.label || "系统默认麦克风";
      syncMicState(track ?? null, null);
      const settings = track?.getSettings?.() ?? {};
      // 3 秒实测录音：既看波形，也能回放，确认“系统默认”到底指哪个设备。
      try {
        testRecorder = makeRecorder(stream);
        testRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) testChunks.push(event.data);
        };
        testRecorder.start(500);
      } catch {
        testRecorder = null;
      }
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctx();
      await ctx.resume().catch(() => undefined);
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      const deadline = performance.now() + 3000;
      let peak = 0;
      let voicedTicks = 0;
      let ticks = 0;
      const finish = async () => {
        const ratio = ticks ? voicedTicks / ticks : 0;
        let audioUrl = "";
        if (testRecorder && testRecorder.state !== "inactive") {
          try {
            await new Promise<void>((resolve) => {
              if (!testRecorder) return resolve();
              testRecorder.onstop = () => resolve();
              testRecorder.stop();
            });
          } catch {
            // 录音器可能已被回收
          }
        }
        if (testRecorder && testChunks.length) {
          const blob = new Blob(testChunks, { type: testRecorder.mimeType || testChunks[0].type || "audio/webm" });
          audioUrl = URL.createObjectURL(blob);
          micTestUrlRef.current = audioUrl;
        }
        const verdict = evaluateMicTest({
          peak,
          voicedRatio: ratio,
          muted: track?.muted,
          readyState: track?.readyState,
          contextState: ctx?.state,
        });
        if (verdict.issue !== "none") setIssue(verdict.issue);
        setMicTest({
          ok: verdict.ok,
          issue: verdict.issue,
          message: verdict.message,
          detail: verdict.detail,
          peak,
          voicedRatio: ratio,
          label,
          deviceId: settings.deviceId ?? "",
          audioUrl,
          muted: Boolean(track?.muted),
          readyState: track?.readyState ?? "none",
        });
        stream?.getTracks().forEach((t) => t.stop());
        void ctx?.close().catch(() => undefined);
        testStreamRef.current = null;
        setTestingMic(false);
      };
      const sample = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) {
          const x = (v - 128) / 128;
          sum += x * x;
          peak = Math.max(peak, Math.abs(x));
        }
        const rms = Math.sqrt(sum / data.length);
        if (rms > 0.018) voicedTicks++;
        ticks++;
        if (performance.now() < deadline) {
          window.setTimeout(sample, 100);
        } else {
          void finish();
        }
      };
      sample();
    } catch (err) {
      const classified = classifyMicError(err);
      const mapped: RecorderIssue =
        classified.code === "permission_denied" ? "permission" : classified.code === "no_device" ? "device-silent" : "device-silent";
      setIssue(mapped);
      setMicTest({
        ok: false,
        issue: mapped,
        message: classified.message,
        detail: "检查系统输入设备、静音键和浏览器权限；也可以直接用文字输入。",
        peak: 0,
        voicedRatio: 0,
        label: "",
        deviceId: "",
        audioUrl: "",
        muted: false,
        readyState: "none",
      });
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close().catch(() => undefined);
      testStreamRef.current = null;
      setTestingMic(false);
    }
  }, [setIssue, syncMicState, testingMic]);

  const stop = useCallback(() => {
    if (statusRef.current !== "recording") return;
    stoppingRef.current = true;
    setStatusSafe(nextRecorderStatus(statusRef.current, "stop"));
    setTranscriptState("finalizing");
    setTranscriptMessage("正在确认人声并整理转写，录音已保留…");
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
    const recorder = mediaRecorderRef.current;
    if (recorder) {
      // 部分内置浏览器没有发出 stop 事件，仍尝试使用已收到的音频。
      stopTracksTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current === recorder) recorder.onstop?.(new Event("stop"));
      }, 3000);
    }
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
    setAlternative("");
    setOriginal("");
    setTranscript("");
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
    setSkippedChunks(0);
    setStats({ ...EMPTY_SPEECH_STATS });
    statsRef.current = { ...EMPTY_SPEECH_STATS };
    setStatusSafe("idle");
    setError("");
    setAsrProvider("");
    setRetryable(false);
    setMicTest(null);
    setIssue("none");
    setDeviceNotice("");
    if (micTestUrlRef.current) {
      URL.revokeObjectURL(micTestUrlRef.current);
      micTestUrlRef.current = "";
    }
    audioBlobRef.current = null;
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      audioUrlRef.current = "";
      return "";
    });
  }, [cleanupMedia, setStatusSafe, setTranscript]);

  return {
    status,
    inputMode,
    setInputMode,
    transcript,
    setTranscript,
    transcriptState,
    original,
    alternative,
    previewText: alternative ? chunkTextRef.current : "",
    finalizing,
    transcriptMessage: finalizing ? progress : transcriptMessage,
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
    skippedChunks,
    devices,
    selectedDeviceId,
    selectDevice,
    useSystemDefault,
    deviceLabel: deviceLabelText,
    micState,
    issue,
    deviceNotice,
    stats,
    micTest,
    testingMic,
    testMicrophone,
    refreshDevices,
    start,
    stop,
    reset,
    retryTranscription,
    captureWarning: status === "recording" && elapsed >= MAX_SEC - 30,
  };
}
