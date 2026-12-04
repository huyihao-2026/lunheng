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
      title="给自己一间安静的训练场。"
      subtitle="注册后用 1 分钟选目标，我们据此安排每天 15 分钟的内容。"
    >
      <RegisterForm />
    </AuthShell>
  );
}
