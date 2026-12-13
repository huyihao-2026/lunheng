"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function VocabularyError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[680px] flex-col justify-center py-12">
      <div className="card p-8">
        <p className="label-caps text-muted">ENGLISH / VOCABULARY</p>
        <h1 className="mt-3 font-serif text-[30px] leading-tight text-ink md:text-[38px]">
          这一页没能加载出来
        </h1>
        <p className="mt-3 text-[16px] leading-7 text-muted">
          你的学习进度没有丢。先重试一次；如果仍失败，回到词汇首页换一组词。
        </p>
        <div className="mt-5 flex items-start gap-2 rounded-inner border border-line bg-card/70 p-3 text-[14px] text-muted">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <span className="break-all">
            {error.message || "未知错误"}
            {error.digest ? ` · digest ${error.digest}` : ""}
          </span>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            <RotateCcw className="h-4 w-4" /> 重试
          </button>
          <Link href="/english/vocabulary" className="btn-secondary">
            回词汇
          </Link>
        </div>
      </div>
    </div>
  );
}
