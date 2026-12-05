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
      title="登录论衡"
      subtitle="继续你的表达训练。每天 15 分钟，读一个概念，脱稿讲 3–5 分钟。"
    >
      <LoginForm />
    </AuthShell>
  );
}
