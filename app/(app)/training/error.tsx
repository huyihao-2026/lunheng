"use client";

import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function TrainingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[680px] flex-col justify-center py-12">
      <div className="card p-8">
        <p className="label-caps text-muted">TRAINING / 训练</p>
        <h1 className="mt-3 font-serif text-[30px] leading-tight text-ink md:text-[38px]">
          训练页没有加载出来
        </h1>
        <p className="mt-3 text-[16px] leading-7 text-muted">
          你的训练记录没有丢。可以重试，或先回今日练习继续。
          如果反复出现，把下面的错误编号发给管理员。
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
          <Link href="/practice" className="btn-secondary">
            回今日练习
          </Link>
        </div>
      </div>
    </div>
  );
}
