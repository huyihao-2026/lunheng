"use client";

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
import { dedupeTranscript, guardTranscript } from "@/lib/voice/guard";
import { mergeTranscript, stripTrailingRepeat } from "@/lib/voice/merge";
import { encodeWav } from "@/lib/voice/wav";
import { normalizeZhTranscript } from "@/lib/asr/postprocess";

export type InputMode = "voice" | "text";
export type { RecorderStatus, SpeechStats, TranscriptState, AudioInputDevice, MicTestResult };

const SILENCE_MIN_SEC = 1.2;
const MAX_SEC = 300;
const VOICE_CHUNK_MS = 70;

type AsrResponse = {
  text?: string;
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
    committedRef.current = value;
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
        chunkTextRef.current = dedupeTranscript(mergeTranscript(chunkTextRef.current, text));
        setTranscript(normalizeZhTranscript(chunkTextRef.current));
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
      const currentStats = statsRef.current;
      const resolved = classifyRecorderIssue(currentStats, { hasTranscript: Boolean(chunkTextRef.current.trim()) });
      if (resolved !== "none" && !chunkTextRef.current.trim()) {
        const copy = MIC_ISSUE_COPY[resolved];
        setIssue(resolved);
        setTranscriptState(resolved === "device-silent" ? "device-silent" : resolved === "unsupported" ? "unsupported" : "no-speech");
        setTranscriptMessage(`${copy.title}。${copy.body} ${copy.action}`);
        setRetryable(resolved === "no-speech");
        return;
      }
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
          if (data.code === "ASR_HALLUCINATION") {
            if (chunkTextRef.current.trim()) {
              setTranscript(normalizeZhTranscript(stripTrailingRepeat(chunkTextRef.current)));
              setTranscriptState("done");
              setTranscriptMessage("完整转写被拦截，已保留分块转写；可以修改后提交。");
              return;
            }
            setTranscriptState("no-speech");
            setTranscriptMessage("没有识别到有效语音。请检查输入设备，或改用文字输入。");
            setRetryable(true);
            return;
          }
          if (chunkTextRef.current.trim()) {
            setTranscript(normalizeZhTranscript(stripTrailingRepeat(chunkTextRef.current)));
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
        const guarded = guardTranscript((data.text ?? "").trim());
        const text = guarded.ok ? stripTrailingRepeat(guarded.text) : "";
        if (text) {
          setTranscript(normalizeZhTranscript(stripTrailingRepeat(text)));
          setTranscriptState("done");
          setTranscriptMessage("转写完成，可以修改后提交。");
        } else if (chunkTextRef.current.trim()) {
          setTranscript(normalizeZhTranscript(stripTrailingRepeat(chunkTextRef.current)));
          setTranscriptState("done");
          setTranscriptMessage("已使用分块转写，可以修改后提交。");
        } else {
          setTranscriptState("no-speech");
          setTranscriptMessage("没有识别到有效语音。请检查输入设备，或改用文字输入。");
          setRetryable(true);
        }
      } catch {
        if (sessionRef.current !== sessionId) return;
        if (chunkTextRef.current.trim()) {
          setTranscript(normalizeZhTranscript(stripTrailingRepeat(chunkTextRef.current)));
          setTranscriptState("done");
          setTranscriptMessage("完整转写失败，已保留分块转写；可以继续修改。");
          return;
        }
        setTranscriptState("error");
        setTranscriptMessage("转写请求失败，录音已保留。可以重试或直接输入。");
        setRetryable(true);
      }
    },
    [setIssue, setTranscript, lang],
  );

  const retryTranscription = useCallback(() => {
    if (audioBlobRef.current) void transcribeBlob(audioBlobRef.current);
  }, [transcribeBlob]);

  const finalize = useCallback(
    async (blob: Blob | null) => {
      setStatusSafe("recorded");
      await chunkChainRef.current.catch(() => undefined);
      const currentStats = statsRef.current;
      const resolved = classifyRecorderIssue(currentStats, { hasTranscript: Boolean(chunkTextRef.current.trim()) });
      setIssue(resolved);
      if (resolved !== "none" && !chunkTextRef.current.trim()) {
        const copy = MIC_ISSUE_COPY[resolved];
        setTranscriptState(resolved === "device-silent" ? "device-silent" : resolved === "unsupported" ? "unsupported" : "no-speech");
        setTranscriptMessage(`${copy.title}。${copy.body} ${copy.action}`);
        setRetryable(resolved === "no-speech");
        return;
      }
      const chunkText = chunkTextRef.current.trim();
      // 长录音已经由实时分块完整转写，停止时不再让用户等整段重跑。
      // 75 秒以内做整段校正：分块适合边录边出字，但块边界仍可能切词，
      // 整段识别没有拼接问题。实测 20 秒整段约 4.4 秒，返回的文本更干净。
      const shouldRunWholeAudio = blob?.size && (chunkText.length < 8 || elapsedRef.current <= 75);
      if (blob && blob.size > 0 && shouldRunWholeAudio) {
        await transcribeBlob(blob);
        // 兜底：分块转写可能在 final 之后覆盖状态，统一再清一次尾重启片段。
        const cleaned = stripTrailingRepeat(committedRef.current);
        const normalized = normalizeZhTranscript(cleaned);
        if (normalized !== committedRef.current) setTranscript(normalized);
      } else if (chunkText) {
        setTranscript(normalizeZhTranscript(stripTrailingRepeat(chunkText)));
        setTranscriptState("done");
        setTranscriptMessage("转写完成，可以修改后提交。");
      } else {
        setTranscriptState("no-speech");
        setTranscriptMessage("没有捕获到可用音频。请检查输入设备，或改用文字输入。");
      }
    },
    [setIssue, setStatusSafe, transcribeBlob],
  );

  const loop = useCallback(() => {
    const analyser = analyserNodeRef.current;
    const data = dataRef.current;
    if (!analyser || !data) return;
    const tick = (ts: number) => {
      if (statusRef.current !== "recording") return;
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
      if (next.totalMs >= 2000 && next.peak < 0.002 && issueRef.current === "none") {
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
    if (statusRef.current === "recording" || statusRef.current === "requesting") return;
    setError("");
    setTranscriptMessage("");
    setAsrProvider("");
    setRetryable(false);
    setMicTest(null);
    setIssue("none");
    setDeviceNotice("");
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
    committedRef.current = "";
    chunksRef.current = [];
    audioBlobRef.current = null;
    chunkTextRef.current = "";
    chunkSeqRef.current = 0;
    chunkFailureRef.current = 0;
    chunkChainRef.current = Promise.resolve();
    sessionRef.current = createSessionId();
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

      try {
        await ctx.audioWorklet.addModule("/worklets/pcm-capture.js");
        const worklet = new AudioWorkletNode(ctx, "pcm-capture");
        const mute = ctx.createGain();
        mute.gain.value = 0;
        source.connect(worklet);
        worklet.connect(mute);
        mute.connect(ctx.destination);
        worklet.port.onmessage = (event: MessageEvent<WorkletChunk>) => {
          const payload = event.data;
          if (payload.type !== "chunk" || !payload.pcm) return;
      const threshold = Math.max(0.010, statsRef.current.noiseFloor * 1.8);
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
  }, [cleanupMedia, enqueueChunk, finalize, loop, refreshDevices, setIssue, setStatusSafe, syncMicState]);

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
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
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
        const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
        testRecorder = new MediaRecorder(stream, { mimeType: mime });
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
          const blob = new Blob(testChunks, { type: testRecorder.mimeType || "audio/webm" });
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
    if (statusRef.current !== "recording" && statusRef.current !== "requesting") return;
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
