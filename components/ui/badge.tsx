import * as React from "react";
import { cn } from "@/lib/utils";

const tones = {
  default: "border-line bg-white/45 text-ink-soft",
  accent: "border-accent/25 bg-accent/10 text-accent-deep",
  sage: "border-sage/20 bg-sage/10 text-sage",
  danger: "border-danger/20 bg-danger/10 text-danger",
  gold: "border-gold/30 bg-gold/10 text-[#8a6a2f]",
  outline: "border-line-strong bg-transparent text-muted",
} as const;

export function Badge({
  className,
  tone = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border px-2.5 py-1 font-sans text-[11px] leading-none",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
