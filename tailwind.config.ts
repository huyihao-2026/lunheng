import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
  ],
  theme: {
    container: { center: true, padding: "2rem", screens: { "2xl": "1600px" } },
    extend: {
      colors: {
        bg: "rgb(var(--canvas-rgb) / <alpha-value>)",
        canvas: "rgb(var(--canvas-rgb) / <alpha-value>)",
        "bg-deep": "rgb(var(--canvas-deep-rgb) / <alpha-value>)",
        paper: "rgb(var(--surface-strong-rgb) / <alpha-value>)",
        surface: "rgb(var(--surface-rgb) / <alpha-value>)",
        "surface-strong": "rgb(var(--surface-strong-rgb) / <alpha-value>)",
        card: "rgb(var(--surface-rgb) / <alpha-value>)",
        white: "rgb(var(--surface-rgb) / <alpha-value>)",
        line: "rgb(var(--line-rgb) / <alpha-value>)",
        "line-strong": "rgb(var(--ink-rgb) / 0.22)",
        ink: {
          DEFAULT: "rgb(var(--ink-rgb) / <alpha-value>)",
          soft: "rgb(var(--ink-soft-rgb) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "rgb(var(--muted-rgb) / <alpha-value>)",
          2: "rgb(var(--muted-2-rgb) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          deep: "rgb(var(--accent-deep-rgb) / <alpha-value>)",
          soft: "rgb(var(--accent-rgb) / 0.18)",
        },
        sage: {
          DEFAULT: "rgb(var(--sage-rgb) / <alpha-value>)",
          soft: "rgb(var(--sage-rgb) / 0.16)",
        },
        action: "rgb(var(--action-rgb) / <alpha-value>)",
        "action-text": "rgb(var(--action-text-rgb) / <alpha-value>)",
        "on-accent": "rgb(var(--on-accent-rgb) / <alpha-value>)",
        gold: "rgb(200 161 94 / <alpha-value>)",
        danger: "rgb(var(--danger-rgb) / <alpha-value>)",
        success: "rgb(95 139 114 / <alpha-value>)",
        info: "rgb(110 143 163 / <alpha-value>)",
      },
      fontFamily: {
        serif: ["var(--font-serif)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
        label: ["var(--font-latin)"],
      },
      fontSize: {
        display: ["clamp(2.75rem, 5vw, 4.5rem)", { lineHeight: "1.06", letterSpacing: "-0.02em" }],
        h1: ["clamp(2rem, 3.4vw, 3rem)", { lineHeight: "1.18", letterSpacing: "-0.01em" }],
        h2: ["clamp(1.5rem, 2vw, 2rem)", { lineHeight: "1.3" }],
        h3: ["1.25rem", { lineHeight: "1.45" }],
        body: ["1.0625rem", { lineHeight: "1.75" }],
        "body-sm": ["0.9375rem", { lineHeight: "1.7" }],
        caption: ["0.8125rem", { lineHeight: "1.6" }],
        label: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.14em" }],
      },
      borderRadius: {
        card: "var(--radius-card)",
        inner: "var(--radius-inner)",
        pill: "999px",
      },
      boxShadow: {
        card: "0 24px 60px rgb(var(--shadow-rgb) / var(--shadow-alpha)), inset 0 1px 0 rgb(255 255 255 / 0.1)",
        float: "0 18px 50px rgb(var(--shadow-rgb) / 0.22)",
        soft: "0 10px 30px rgb(var(--shadow-rgb) / 0.1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
      },
      animation: {
        "fade-up": "fade-up .3s ease-out both",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
