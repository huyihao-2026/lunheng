"use client";

import * as React from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const MAX_AVATAR_BYTES = 120 * 1024;
const OUTPUT_SIZE = 320;

async function fileToAvatar(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error("请选择 JPG、PNG 或 WebP 图片。");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("图片超过 8MB，请换一张更小的。");
  }

  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("这张图片读不出来，请换一张试试。"));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }

  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) throw new Error("这张图片读不出来，请换一张试试。");
  const sx = Math.round((image.naturalWidth - side) / 2);
  const sy = Math.round((image.naturalHeight - side) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("当前浏览器不支持图片处理，请换一个浏览器。");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  ctx.drawImage(image, sx, sy, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

  let quality = 0.82;
  let data = canvas.toDataURL("image/jpeg", quality);
  while (data.length * 0.75 > MAX_AVATAR_BYTES && quality > 0.46) {
    quality = Math.round((quality - 0.08) * 100) / 100;
    data = canvas.toDataURL("image/jpeg", quality);
  }
  if (data.length * 0.75 > MAX_AVATAR_BYTES) {
    throw new Error("这张图片压不到 120KB 以内，请换一张更简单的。");
  }
  return data;
}

/**
 * 头像上传：本地压缩成 320×320 JPEG（≤120KB）后随「保存修改」一起提交。
 * 表单元素在页面另一处，所以隐藏字段用 form="profile-form" 关联。
 */
export function AvatarUpload({
  name,
  initialUrl,
  formId = "profile-form",
}: {
  name: string;
  initialUrl: string | null;
  formId?: string;
}) {
  const [value, setValue] = React.useState<string | null>(initialUrl);
  const [dirty, setDirty] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const openPicker = () => inputRef.current?.click();

  async function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const data = await fileToAvatar(file);
      // 有 R2 绑定的部署会把对象存进 R2 并返回 /api/avatar?key=...；
      // 本地 / Docker 返回 stored:false，继续用 data URI（旧行为）。
      let nextValue = data;
      try {
        const response = await fetch("/api/avatar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl: data }),
        });
        const payload = (await response.json().catch(() => null)) as { stored?: boolean; url?: string } | null;
        if (response.ok && payload?.stored && payload.url) nextValue = payload.url;
      } catch {
        // 网络失败时保留 data URI，不阻塞保存。
      }
      setValue(nextValue);
      setDirty(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "头像处理失败，请重试。");
    } finally {
      setBusy(false);
    }
  }

  function remove() {
    setValue(null);
    setDirty(true);
    setError(null);
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative mx-auto w-fit">
        <button
          type="button"
          onClick={openPicker}
          aria-label="更换头像"
          className="group relative block rounded-[26px] outline-none transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Avatar name={name} src={value} size={92} className="rounded-[26px]" />
          <span className="absolute inset-0 grid place-items-center rounded-[26px] bg-ink/45 text-[16px] text-white opacity-0 transition group-hover:opacity-100">
            更换
          </span>
          {busy ? (
            <span className="absolute inset-0 grid place-items-center rounded-[26px] bg-ink/55 text-white">
              <Loader2 className="h-5 w-5 animate-spin" />
            </span>
          ) : null}
        </button>
        <button
          type="button"
          onClick={openPicker}
          tabIndex={-1}
          aria-hidden
          className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border border-line bg-card text-muted shadow-soft transition hover:text-ink"
        >
          <Camera className="h-3.5 w-3.5" />
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={onPick}
        aria-label="选择头像图片"
      />
      <input type="hidden" name="avatarUrl" value={value ?? ""} form={formId} />

      <p className={cn("mt-2.5 text-[16px] leading-5", error ? "text-danger" : "text-muted-2")} aria-live="polite">
        {error ??
          (busy
            ? "正在压缩…"
            : dirty
              ? "预览已更新，点「保存修改」后生效。"
              : value
                ? "头像只存本机数据库，可随时移除。"
                : "点击头像上传，JPG / PNG / WebP，≤8MB。")}
      </p>

      {value ? (
        <button
          type="button"
          onClick={remove}
          className="mt-1 inline-flex items-center gap-1 text-[16px] text-muted transition hover:text-danger"
        >
          <Trash2 className="h-3 w-3" /> 移除头像
        </button>
      ) : null}
    </div>
  );
}
