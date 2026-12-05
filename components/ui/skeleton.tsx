import { cn } from "@/lib/utils";

/** 骨架屏基础块：纯 CSS 扫光，尊重 prefers-reduced-motion。 */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("skeleton block", className)} />;
}

/** 应用内页面通用骨架：标题 + 主卡 + 侧栏。 */
export function PageSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="page-enter pb-16 pt-2" aria-busy="true" aria-live="polite">
      <span className="sr-only">正在加载页面…</span>
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-4 h-10 w-[min(560px,80%)]" />
      <Skeleton className="mt-3 h-4 w-[min(640px,90%)]" />
      <div className="mt-8 grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <Skeleton className="h-[220px] w-full rounded-card" />
          {Array.from({ length: rows }).map((_, index) => (
            <Skeleton key={index} className="h-[104px] w-full rounded-card" />
          ))}
        </div>
        <div className="space-y-4">
          <Skeleton className="h-[180px] w-full rounded-card" />
          <Skeleton className="h-[150px] w-full rounded-card" />
        </div>
      </div>
    </div>
  );
}
