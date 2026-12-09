import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemeBackground } from "@/components/theme/theme-background";
import { themeInitScript } from "@/lib/theme/theme-script";
import { readThemeCookie, resolveInitialTheme } from "@/lib/theme/theme-utils";
import { isDarkTheme } from "@/lib/theme/themes";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "论衡 · AI 逻辑表达训练场",
    template: "%s · 论衡",
  },
  description:
    "论衡是一间 AI 逻辑表达训练场：读一个概念，用自己的话复述，得到逐句复盘。练结构化表达、面试抗压与英语口语。",
  keywords: ["逻辑表达", "口才训练", "AI 面试", "复述训练", "论衡"],
  authors: [{ name: "论衡 Lunheng" }],
  openGraph: {
    title: "论衡 · AI 逻辑表达训练场",
    description: "不是多练，而是练对。读一个概念，复述一遍，得到逐句复盘。",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#E5E4E1",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.getAll().map((item) => `${item.name}=${encodeURIComponent(item.value)}`).join("; ");
  const { theme, mode } = readThemeCookie(cookieHeader);
  const initialTheme = resolveInitialTheme(theme, mode);
  const initialMode = mode ?? "fixed";
  const initialTone = isDarkTheme(initialTheme) ? "dark" : "light";

  return (
    <html
      lang="zh-CN"
      className="scroll-smooth"
      data-theme={initialTheme}
      data-mode={initialMode}
      data-tone={initialTone}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-pill focus:bg-action focus:px-4 focus:py-2 focus:text-sm focus:text-action-text"
        >
          跳到主要内容
        </a>
        <ThemeProvider initialTheme={initialTheme} initialMode={initialMode}>
          <ThemeBackground />
          <div className="relative z-[2]">{children}</div>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: "rgb(var(--surface-strong-rgb) / 0.94)",
                border: "1px solid rgb(var(--line-rgb) / 0.22)",
                color: "rgb(var(--ink-rgb))",
                borderRadius: "18px",
                boxShadow: "0 18px 50px rgb(var(--shadow-rgb) / 0.2)",
                backdropFilter: "blur(16px)",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
