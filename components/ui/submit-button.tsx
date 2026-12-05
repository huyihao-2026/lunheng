"use client";

import * as React from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  pendingText?: string;
}

/**
 * 表单提交按钮：pending 时禁用 + spinner + aria-busy（V3 §9）。
 * 必须渲染在 <form> 内部才能读到 useFormStatus。
 */
export function SubmitButton({ children, pendingText = "处理中…", className, disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={cn("btn", className)}
      {...props}
    >
      {pending ? <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" /> : null}
      {pending ? pendingText : children}
    </button>
  );
}
