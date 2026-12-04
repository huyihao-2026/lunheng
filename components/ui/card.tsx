import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "flat" | "open" }) {
  return (
    <div
      className={cn(
        variant === "flat" && "card-flat",
        variant === "open" && "rounded-card border border-line bg-white/30",
        variant === "default" && "card",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-start justify-between gap-3 px-7 pt-6", className)} {...props} />;
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-7 pb-7 pt-4", className)} {...props} />;
}

export function CardLabel({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("label-caps", className)} {...props} />;
}
