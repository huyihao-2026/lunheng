"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const assetFailed = /ChunkLoadError|Loading chunk|dynamically imported module/i.test(error.name + " " + error.message);
  useEffect(() => {
    console.error("[app-error]", error);
  }, [error]);

  return (
    <div className="page-enter mx-auto flex min-h-[70vh] w-full max-w-[600px] flex-col justify-center px-4 py-16 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <p className="label-caps mt-5 text-muted">ERROR / 出了点问题</p>
      <h1 className="mt-3 font-serif text-[32px] leading-tight text-ink">这一页没能加载出来。</h1>
      <p className="mt-3 text-[16px] leading-7 text-muted">
        {assetFailed ? "页面资源未下载完整，点重试重新加载。" : "可能是网络抖动或数据读取失败。请重试，或回到今日练习。"}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={assetFailed ? () => window.location.reload() : reset} className="btn-primary">
          <RotateCcw className="h-4 w-4" /> 重试
        </button>
        <Link href="/practice" className="btn-secondary">
          回到今日
        </Link>
      </div>
      {error.digest ? <p className="mt-4 text-[16px] text-muted-2">错误编号 {error.digest}</p> : null}
    </div>
  );
}
