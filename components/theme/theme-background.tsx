"use client";

import { useEffect, useRef, useState } from "react";
import { themeById, type ThemeId } from "@/lib/theme/themes";
import { useTheme } from "./theme-provider";

type PreviousLayer = { themeId: ThemeId; customUrl: string | null };

export function ThemeBackground() {
  const { themeId, customUrl, tone } = useTheme();
  const theme = themeById(themeId);
  const showCustom = themeId === "clear" && customUrl;
  const lastThemeRef = useRef<ThemeId>(themeId);
  const lastCustomRef = useRef<string | null>(customUrl);
  const [previous, setPrevious] = useState<PreviousLayer | null>(null);

  useEffect(() => {
    const changed = lastThemeRef.current !== themeId || lastCustomRef.current !== customUrl;
    if (!changed) return;
    setPrevious({ themeId: lastThemeRef.current, customUrl: lastCustomRef.current });
    lastThemeRef.current = themeId;
    lastCustomRef.current = customUrl;
    const timer = window.setTimeout(() => setPrevious(null), 260);
    return () => window.clearTimeout(timer);
  }, [themeId, customUrl]);

  const previousTheme = previous ? themeById(previous.themeId) : null;
  const previousCustom = previous?.themeId === "clear" ? previous.customUrl : null;
  const previousImage = previousTheme?.image;

  return (
    <div className="theme-background" data-theme={themeId} data-tone={tone} aria-hidden="true">
      <div className="theme-base" />
      {previousImage ? (
        <picture>
          <source srcSet={previousImage.webp} type="image/webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previousImage.jpg} alt="" className="theme-photo theme-photo-previous" />
        </picture>
      ) : null}
      {previousCustom ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={previousCustom} alt="" className="theme-photo theme-photo-previous" />
      ) : null}
      {theme.image ? (
        <picture key={`${themeId}-${theme.image.webp}`}>
          <source srcSet={theme.image.webp} type="image/webp" />
          {/* 主题底图是运行时 public 资源，尺寸由 CSS 覆盖，不需要 next/image 的布局占位。 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={theme.image.jpg} alt="" className="theme-photo theme-photo-enter" />
        </picture>
      ) : null}
      {showCustom ? (
        // 用户上传的 blob URL 无法交给 next/image 优化。
        // eslint-disable-next-line @next/next/no-img-element
        <img key={showCustom} src={customUrl} alt="" className="theme-photo theme-photo-enter" />
      ) : null}
      <div className="theme-veil" />
      <div className="theme-grain" />
    </div>
  );
}
