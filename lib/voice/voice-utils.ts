export type RecorderStatus = "idle" | "requesting" | "recording" | "stopping" | "recorded" | "error";
export type TranscriptState =
  | "idle"
  | "connecting"
  | "listening"
  | "finalizing"
  | "done"
  | "no-speech"
  | "unsupported"
  | "error";

export type SpeechStats = {
  totalMs: number;
  voicedMs: number;
  peak: number;
  voicedRatio: number;
  noiseFloor: number;
};

export type AudioInputDevice = { deviceId: string; label: string };

export type MicTestResult = {
  ok: boolean;
  message: string;
  peak: number;
  voicedRatio: number;
  label: string;
};

export const EMPTY_SPEECH_STATS: SpeechStats = {
  totalMs: 0,
  voicedMs: 0,
  peak: 0,
  voicedRatio: 0,
  noiseFloor: 0.008,
};

export function classifyMicError(err: unknown): { code: string; message: string } {
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return { code: "permission_denied", message: "没有拿到麦克风权限。你可以直接用文字输入，或允许权限后重试。" };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return { code: "no_device", message: "没有找到麦克风。插上耳机或直接用文字输入。" };
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return { code: "device_busy", message: "麦克风被其他程序占用。关掉会议/录音软件后重试，或改用文字输入。" };
  }
  if (name === "OverconstrainedError") {
    return { code: "constraint", message: "当前麦克风不满足录音参数，已建议改用文字输入。" };
  }
  return { code: "unknown", message: "麦克风启动失败。录音没有开始；你可以重试或改用文字输入。" };
}

export function classifySpeechError(code: string): { fatal: boolean; message: string } {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return { fatal: true, message: "浏览器没有开放实时转写。录音会继续，停止后自动用服务端转写。" };
    case "network":
      return { fatal: true, message: "实时转写网络中断。录音继续，停止后会自动重试转写。" };
    case "no-speech":
      return { fatal: false, message: "还没听到声音。靠近麦克风一点，或者继续用文字输入。" };
    case "audio-capture":
      return { fatal: true, message: "麦克风被占用。录音可能中断，建议停止后检查设备。" };
    case "aborted":
      return { fatal: true, message: "实时转写已停止，录音仍会保留。" };
    default:
      return { fatal: false, message: "实时转写暂时不可用，录音会继续。" };
  }
}

export function nextRecorderStatus(current: RecorderStatus, event: "request" | "started" | "stop" | "recorded" | "fail" | "reset"): RecorderStatus {
  const table: Record<RecorderStatus, Partial<Record<typeof event, RecorderStatus>>> = {
    idle: { request: "requesting", reset: "idle" },
    requesting: { started: "recording", fail: "error", reset: "idle" },
    recording: { stop: "stopping", fail: "error" },
    stopping: { recorded: "recorded", fail: "error" },
    recorded: { reset: "idle", request: "requesting" },
    error: { reset: "idle", request: "requesting" },
  };
  return table[current][event] ?? current;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
