"use client";

import { usePathname } from "next/navigation";
import { AppHeader, MobileTabBar } from "@/components/shell/app-header";

export function AppChrome({
  user,
  children,
}: {
  user: { name: string; email: string; streak: number; avatarUrl: string | null; todayTrained: boolean };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <>
      <AppHeader user={user} />
      <main
        id="main"
        key={pathname}
        className="page-enter mx-auto w-full max-w-[1560px] px-4 pb-28 pt-5 md:px-6 md:pt-7 xl:pb-12"
      >
        {children}
      </main>
      <MobileTabBar pathname={pathname} />
    </>
  );
}
