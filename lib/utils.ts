import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function formatMinutes(seconds: number) {
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} 分钟`;
  const h = Math.floor(m / 60);
  return `${h} 小时 ${m % 60} 分钟`;
}

const SHANGHAI = "Asia/Shanghai";

export function dateKeyShanghai(date = new Date()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: SHANGHAI,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(date);
}

export function formatCN(date: Date | string, opts?: Intl.DateTimeFormatOptions) {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: SHANGHAI,
    month: "long",
    day: "numeric",
    ...opts,
  }).format(d);
}

export function weekdayCN(date = new Date()) {
  return new Intl.DateTimeFormat("zh-CN", { timeZone: SHANGHAI, weekday: "long" }).format(date);
}

export function greetingCN(date = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: SHANGHAI,
      hour: "2-digit",
      hour12: false,
    }).format(date),
  );
  if (hour < 5) return "夜深了";
  if (hour < 11) return "早上好";
  if (hour < 13) return "中午好";
  if (hour < 18) return "下午好";
  return "晚上好";
}

export function pct(n: number, total: number) {
  if (!total) return 0;
  return Math.round((n / total) * 100);
}

export function pluralCN(n: number, unit: string) {
  return `${n} ${unit}`;
}

export function initials(name: string | null | undefined) {
  if (!name) return "衡";
  return name.trim().slice(-1) || "衡";
}

export function formatRelativeCN(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;
  const diff = Date.now() - date.getTime();
  if (diff < 0) {
    const ahead = -diff;
    if (ahead < 3_600_000) return `${Math.max(1, Math.floor(ahead / 60_000))} 分钟后`;
    if (ahead < 86_400_000) return `${Math.floor(ahead / 3_600_000)} 小时后`;
    if (ahead < 7 * 86_400_000) return `${Math.floor(ahead / 86_400_000)} 天后`;
    return formatCN(date, { month: "numeric", day: "numeric" });
  }
  if (diff < 60_000) return "刚刚";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;
  if (diff < 7 * 86_400_000) return `${Math.floor(diff / 86_400_000)} 天前`;
  return formatCN(date, { month: "numeric", day: "numeric" });
}

export function safeParseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
