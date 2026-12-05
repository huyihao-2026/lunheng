import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "concept", label: "概念训练", href: "/training", hint: "15 分钟精讲 + 复述" },
  { key: "topic", label: "随机话题", href: "/training/topic", hint: "30 秒准备 + 3 分钟陈述" },
] as const;

export function TrainingTabs({ active }: { active: "concept" | "topic" }) {
  return (
    <div className="inline-flex rounded-pill border border-line bg-white/45 p-1 shadow-soft">
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={cn(
            "rounded-pill px-4 py-2 text-[13.5px] transition",
            active === tab.key ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
          )}
        >
          {tab.label}
          <span className="ml-2 hidden text-[13px] text-muted-2 sm:inline">{tab.hint}</span>
        </Link>
      ))}
    </div>
  );
}
