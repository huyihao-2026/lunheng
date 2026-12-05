import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/features/auth/auth-forms";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "注册" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/practice");

  return (
    <AuthShell
      eyebrow="START HERE / 从这里开始"
      title="开始第一次训练"
      subtitle="先定一个目标。论衡每天只让你练一件事：读一个概念，把它讲清楚。"
    >
      <RegisterForm />
    </AuthShell>
  );
}
