import Link from "next/link";
import { cn } from "@/lib/utils";

export function EnglishTabs({ active }: { active: "vocabulary" | "shadowing" }) {
  return (
    <div className="inline-flex items-center gap-1 rounded-pill border border-line bg-white/45 p-1">
      <Link
        href="/english/vocabulary"
        className={cn(
          "rounded-pill px-4 py-2 text-[11.5px] transition",
          active === "vocabulary" ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
        )}
      >
        词汇
      </Link>
      <Link
        href="/english/shadowing"
        className={cn(
          "rounded-pill px-4 py-2 text-[11.5px] transition",
          active === "shadowing" ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
        )}
      >
        跟读
      </Link>
    </div>
  );
}
