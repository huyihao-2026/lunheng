"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva("btn text-[16px]", {
  variants: {
    variant: {
      primary:
        "h-11 bg-action px-6 text-action-text shadow-[0_10px_28px_rgb(var(--shadow-rgb)/0.28)] hover:brightness-105 active:translate-y-[1px]",
      secondary:
        "h-11 border border-line-strong bg-surface/55 px-5 text-ink-soft hover:bg-surface/85",
      outline:
        "h-11 border border-accent/35 bg-transparent px-5 text-accent-deep hover:bg-accent/10",
      ghost: "h-10 px-3 text-muted hover:bg-surface/50 hover:text-ink",
      icon: "h-10 w-10 rounded-full border border-line bg-surface/55 text-ink-soft hover:bg-surface/85",
      danger: "h-11 bg-danger/10 px-5 text-danger hover:bg-danger/15",
      link: "h-auto p-0 text-accent-deep underline-offset-4 hover:underline",
    },
    size: {
      sm: "h-9 px-4 text-[16px]",
      md: "",
      lg: "h-12 px-7 text-[16px]",
    },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** 异步提交中：禁用 + spinner + aria-busy（V3 §9） */
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props}>
          {children}
        </Slot>
      );
    }
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? <Loader2 aria-hidden className="h-4 w-4 shrink-0 animate-spin" /> : null}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
