"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function SettingsError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-[560px] py-16 text-center">
      <p className="label-caps">SETTINGS / 读取失败</p>
      <h1 className="mt-3 font-serif text-[30px] leading-tight text-ink">学习设置没有加载出来</h1>
      <p className="mt-3 text-[16px] leading-7 text-muted">
        你的学习记录和训练数据都还在。可以先重试；如果仍然不行，回今日继续练习，稍后再改设置。
      </p>
      {error.digest ? <p className="mt-2 text-[16px] text-muted-2">错误编号 {error.digest}</p> : null}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary h-11 gap-2 px-5 text-[16px]">
          <RotateCcw className="h-4 w-4" /> 重试
        </button>
        <Link href="/practice" className="btn-secondary h-11 px-5 text-[16px]">
          回到今日
        </Link>
      </div>
    </div>
  );
}
