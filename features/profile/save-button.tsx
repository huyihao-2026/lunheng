"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 顶部「保存修改」按钮：用原生 form 关联到 profile-form，
 * 提交期间禁用并显示 spinner，避免重复提交。
 */
export function ProfileSaveButton({
  formId = "profile-form",
  className,
}: {
  formId?: string;
  className?: string;
}) {
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    const form = document.getElementById(formId);
    if (!(form instanceof HTMLFormElement)) return;
    const onSubmit = () => setPending(true);
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, [formId]);

  return (
    <button
      type="submit"
      form={formId}
      disabled={pending}
      aria-busy={pending}
      className={cn("btn-primary px-5 py-2.5 text-[14px] disabled:opacity-70", className)}
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
      {pending ? "保存中…" : "保存修改"}
    </button>
  );
}
