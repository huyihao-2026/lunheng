"use client";

import { Loader2, Mic } from "lucide-react";
import type { AudioInputDevice, MicTestResult } from "@/lib/voice/voice-utils";
import { cn } from "@/lib/utils";

export function MicSource({
  devices,
  selectedDeviceId,
  deviceLabel,
  onSelect,
  onTest,
  testing,
  micTest,
  disabled,
  compact = false,
}: {
  devices: AudioInputDevice[];
  selectedDeviceId: string;
  deviceLabel?: string;
  onSelect: (deviceId: string) => void;
  onTest: () => void;
  testing: boolean;
  micTest: MicTestResult | null;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <div className={cn("rounded-inner border border-line bg-white/35 p-3", compact ? "space-y-1.5" : "space-y-2")}>
      <div className="flex items-center justify-between gap-2">
        <span className="label-caps">MIC / 输入设备</span>
        <button
          type="button"
          onClick={onTest}
          disabled={disabled || testing}
          className="inline-flex items-center gap-1.5 rounded-pill border border-line px-3 py-1 text-[16px] text-ink-soft transition hover:bg-white/60 disabled:opacity-50"
        >
          {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mic className="h-3.5 w-3.5" />}
          {testing ? "正在检测…" : "检查麦克风 3 秒"}
        </button>
      </div>
      <select
        value={selectedDeviceId}
        onChange={(event) => onSelect(event.target.value)}
        disabled={disabled}
        aria-label="选择麦克风"
        className="h-9 w-full rounded-inner border border-line bg-white/55 px-2 text-[16px] text-ink-soft outline-none"
      >
        {devices.length === 0 ? <option value="">系统默认麦克风</option> : null}
        {devices.map((device) => (
          <option key={device.deviceId} value={device.deviceId}>
            {device.label}
          </option>
        ))}
      </select>
      {deviceLabel ? <p className="truncate text-[15px] text-muted">当前：{deviceLabel}</p> : null}
      {micTest ? (
        <p className={cn("text-[15px] leading-5", micTest.ok ? "text-sage" : "text-danger")}>
          {micTest.message}
          <span className="ml-1 text-muted">（输入 {Math.round(micTest.peak * 100)}%）</span>
        </p>
      ) : (
        <p className="text-[15px] leading-5 text-muted">人声为 0 时先检查系统输入设备；也可以直接用文字输入。</p>
      )}
    </div>
  );
}
