export type RecorderStatus = "idle" | "requesting" | "recording" | "stopping" | "recorded" | "error";
export type TranscriptState =
  | "idle"
  | "connecting"
  | "listening"
  | "finalizing"
  | "done"
  | "no-speech"
  | "device-silent"
  | "unsupported"
  | "error";

/**
 * 录音问题分类。device-silent 与 no-speech 必须分开：
 * - device-silent：输入流本身是数字静音（peak<0.005 且已录≥1.5s），不是用户没说话；
 * - no-speech：有环境电平（peak≥0.01）但人声占比太低。
 */
export type RecorderIssue = "none" | "device-silent" | "no-speech" | "permission" | "unsupported";

/** 音轨/AudioContext 的真实状态，用来区分“设备没声”和“逻辑没接上”。 */
export type MicDeviceState = {
  supported: boolean;
  label: string;
  deviceId: string;
  readyState: "live" | "ended" | "none";
  muted: boolean;
  enabled: boolean;
  contextState: "running" | "suspended" | "closed" | "none";
  sampleRate: number;
  channelCount: number;
};

export const idSuffix = (deviceId: string) => (deviceId ? deviceId.slice(-4) : "默认");

export const MIC_ISSUE_COPY: Record<Exclude<RecorderIssue, "none">, { title: string; body: string; action: string }> = {
  "device-silent": {
    title: "当前麦克风没有输入信号",
    body: "波形全是平的：系统把一个没有声音的设备设成了默认输入（常见是已断开的蓝牙耳机、虚拟声卡或「立体声混音」）。这不是你没说话。",
    action: "换一个输入设备或点「使用系统默认」，再点「检查麦克风 3 秒」；也可以直接用文字输入。",
  },
  "no-speech": {
    title: "检测到环境声，但没有检测到人声",
    body: "麦克风在工作，这一段里却没有稳定的人声。",
    action: "靠近麦克风、确认设备没被静音，再录一次；也可以直接用文字输入。",
  },
  permission: {
    title: "没有拿到麦克风权限",
    body: "浏览器或系统把录音权限拦住了，录音没有开始。",
    action: "点地址栏的麦克风图标允许权限，或直接用文字输入。",
  },
  unsupported: {
    title: "当前浏览器不支持录音",
    body: "这个浏览器没有提供 getUserMedia / MediaRecorder。",
    action: "换成 Chrome / Edge，或直接用文字输入。",
  },
};

/** 四步自检，配合「检查麦克风 3 秒」使用。 */
export const MIC_CHECK_STEPS = [
  "系统设置 → 声音 → 输入：默认设备和你选的设备是同一个",
  "设备自带的静音键 / 指示灯不是静音状态",
  "地址栏左侧的麦克风权限是「允许」",
  "点「检查麦克风 3 秒」，输入峰值应大于 10%",
] as const;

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
  issue: RecorderIssue;
  message: string;
  detail: string;
  peak: number;
  voicedRatio: number;
  label: string;
  deviceId: string;
  audioUrl: string;
  muted: boolean;
  readyState: string;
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

const DEVICE_SILENT_PEAK = 0.005;
const AUDIBLE_PEAK = 0.01;
const MIN_LISTEN_MS = 1500;

/**
 * 判定一段录音的问题。纯函数，便于单测。
 * 顺序：不支持/权限 → 数字静音 → 有电平无人声 → 正常。
 */
export function classifyRecorderIssue(
  stats: Pick<SpeechStats, "peak" | "voicedMs" | "voicedRatio" | "totalMs">,
  opts?: { error?: unknown; supported?: boolean; hasTranscript?: boolean },
): RecorderIssue {
  if (opts?.supported === false) return "unsupported";
  if (opts?.error) return "permission";
  if (opts?.hasTranscript) return "none";
  if (stats.totalMs < MIN_LISTEN_MS) return stats.voicedMs >= 500 ? "none" : "no-speech";
  if (stats.peak < DEVICE_SILENT_PEAK) return "device-silent";
  if (stats.peak < AUDIBLE_PEAK) return "device-silent";
  if (stats.voicedRatio < 0.05) return "no-speech";
  if (stats.voicedMs < 500) return "no-speech";
  return "none";
}

/** 3 秒实测的结论：同时看轨道状态、AudioContext 状态与峰值。 */
export function evaluateMicTest(input: {
  peak: number;
  voicedRatio: number;
  muted?: boolean;
  readyState?: string;
  contextState?: string;
}): { ok: boolean; issue: RecorderIssue; message: string; detail: string } {
  const pct = Math.round(input.peak * 100);
  if (input.muted) {
    const copy = MIC_ISSUE_COPY["device-silent"];
    return { ok: false, issue: "device-silent", message: copy.title, detail: "系统把这条输入轨道标记为 muted（静音键或系统面板静音）。" };
  }
  if (input.contextState && input.contextState !== "running") {
    const copy = MIC_ISSUE_COPY["device-silent"];
    return { ok: false, issue: "device-silent", message: copy.title, detail: `AudioContext 处于 ${input.contextState}，音频链路没有跑起来。` };
  }
  if (input.readyState && input.readyState === "ended") {
    const copy = MIC_ISSUE_COPY["device-silent"];
    return { ok: false, issue: "device-silent", message: copy.title, detail: "输入轨道已结束（设备被拔出或被别的程序抢走）。" };
  }
  if (input.peak < DEVICE_SILENT_PEAK) {
    const copy = MIC_ISSUE_COPY["device-silent"];
    return {
      ok: false,
      issue: "device-silent",
      message: copy.title,
      detail: `3 秒里输入峰值 ${pct}%，波形是一条平线；当前设备很可能是虚拟设备或已断开的蓝牙。`,
    };
  }
  if (input.peak < AUDIBLE_PEAK) {
    const copy = MIC_ISSUE_COPY["device-silent"];
    return { ok: false, issue: "device-silent", message: copy.title, detail: `输入峰值只有 ${pct}%，低于可闻底噪，系统增益可能被拉到最低。` };
  }
  if (input.voicedRatio < 0.12) {
    const copy = MIC_ISSUE_COPY["no-speech"];
    return {
      ok: false,
      issue: "no-speech",
      message: copy.title,
      detail: `有环境电平（峰值 ${pct}%），但人声只占 ${Math.round(input.voicedRatio * 100)}%。靠近麦克风再说。`,
    };
  }
  return { ok: true, issue: "none", message: "输入正常，已检测到人声。", detail: `峰值 ${pct}%，人声占比 ${Math.round(input.voicedRatio * 100)}%。` };
}
