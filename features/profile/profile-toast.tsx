"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

/**
 * 保存结果只提示一次，并用 replace 去掉 ?saved/?error，
 * 避免刷新后提示再次出现（V6 §2 A2）。
 */
export function ProfileToast({ saved, error }: { saved?: string; error?: string }) {
  const router = useRouter();
  const shownRef = React.useRef(false);

  React.useEffect(() => {
    if (shownRef.current || (!saved && !error)) return;
    shownRef.current = true;

    if (saved) toast.success("资料已保存");
    else if (error === "avatar") toast.error("头像格式不支持或超过 120KB，请重新选择。");
    else if (error === "save") toast.error("保存失败，请稍后重试。");
    else toast.error("有字段不符合要求，请检查后再保存。");

    const timer = window.setTimeout(() => {
      router.replace("/profile", { scroll: false });
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [saved, error, router]);

  return null;
}
