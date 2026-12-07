import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AccountTabs } from "@/features/profile/account-tabs";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "学习设置未保存" };

export default async function SettingsInvalidPage() {
  await requireUser();

  return (
    <div className="mx-auto w-full max-w-[760px] pb-16">
      <p className="label-caps">ACCOUNT / 学习设置</p>
      <h1 className="mt-2 font-serif text-[28px] leading-[1.15] tracking-[-0.03em] text-ink md:text-[42px]">
        学习设置未保存
      </h1>
      <p className="mt-3 text-[16px] leading-7 text-muted">
        刚才的修改没有写入。你的原设置仍然有效，可以返回修改后再保存。
      </p>

      <div className="mt-5">
        <AccountTabs active="settings" />
      </div>

      <section className="card mt-5 px-5 py-6 md:px-7" role="alert">
        <h2 className="font-serif text-[22px] text-ink">请检查这几项</h2>
        <ul className="mt-3 space-y-2 text-[16px] leading-7 text-muted">
          <li>每日目标时长需要是 5–120 分钟。</li>
          <li>词书每组词数需要是 5–50。</li>
          <li>提醒时间需要使用 24 小时制，例如 21:00。</li>
        </ul>
        <Link href="/settings" className="btn-primary mt-6 inline-flex h-11 px-5">
          <ArrowLeft className="h-4 w-4" />
          返回设置
        </Link>
      </section>
    </div>
  );
}
