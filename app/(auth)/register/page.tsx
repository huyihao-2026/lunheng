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
    <AuthShell title="创建账号" subtitle="保存训练记录，设置每日目标和提醒。">
      <RegisterForm />
    </AuthShell>
  );
}
