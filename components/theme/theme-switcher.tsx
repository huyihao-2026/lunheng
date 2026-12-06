"use client";

import { Check, ImagePlus, RotateCcw, Shuffle, Sparkles, Trash2, Upload, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { themeById, type ThemeId } from "@/lib/theme/themes";
import { useTheme } from "./theme-provider";

const BASE_THEMES: ThemeId[] = ["mono", "warm", "cool"];
const IMAGE_THEMES: ThemeId[] = ["bamboo", "mist", "cinnabar", "forest", "mountain", "blossom"];
const ORDER: ThemeId[] = [...BASE_THEMES, ...IMAGE_THEMES, "clear"];

export function ThemeSwitcher() {
  const {
    themeId,
    mode,
    setTheme,
    setMode,
    uploadBackground,
    clearCustomBackground,
    hasCustomBackground,
    customUrl,
    resetTheme,
    error,
    clearError,
  } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 90, right: 24 });
  const [uploading, setUploading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [announce, setAnnounce] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const lastWheelRef = useRef(0);
  const themeIdRef = useRef(themeId);
  const current = themeById(themeId);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    themeIdRef.current = themeId;
  }, [themeId]);

  /** 循环切换：dir=1 下一套，dir=-1 上一套。立即应用，不关闭面板。 */
  const stepTheme = useCallback(
    (dir: 1 | -1) => {
      const index = ORDER.indexOf(themeIdRef.current);
      const next = ORDER[(index + dir + ORDER.length) % ORDER.length]!;
      setTheme(next);
      setAnnounce(`已切换到 ${themeById(next).name}`);
    },
    [setTheme],
  );

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      setPos({ top: rect.bottom + 10, right: Math.max(12, window.innerWidth - rect.right) });
    }
    const panel = panelRef.current;
    // 打开时焦点进入面板第一项（V3 §4.4）
    panel?.querySelector<HTMLElement>("[data-theme-row]")?.focus();

    function moveFocus(dir: 1 | -1) {
      if (!panel) return;
      const rows = Array.from(panel.querySelectorAll<HTMLElement>("[data-theme-row]"));
      if (!rows.length) return;
      const index = rows.indexOf(document.activeElement as HTMLElement);
      const next = (index + dir + rows.length) % rows.length;
      rows[next]?.focus();
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        trigger?.focus();
        return;
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        moveFocus(event.key === "ArrowDown" ? 1 : -1);
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const nodes = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!nodes.length) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    function onPointer(event: MouseEvent) {
      if (!panel?.contains(event.target as Node) && !trigger?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  // 桌面滚轮一次只切一套，不滚动面板；移动端保留原生滚动。
  useEffect(() => {
    if (!open) return;
    const el = panelRef.current;
    if (!el) return;
    function onWheel(event: WheelEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [data-no-wheel]")) return;
      if (window.matchMedia("(max-width: 1279px), (pointer: coarse)").matches) return;
      event.preventDefault();
      if (Math.abs(event.deltaY) < 20) return;
      const now = Date.now();
      if (now - lastWheelRef.current < 260) return;
      lastWheelRef.current = now;
      stepTheme(event.deltaY > 0 ? 1 : -1);
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [open, stepTheme]);

  // 预加载六张底图，切换时不等网络。
  useEffect(() => {
    if (!open) return;
    for (const id of IMAGE_THEMES) {
      const image = new Image();
      image.src = `/themes/thumb-${id}.webp`;
    }
  }, [open]);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    clearError();
    try {
      await uploadBackground(file);
    } catch {
      // Provider 已写入 error
    } finally {
      setUploading(false);
    }
  }

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          clearError();
          setOpen((value) => !value);
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="theme-panel"
        aria-label={`外观与主题，当前${current.name}`}
        className="group flex h-9 items-center gap-2 rounded-pill border border-[rgb(var(--glass-border-rgb)/0.6)] bg-[rgb(var(--surface-rgb)/0.42)] px-2.5 text-[16px] text-ink-soft transition hover:-translate-y-px hover:bg-[rgb(var(--surface-rgb)/0.65)] md:px-3"
        title={`外观：${current.name}`}
      >
        <span
          className="h-4 w-4 shrink-0 rounded-full border border-white/60 shadow-inner"
          style={{
            background: current.image
              ? `linear-gradient(135deg, ${current.swatch[0]}, ${current.swatch[1]})`
              : `linear-gradient(135deg, ${current.swatch[0]} 0 48%, ${current.swatch[1]} 52% 100%)`,
          }}
        />
        <span className="hidden lg:inline">{current.name}</span>
      </button>

      {mounted && open
        ? createPortal(
            <>
              <div className="theme-sheet-backdrop xl:hidden" onClick={close} />
              <div
                id="theme-panel"
                ref={panelRef}
                role="dialog"
                aria-modal="false"
                aria-label="外观与主题"
                className="theme-panel"
                style={{ top: pos.top, right: pos.right }}
              >
                <div className="flex items-start justify-between gap-3 border-b border-line/70 px-4 pb-2.5 pt-3">
                  <div>
                    <p className="label-caps text-accent">APPEARANCE / 外观</p>
                    <p className="mt-0.5 font-serif text-[18px] leading-tight text-ink">换一层光线，不换你的内容。</p>
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-full p-1.5 text-muted transition hover:bg-surface hover:text-ink"
                    aria-label="关闭主题面板"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="theme-panel-scroll">
                  <section className="px-3 pt-2">
                    <div className="flex items-center justify-between px-1">
                      <p className="theme-section-title">主题 / THEMES</p>
                      <span className="text-[16px] text-muted">滚轮切换</span>
                    </div>
                    <div className="mt-1">
                      {ORDER.map((id) => (
                        <ThemeRow
                          key={id}
                          id={id}
                          active={themeId === id}
                          onPick={() => {
                            setTheme(id);
                            setAnnounce(`已切换到 ${themeById(id).name}`);
                          }}
                        />
                      ))}
                    </div>
                  </section>

                  <section className="px-3 pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMode(mode === "auto" ? "fixed" : "auto")}
                        aria-pressed={mode === "auto"}
                        className={cn("theme-chip", mode === "auto" && "theme-chip-active")}
                        title="05–11 疏雨 · 11–17 纯白 · 17–21 暖砂 · 21–05 竹影"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> 跟随时间
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode(mode === "random" ? "fixed" : "random")}
                        aria-pressed={mode === "random"}
                        className={cn("theme-chip", mode === "random" && "theme-chip-active")}
                        title="每次刷新从 8 张底图中抽一张，不写回偏好"
                      >
                        <Shuffle className="h-3.5 w-3.5" /> 每次刷新随机
                      </button>
                      <span className="ml-auto text-[16px] text-muted-2">10 套 · 只存本机</span>
                    </div>
                  </section>

                  <section className="px-3 pb-2 pt-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="theme-chip"
                        disabled={uploading}
                        data-no-wheel
                      >
                        {hasCustomBackground ? <ImagePlus className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
                        {uploading ? "处理中…" : hasCustomBackground ? "更换底图" : "上传底图"}
                      </button>
                      {hasCustomBackground ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmClear(true)}
                            className="theme-chip text-muted"
                            data-no-wheel
                          >
                            <Trash2 className="h-3.5 w-3.5" /> 清除
                          </button>
                          {customUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={customUrl} alt="当前上传底图预览" className="h-8 w-12 rounded-[7px] object-cover" />
                          ) : null}
                        </>
                      ) : (
                        <span className="text-[16px] text-muted-2">JPG/PNG/WebP · ≤8MB · 本机</span>
                      )}
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(event) => void handleFile(event.target.files?.[0])}
                      />
                    </div>
                    {confirmClear ? (
                      <div
                        className="mt-1.5 flex items-center gap-2 rounded-inner border border-danger/40 bg-danger/10 px-2.5 py-1.5 text-[16px] text-danger"
                        data-no-wheel
                      >
                        <span className="leading-5">清除这张底图？</span>
                        <button
                          type="button"
                          onClick={() => setConfirmClear(false)}
                          className="ml-auto rounded-pill border border-line/60 bg-surface/60 px-2.5 py-0.5 text-[16px] text-ink-soft"
                        >
                          取消
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmClear(false);
                            void clearCustomBackground();
                          }}
                          className="rounded-pill bg-danger px-2.5 py-0.5 text-[16px] text-white"
                        >
                          清除
                        </button>
                      </div>
                    ) : null}
                    {error ? <p className="mt-1.5 text-[16px] text-danger">{error}</p> : null}
                  </section>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-line/70 px-4 py-2">
                  <button
                    type="button"
                    onClick={() => void resetTheme()}
                    className="inline-flex items-center gap-1.5 text-[16px] text-muted transition hover:text-ink"
                  >
                    <RotateCcw className="h-3 w-3" /> 恢复默认
                  </button>
                  <button type="button" onClick={close} className="btn-primary h-8 px-5 text-[16px]">
                    完成
                  </button>
                </div>
                <span className="sr-only" aria-live="polite">
                  {announce}
                </span>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}

function ThemeRow({ id, active, onPick }: { id: ThemeId; active: boolean; onPick: () => void }) {
  const theme = themeById(id);
  return (
    <button
      type="button"
      data-theme-row={id}
      onClick={onPick}
      aria-pressed={active}
      title={theme.note}
      className={cn("theme-row", active && "theme-row-active")}
    >
      <span
        className="theme-row-thumb"
        style={
          theme.image
            ? { backgroundImage: `url(/themes/thumb-${theme.id}.webp)` }
            : { backgroundImage: `linear-gradient(135deg, ${theme.swatch[0]}, ${theme.swatch[1]})` }
        }
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] leading-5 text-ink">{theme.name}</span>
      </span>
      {active ? (
        <span className="theme-row-check">
          <Check className="h-3 w-3" />
        </span>
      ) : (
        <span className="text-[16px] text-muted-2">{theme.image ? "底图" : "纯色"}</span>
      )}
    </button>
  );
}
