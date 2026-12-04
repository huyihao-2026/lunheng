"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("btn", {
  variants: {
    variant: {
      primary:
        "h-11 bg-accent px-6 text-white shadow-[0_10px_28px_rgba(232,154,74,0.32)] hover:bg-accent-deep active:translate-y-[1px]",
      secondary:
        "h-11 border border-line-strong bg-white/55 px-5 text-ink-soft hover:bg-white/85",
      outline:
        "h-11 border border-accent/35 bg-transparent px-5 text-accent-deep hover:bg-accent/10",
      ghost: "h-10 px-3 text-muted hover:bg-white/50 hover:text-ink",
      icon: "h-10 w-10 rounded-full border border-line bg-white/55 text-ink-soft hover:bg-white/85",
      danger: "h-11 bg-danger/10 px-5 text-danger hover:bg-danger/15",
      link: "h-auto p-0 text-accent-deep underline-offset-4 hover:underline",
    },
    size: {
      sm: "h-9 px-4 text-[13px]",
      md: "",
      lg: "h-12 px-7 text-[15px]",
    },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
