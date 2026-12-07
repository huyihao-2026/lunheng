"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, LogOut, Settings, UserRound } from "lucide-react";
import { Flame } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/shell/logo";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { navActive, primaryNav } from "@/components/shell/nav-config";
import { logoutAction } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

type HeaderUser = {
  name: string;
  email: string;
  streak: number;
  avatarUrl: string | null;
  todayTrained: boolean;
};

export function AppHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 px-3 pt-2 md:px-5 md:pt-5">
      <div className="glass-strong mx-auto flex h-[52px] w-full max-w-[1560px] items-center gap-3 rounded-[22px] px-3 md:h-[76px] md:gap-5 md:rounded-[28px] md:px-7">
        <Logo className="hidden shrink-0 sm:flex" />
        <Logo compact className="shrink-0 sm:hidden" />

        <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex" aria-label="主导航">
          {primaryNav.map((item) => {
            const active = navActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center gap-2 rounded-pill px-4 text-[16px] transition-colors",
                  active
                    ? "bg-white/80 text-ink shadow-[0_4px_16px_rgba(120,92,60,0.08)]"
                    : "text-muted hover:bg-white/45 hover:text-ink-soft",
                )}
              >
                <Icon className="h-[15px] w-[15px]" strokeWidth={1.7} />
                {item.label}
                {active ? (
                  <span className="absolute -bottom-[9px] left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-accent" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-2.5">
          <Link
            href="/leaderboard"
            className="hidden h-10 items-center gap-1.5 rounded-pill border border-line bg-white/45 px-3.5 text-[16px] text-ink-soft transition hover:bg-white/75 sm:flex"
          >
            <Flame className="h-[14px] w-[14px] text-accent" strokeWidth={1.8} />
            连续 <span className="num font-medium">{user.streak}</span> 天
          </Link>

          <ThemeSwitcher />

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                aria-label="通知"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white/45 text-ink-soft transition hover:bg-white/75"
              >
                <Bell className="h-[17px] w-[17px]" strokeWidth={1.6} />
                {user.todayTrained ? null : (
                  <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-accent" />
                )}
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={10}
                className="z-50 w-[264px] rounded-inner border border-line bg-paper/95 p-4 shadow-float backdrop-blur-xl"
              >
                <p className="label-caps">通知</p>
                <div className="mt-3 space-y-3 text-[16px] leading-6 text-ink-soft">
                  <p>{user.todayTrained ? "今天已经练过。想再练一次，随时开始。" : "今天还没有练。15 分钟就够了。"}</p>
                  <p className="text-muted">
                    {user.todayTrained
                      ? `连续第 ${user.streak} 天已记录，明天同一时间见。`
                      : "今天完成一次训练，就会开始记录连续天数。"}
                  </p>
                </div>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button type="button" className="group flex items-center gap-2 rounded-pill" aria-label="账户菜单">
                <Avatar name={user.name} src={user.avatarUrl || null} size={40} />
                <ChevronDown className="hidden h-3.5 w-3.5 text-muted transition group-data-[state=open]:rotate-180 md:block" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={10}
                className="z-50 w-[220px] rounded-inner border border-line bg-paper/95 p-2 shadow-float backdrop-blur-xl"
              >
                <div className="px-3 py-2">
                  <p className="font-serif text-[16px] font-semibold">{user.name}</p>
                  <p className="mt-0.5 truncate text-[16px] text-muted">{user.email}</p>
                </div>
                <DropdownMenu.Separator className="my-1 h-px bg-line" />
                <DropdownMenu.Item asChild>
                  <Link href="/profile" className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-[16px] text-ink-soft outline-none hover:bg-white/70">
                    <UserRound className="h-4 w-4" /> 个人资料
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild>
                  <Link href="/settings" className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-[16px] text-ink-soft outline-none hover:bg-white/70">
                    <Settings className="h-4 w-4" /> 学习设置
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="my-1 h-px bg-line" />
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-[16px] text-muted outline-none hover:bg-white/70 hover:text-danger"
                  >
                    <LogOut className="h-4 w-4" /> 退出登录
                  </button>
                </form>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>
    </header>
  );
}

export function MobileTabBar({ pathname }: { pathname: string }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgb(var(--shadow-rgb)/0.12)] backdrop-blur-xl xl:hidden"
      aria-label="移动端导航"
    >
      <div className="mx-auto flex h-[60px] max-w-[560px] items-stretch justify-around px-1">
      {primaryNav.map((item) => {
        const active = navActive(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[15px]",
              active ? "text-accent-deep" : "text-muted",
            )}
          >
            {active ? <span className="absolute top-0 h-0.5 w-6 rounded-full bg-accent" /> : null}
            <Icon className="h-5 w-5" strokeWidth={active ? 2 : 1.6} />
            {item.label}
          </Link>
        );
      })}
      </div>
    </nav>
  );
}
