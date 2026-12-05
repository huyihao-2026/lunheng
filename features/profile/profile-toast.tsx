"use client";

import * as React from "react";
import { toast } from "sonner";

/** 保存成功后弹一次 toast；页面上的提示条仍在，方便无障碍读屏。 */
export function ProfileToast({ saved, error }: { saved?: string; error?: string }) {
  React.useEffect(() => {
    if (saved === "settings") toast.success("学习设置已保存");
    else if (saved) toast.success("资料已保存");
  }, [saved]);

  React.useEffect(() => {
    if (error === "avatar") toast.error("头像格式不支持或超过 120KB，请重新选择。");
    else if (error === "settings") toast.error("学习设置有字段不符合要求。");
    else if (error) toast.error("有字段不符合要求，请检查后再保存。");
  }, [error]);

  return null;
}
