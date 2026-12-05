import * as React from "react";
import { cn, clamp } from "@/lib/utils";

export function Progress({
  value,
  className,
  barClassName,
  tone = "accent",
}: {
  value: number;
  className?: string;
  barClassName?: string;
  tone?: "accent" | "sage" | "muted" | "danger";
}) {
  const v = clamp(value, 0, 100);
  const bg =
    tone === "sage"
      ? "bg-sage"
      : tone === "muted"
        ? "bg-muted-2"
        : tone === "danger"
          ? "bg-danger"
          : "bg-accent";
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={cn("h-1.5 w-full overflow-hidden rounded-pill bg-[rgb(var(--track-rgb)/0.55)]", className)}
    >
      <div
        className={cn("h-full rounded-pill transition-[width] duration-500", bg, barClassName)}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}

export function ScoreRing({
  value,
  size = 112,
  stroke = 9,
  label,
  sub,
  tone = "accent",
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: React.ReactNode;
  sub?: React.ReactNode;
  tone?: "accent" | "sage" | "muted";
}) {
  const v = clamp(value, 0, 100);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color =
    tone === "sage"
      ? "rgb(var(--sage-rgb))"
      : tone === "muted"
        ? "rgb(var(--muted-2-rgb))"
        : "rgb(var(--accent-rgb))";
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--track-rgb) / 0.55)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (v / 100) * c}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-[28px] font-semibold leading-none text-ink">{label ?? v}</span>
        {sub ? <span className="mt-1 text-[13px] uppercase tracking-[0.16em] text-muted">{sub}</span> : null}
      </div>
    </div>
  );
}
