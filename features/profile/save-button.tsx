"use client";

import { Check } from "lucide-react";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

/**
 * 顶部「保存修改」按钮：必须渲染在 profile-form 内部，
 * 由 useFormStatus 提供真实 pending 状态（V6 §2 A1）。
 */
export function ProfileSaveButton({ className }: { className?: string }) {
  return (
    <SubmitButton
      pendingText="保存中…"
      className={cn("btn-primary h-11 gap-2 px-5 text-[16px]", className)}
    >
      <Check className="h-4 w-4" />
      保存修改
    </SubmitButton>
  );
}
