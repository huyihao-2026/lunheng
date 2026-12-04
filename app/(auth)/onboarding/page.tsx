import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/shell/logo";
import { requireUser } from "@/lib/session";
import { safeParseJson } from "@/lib/utils";
import { OnboardingFlow } from "@/features/onboarding/onboarding-flow";

export const metadata: Metadata = { title: "开始设置" };

export default async function OnboardingPage() {
  const user = await requireUser();
  const goals = safeParseJson<string[]>(user.goalsJson, []);
  if (goals.length > 0) redirect("/practice");

  return (
    <main className="relative min-h-dvh px-6">
      <header className="mx-auto flex h-20 max-w-[1180px] items-center justify-between">
        <Logo />
        <Link href="/login" className="text-[11px] text-muted transition hover:text-ink">
          换个账号
        </Link>
      </header>
      <OnboardingFlow name={user.name} />
    </main>
  );
}
