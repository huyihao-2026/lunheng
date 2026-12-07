"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function SettingsNotice({ saved, error }: { saved?: string; error?: string }) {
  const router = useRouter();

  useEffect(() => {
    if (!saved && !error) return;
    const timer = window.setTimeout(() => {
      router.replace("/settings", { scroll: false });
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [saved, error, router]);

  if (saved) {
    return (
      <div className="rounded-pill border border-sage/25 bg-sage/10 px-4 py-2 text-[16px] text-sage" role="status" aria-live="polite">
        学习设置已保存。
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-pill border border-danger/25 bg-danger/10 px-4 py-2 text-[16px] text-danger" role="alert">
        {error === "save"
          ? "保存失败，设置没有写入。请稍后再试。"
          : "请检查每日目标（5–120 分钟）、每组词数（5–50）和提醒时间。"}
      </div>
    );
  }

  return null;
}
