import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/profile", label: "个人资料" },
  { href: "/settings", label: "学习设置" },
] as const;

export function AccountTabs({ active }: { active: "profile" | "settings" }) {
  return (
    <nav
      aria-label="账户"
      data-testid="account-tabs"
      className="glass-inset flex w-full gap-1 rounded-pill p-1 sm:w-fit"
    >
      {TABS.map((tab) => {
        const current = (tab.href === "/profile" && active === "profile") || (tab.href === "/settings" && active === "settings");
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex h-10 flex-1 items-center justify-center rounded-pill px-5 text-[16px] transition sm:flex-none",
              current ? "bg-action text-action-text shadow-soft" : "text-muted hover:text-ink",
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
