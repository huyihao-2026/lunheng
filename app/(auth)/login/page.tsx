import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/features/auth/auth-forms";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "登录" };

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/practice");

  return (
    <AuthShell
      eyebrow="WELCOME BACK / 欢迎回来"
      title="继续把话说清楚。"
      subtitle="今天只练 15 分钟。读一个概念，合上笔记，用自己的话讲一遍。"
    >
      <LoginForm />
    </AuthShell>
  );
}
