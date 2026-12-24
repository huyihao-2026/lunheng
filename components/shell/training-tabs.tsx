import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "concept", label: "概念训练", href: "/training" },
  { key: "topic", label: "随机话题", href: "/training/topic" },
] as const;

export function TrainingTabs({ active }: { active: "concept" | "topic" }) {
  return (
    <div className="grid w-full grid-cols-2 rounded-pill border border-line bg-white/45 p-1 shadow-soft sm:w-auto">
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={cn(
            "rounded-pill px-5 py-2 text-center text-[16px] transition",
            active === tab.key ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
