import { autoThemeForHour, isThemeId, isThemeMode, type ThemeId, type ThemeMode } from "./themes";

export function readThemeCookie(cookieHeader: string | undefined) {
  const map = new Map<string, string>();
  for (const item of (cookieHeader ?? "").split(";")) {
    const [rawKey, ...rest] = item.trim().split("=");
    if (!rawKey) continue;
    map.set(rawKey, decodeURIComponent(rest.join("=")));
  }
  const theme = map.get("lh_theme");
  const mode = map.get("lh_theme_mode");
  return {
    theme: isThemeId(theme) ? theme : undefined,
    mode: isThemeMode(mode) ? mode : undefined,
  };
}

export function resolveInitialTheme(theme: ThemeId | undefined, mode: ThemeMode | undefined, hour = new Date().getHours()) {
  if (mode === "auto") return autoThemeForHour(hour);
  // random 的随机结果只存在于客户端 DOM，SSR 用中性墨白避免与脚本抢跑。
  if (mode === "random") return "mono" as ThemeId;
  return theme ?? "mono";
}

export function themeSaveCookie(theme: ThemeId, mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const maxAge = 60 * 60 * 24 * 365;
  document.cookie = `lh_theme=${theme}; path=/; max-age=${maxAge}; samesite=lax`;
  document.cookie = `lh_theme_mode=${mode}; path=/; max-age=${maxAge}; samesite=lax`;
}

export function modeSaveCookie(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  document.cookie = `lh_theme_mode=${mode}; path=/; max-age=${31536000}; samesite=lax`;
}
