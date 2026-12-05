"use client";

import { Check, ImagePlus, RotateCcw, Shuffle, Sparkles, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { themeById, type ThemeId } from "@/lib/theme/themes";
import { useTheme } from "./theme-provider";

const BASE_THEMES: ThemeId[] = ["mono", "warm", "cool"];
const IMAGE_THEMES: ThemeId[] = ["bamboo", "mist", "cinnabar", "forest", "mountain", "blossom"];

export function ThemeSwitcher() {
  const { themeId, mode, setTheme, setMode, uploadBackground, clearCustomBackground, hasCustomBackground, customUrl, resetTheme, error, clearError } =
    useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 90, right: 24 });
  const [uploading, setUploading] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const current = themeById(themeId);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      setPos({ top: rect.bottom + 10, right: Math.max(12, window.innerWidth - rect.right) });
    }
    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])');
    focusable?.[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger?.focus();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const nodes = Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'));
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

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      await uploadBackground(file);
      setOpen(false);
    } catch {
      // Provider 已写入 error
    } finally {
      setUploading(false);
    }
  }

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
        className="group flex h-9 items-center gap-2 rounded-pill border border-[rgb(var(--glass-border-rgb)/0.6)] bg-[rgb(var(--surface-rgb)/0.42)] px-2.5 text-[11px] text-ink-soft transition hover:bg-[rgb(var(--surface-rgb)/0.65)] md:px-3"
        title={`外观：${current.name}`}
      >
        <span
          className="h-4 w-4 shrink-0 rounded-full border border-white/60 shadow-inner"
          style={{ background: current.image ? `linear-gradient(135deg, ${current.swatch[0]}, ${current.swatch[1]})` : `linear-gradient(135deg, ${current.swatch[0]} 0 48%, ${current.swatch[1]} 52% 100%)` }}
        />
        <span className="hidden lg:inline">{current.name}</span>
      </button>

      {mounted && open
        ? createPortal(
            <>
              <div className="theme-sheet-backdrop xl:hidden" onClick={() => setOpen(false)} />
              <div
                id="theme-panel"
                ref={panelRef}
                role="dialog"
                aria-modal="false"
                aria-label="外观与主题"
                className="theme-panel"
                style={{ top: pos.top, right: pos.right }}
              >
                <div className="flex items-start justify-between gap-3 border-b border-line/70 px-4 pb-3 pt-4">
                  <div>
                    <p className="label-caps text-accent">APPEARANCE / 外观</p>
                    <p className="mt-1 font-serif text-[18px] text-ink">换一层光线，不换你的内容。</p>
                  </div>
                  <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 text-muted transition hover:bg-surface hover:text-ink" aria-label="关闭主题面板">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="theme-panel-scroll">
                  <section className="px-4 pt-4">
                    <p className="theme-section-title">基础主题</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {BASE_THEMES.map((id) => (
                        <ThemeCard key={id} id={id} active={themeId === id} onPick={() => { setTheme(id); setOpen(false); }} />
                      ))}
                    </div>
                  </section>

                  <section className="px-4 pt-4">
                    <p className="theme-section-title">底图</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {IMAGE_THEMES.map((id) => (
                        <ThemeCard key={id} id={id} active={themeId === id} onPick={() => { setTheme(id); setOpen(false); }} />
                      ))}
                    </div>
                  </section>

                  <section className="px-4 pt-4">
                    <p className="theme-section-title">显示模式</p>
                    <div className="mt-2 space-y-1.5">
                      <ModeRow
                        active={mode === "auto"}
                        icon={<Sparkles className="h-3.5 w-3.5" />}
                        title="跟随时间"
                        desc="05–11 疏雨 · 11–17 墨白 · 17–21 暖砂 · 21–05 竹影"
                        onClick={() => setMode(mode === "auto" ? "fixed" : "auto")}
                      />
                      <ModeRow
                        active={mode === "random"}
                        icon={<Shuffle className="h-3.5 w-3.5" />}
                        title="每次刷新随机"
                        desc="从 8 套明暗主题里抽一套，不写回偏好。"
                        onClick={() => setMode(mode === "random" ? "fixed" : "random")}
                      />
                    </div>
                  </section>

                  <section className="px-4 pt-4">
                    <p className="theme-section-title">百搭素玻</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button type="button" onClick={() => { setTheme("clear"); setOpen(false); }} className={cn("theme-chip", themeId === "clear" && "theme-chip-active")}>
                        <span className="h-3 w-3 rounded-full border border-white/70 bg-[linear-gradient(135deg,#E4E1DA,#BDB6AA)]" /> 素玻
                      </button>
                      <button type="button" onClick={() => fileRef.current?.click()} className="theme-chip" disabled={uploading}>
                        {hasCustomBackground ? <ImagePlus className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
                        {uploading ? "处理中…" : hasCustomBackground ? "更换底图" : "上传底图"}
                      </button>
                      {hasCustomBackground ? (
                        <button type="button" onClick={() => void clearCustomBackground()} className="theme-chip text-muted">
                          清除
                        </button>
                      ) : null}
                      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => void handleFile(event.target.files?.[0])} />
                    </div>
                    {hasCustomBackground && customUrl ? (
                      <div className="mt-2 flex items-center gap-2 rounded-inner border border-line/70 bg-surface/30 p-1.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={customUrl} alt="当前上传底图预览" className="h-9 w-14 rounded-[8px] object-cover" />
                        <span className="text-[10px] leading-4 text-muted">只存在本机 IndexedDB，不上传、不入库。</span>
                      </div>
                    ) : (
                      <p className="mt-2 text-[10px] leading-4 text-muted">JPG / PNG / WebP，≤8MB；自动压到 2560 长边。只留在本机。</p>
                    )}
                    {error ? <p className="mt-1.5 text-[10px] text-danger">{error}</p> : null}
                  </section>

                  <div className="mt-4 flex items-center justify-between border-t border-line/70 px-4 py-3">
                    <button type="button" onClick={() => void resetTheme()} className="inline-flex items-center gap-1.5 text-[10.5px] text-muted transition hover:text-ink">
                      <RotateCcw className="h-3 w-3" /> 恢复默认
                    </button>
                    <span className="text-[9.5px] text-muted-2">10 套主题 · 本地存储</span>
                  </div>
                </div>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}

function ThemeCard({ id, active, onPick }: { id: ThemeId; active: boolean; onPick: () => void }) {
  const theme = themeById(id);
  return (
    <button
      type="button"
      onClick={onPick}
      className={cn("theme-card", active && "theme-card-active")}
      aria-pressed={active}
      title={theme.note}
    >
      <span
        className="theme-thumb"
        style={
          theme.image
            ? { backgroundImage: `url(/themes/thumb-${theme.id}.webp)` }
            : { backgroundImage: `linear-gradient(135deg, ${theme.swatch[0]}, ${theme.swatch[1]})` }
        }
      >
        {active ? <span className="theme-check"><Check className="h-2.5 w-2.5" /></span> : null}
      </span>
      <span className="mt-1 block truncate text-[10px] text-ink-soft">{theme.name}</span>
    </button>
  );
}

function ModeRow({ active, icon, title, desc, onClick }: { active: boolean; icon: React.ReactNode; title: string; desc: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn("flex w-full items-start gap-2 rounded-inner border px-2.5 py-2 text-left transition", active ? "border-accent/40 bg-accent/10" : "border-line/60 bg-surface/20 hover:bg-surface/40")}>
      <span className={cn("mt-0.5", active ? "text-accent-deep" : "text-muted")}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-[10.5px] text-ink">{title}</span>
        <span className="mt-0.5 block text-[9px] leading-4 text-muted">{desc}</span>
      </span>
      <span className={cn("ml-auto mt-1 h-3 w-5 rounded-full border transition", active ? "border-accent bg-accent" : "border-line bg-transparent")}>
        <span className={cn("block h-2 w-2 translate-y-[1px] rounded-full bg-surface transition", active ? "translate-x-[10px]" : "translate-x-[2px]")} />
      </span>
    </button>
  );
}
