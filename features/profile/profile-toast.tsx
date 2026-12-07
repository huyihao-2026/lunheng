"use client";

import * as React from "react";
import { toast } from "sonner";

/**
 * 保存结果只提示一次，并清掉 ?saved/?error。
 * 用 history.replaceState 而不是 router.replace：同一路由的 RSC 导航
 * 在生产构建下可能把页面内容清空。这里不触发任何数据请求。
 */
export function ProfileToast({ saved, error }: { saved?: string; error?: string }) {
  const shownRef = React.useRef(false);

  React.useEffect(() => {
    if (shownRef.current || (!saved && !error)) return;
    shownRef.current = true;

    if (saved) toast.success("资料已保存");
    else if (error === "avatar") toast.error("头像格式不支持或超过 120KB，请重新选择。");
    else if (error === "save") toast.error("保存失败，请稍后重试。");
    else toast.error("有字段不符合要求，请检查后再保存。");

    const timer = window.setTimeout(() => {
      window.history.replaceState(null, "", "/profile");
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [saved, error]);

  return null;
}
