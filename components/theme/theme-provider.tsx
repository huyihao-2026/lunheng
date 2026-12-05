"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  autoThemeForHour,
  isDarkTheme,
  pickRandomTheme,
  themeById,
  type ThemeId,
  type ThemeMode,
} from "@/lib/theme/themes";
import { modeSaveCookie, themeSaveCookie } from "@/lib/theme/theme-utils";
import {
  averageLuminance,
  compressBackground,
  deleteCustomBackground,
  loadCustomBackground,
  saveCustomBackground,
} from "@/lib/theme/storage";

type ThemeContextValue = {
  themeId: ThemeId;
  mode: ThemeMode;
  tone: "light" | "dark";
  customUrl: string | null;
  hasCustomBackground: boolean;
  uploadBackground: (file: File) => Promise<void>;
  clearCustomBackground: () => Promise<void>;
  setTheme: (id: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  resetTheme: () => Promise<void>;
  error: string | null;
  clearError: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

export function ThemeProvider({
  initialTheme,
  initialMode,
  children,
}: {
  initialTheme: ThemeId;
  initialMode: ThemeMode;
  children: React.ReactNode;
}) {
  const [themeId, setThemeId] = useState<ThemeId>(initialTheme);
  const [mode, setModeState] = useState<ThemeMode>(initialMode);
  const [tone, setTone] = useState<"light" | "dark">(isDarkTheme(initialTheme) ? "dark" : "light");
  const [customUrl, setCustomUrl] = useState<string | null>(null);
  const [hasCustomBackground, setHasCustomBackground] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const urlRef = useRef<string | null>(null);

  const applyDom = useCallback((id: ThemeId, nextMode: ThemeMode) => {
    setThemeId(id);
    setModeState(nextMode);
    const dark = isDarkTheme(id);
    setTone((prev) => (id === "clear" ? prev : dark ? "dark" : "light"));
    document.documentElement.setAttribute("data-theme", id);
    document.documentElement.setAttribute("data-mode", nextMode);
    document.documentElement.setAttribute("data-tone", id === "clear" ? document.documentElement.getAttribute("data-tone") || "light" : dark ? "dark" : "light");
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }, []);

  useEffect(() => {
    const domTheme = document.documentElement.getAttribute("data-theme") as ThemeId | null;
    const domMode = document.documentElement.getAttribute("data-mode") as ThemeMode | null;
    if (domTheme) setThemeId(domTheme);
    if (domMode) setModeState(domMode);
    if (domTheme) setTone(isDarkTheme(domTheme) ? "dark" : "light");
  }, []);

  useEffect(() => {
    let disposed = false;
    void loadCustomBackground().then(async (blob: Blob | null) => {
      if (disposed || !blob) return;
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setCustomUrl(url);
      setHasCustomBackground(true);
      const luma = await averageLuminance(blob);
      if (!disposed && document.documentElement.getAttribute("data-theme") === "clear") {
        const nextTone = luma < 0.45 ? "dark" : "light";
        setTone(nextTone);
        document.documentElement.setAttribute("data-tone", nextTone);
        document.documentElement.style.colorScheme = nextTone;
      }
    });
    return () => {
      disposed = true;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  useEffect(() => {
    if (mode !== "auto") return;
    const tick = () => {
      const next = autoThemeForHour(new Date().getHours());
      if (next !== themeId) {
        applyDom(next, "auto");
        themeSaveCookie(next, "auto");
      }
    };
    const timer = window.setInterval(tick, 15 * 60 * 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [mode, themeId, applyDom]);

  const setTheme = useCallback(
    (id: ThemeId) => {
      applyDom(id, "fixed");
      themeSaveCookie(id, "fixed");
      document.documentElement.setAttribute("data-tone", isDarkTheme(id) ? "dark" : "light");
    },
    [applyDom],
  );

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      if (nextMode === "auto") {
        const next = autoThemeForHour(new Date().getHours());
        applyDom(next, "auto");
        themeSaveCookie(next, "auto");
        return;
      }
      if (nextMode === "random") {
        const next = pickRandomTheme(themeId);
        applyDom(next, "random");
        modeSaveCookie("random");
        return;
      }
      applyDom(themeId, "fixed");
      themeSaveCookie(themeId, "fixed");
    },
    [applyDom, themeId],
  );

  const uploadBackground = useCallback(
    async (file: File) => {
      setError(null);
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("只支持 JPG / PNG / WebP");
        throw new Error("unsupported type");
      }
      if (file.size > 8 * 1024 * 1024) {
        setError("图片不能超过 8MB");
        throw new Error("too large");
      }
      try {
        const blob = await compressBackground(file);
        let persisted = true;
        try {
          await saveCustomBackground(blob);
        } catch {
          persisted = false;
        }
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = URL.createObjectURL(blob);
        urlRef.current = url;
        setCustomUrl(url);
        setHasCustomBackground(true);
        const luma = await averageLuminance(blob);
        const nextTone = luma < 0.45 ? "dark" : "light";
        setTone(nextTone);
        applyDom("clear", "fixed");
        document.documentElement.setAttribute("data-tone", nextTone);
        themeSaveCookie("clear", "fixed");
        if (!persisted) setError("本次已应用；浏览器未允许本地保存，刷新后会恢复默认。");
      } catch {
        setError("底图处理失败，请换一张图片");
        throw new Error("compress failed");
      }
    },
    [applyDom],
  );

  const clearCustomBackground = useCallback(async () => {
    try {
      await deleteCustomBackground();
    } catch {
      // 本地存储不可用时，至少清掉当前会话里的图。
    }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setCustomUrl(null);
    setHasCustomBackground(false);
    applyDom("clear", "fixed");
    themeSaveCookie("clear", "fixed");
  }, [applyDom]);

  const resetTheme = useCallback(async () => {
    try {
      await deleteCustomBackground();
    } catch {
      // 同上。
    }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setCustomUrl(null);
    setHasCustomBackground(false);
    applyDom("mono", "fixed");
    themeSaveCookie("mono", "fixed");
  }, [applyDom]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeId,
      mode,
      tone,
      customUrl,
      hasCustomBackground,
      uploadBackground,
      clearCustomBackground,
      setTheme,
      setMode,
      resetTheme,
      error,
      clearError: () => setError(null),
    }),
    [themeId, mode, tone, customUrl, hasCustomBackground, uploadBackground, clearCustomBackground, setTheme, setMode, resetTheme, error],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeDefinition() {
  const { themeId } = useTheme();
  return themeById(themeId);
}
