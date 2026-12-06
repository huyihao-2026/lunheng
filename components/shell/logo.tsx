import Link from "next/link";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link href="/practice" className={cn("group flex items-center gap-3", className)} aria-label="论衡首页">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-[13px] border border-white/80 bg-white/55 shadow-soft">
        <Flame className="h-[19px] w-[19px] text-accent" strokeWidth={1.6} />
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      {!compact ? (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-[21px] font-semibold tracking-[0.14em] text-ink">论衡</span>
          <span className="label-caps mt-1 font-label text-[12px] uppercase tracking-[0.28em] text-muted">
            Logic &amp; Speech
          </span>
        </span>
      ) : null}
    </Link>
  );
}
