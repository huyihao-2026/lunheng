import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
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
  themeColor: "#F2EBDD",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="scroll-smooth">
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-pill focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
        >
          跳到主要内容
        </a>
        <div className="relative z-[2]">{children}</div>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "rgba(251,247,240,0.94)",
              border: "1px solid rgba(74,58,42,0.12)",
              color: "#2B2723",
              borderRadius: "18px",
              boxShadow: "0 18px 50px rgba(120,92,60,0.16)",
              backdropFilter: "blur(10px)",
            },
          }}
        />
      </body>
    </html>
  );
}
