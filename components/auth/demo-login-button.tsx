"use client";

import { useEffect } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { demoLoginStateAction } from "@/features/auth/actions";
import { cn } from "@/lib/utils";

function Submit({ label, pendingLabel, className }: { label: string; pendingLabel: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className={cn("btn-primary h-12 px-7 text-[15px]", className)}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          {pendingLabel}
        </>
      ) : (
        <>
          {label}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </>
      )}
    </button>
  );
}

/**
 * 演示账号直进按钮：提交到 demoLoginAction，不经过 /login。
 * 失败时 toast 提示，成功后由服务端 redirect 到 /practice。
 */
export function DemoLoginButton({
  label = "直接体验演示账号",
  pendingLabel = "正在进入演示…",
  className,
}: {
  label?: string;
  pendingLabel?: string;
  className?: string;
}) {
  const [state, formAction] = useActionState(demoLoginStateAction, null);

  useEffect(() => {
    if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="contents">
      <Submit label={label} pendingLabel={pendingLabel} className={className} />
    </form>
  );
}
