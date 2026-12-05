"use client";

import { themeById } from "@/lib/theme/themes";
import { useTheme } from "./theme-provider";

export function ThemeBackground() {
  const { themeId, customUrl, tone } = useTheme();
  const theme = themeById(themeId);
  const showCustom = themeId === "clear" && customUrl;

  return (
    <div className="theme-background" data-theme={themeId} data-tone={tone} aria-hidden="true">
      <div className="theme-base" />
      {theme.image ? (
        <picture>
          <source srcSet={theme.image.webp} type="image/webp" />
          {/* 主题底图是运行时 public 资源，尺寸由 CSS 覆盖，不需要 next/image 的布局占位。 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={theme.image.jpg} alt="" className="theme-photo" />
        </picture>
      ) : null}
      {showCustom ? (
        // 用户上传的 blob URL 无法交给 next/image 优化。
        // eslint-disable-next-line @next/next/no-img-element
        <img src={customUrl} alt="" className="theme-photo" />
      ) : null}
      <div className="theme-veil" />
      <div className="theme-grain" />
    </div>
  );
}
