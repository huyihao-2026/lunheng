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
        bg: "#F2EBDD",
        "bg-deep": "#E8DCCB",
        paper: "#FBF7F0",
        card: "#FAF6EE",
        line: "rgba(74,58,42,0.10)",
        "line-strong": "rgba(74,58,42,0.18)",
        ink: { DEFAULT: "#2B2723", soft: "#4A4239" },
        muted: { DEFAULT: "#8B7D6C", 2: "#A69886" },
        accent: { DEFAULT: "#E89A4A", deep: "#D98535", soft: "#F4C892" },
        sage: { DEFAULT: "#4F7A6A", soft: "#DCE8DF" },
        gold: "#C8A15E",
        danger: "#C4553E",
        success: "#5F8B72",
        info: "#6E8FA3",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Songti SC", "STSong", "SimSun", "serif"],
        sans: ["var(--font-sans)", "PingFang SC", "Microsoft YaHei", "sans-serif"],
        mono: ["var(--font-mono)", "SFMono-Regular", "Consolas", "monospace"],
        label: ["var(--font-latin)", "Inter", "sans-serif"],
      },
      borderRadius: {
        card: "26px",
        inner: "18px",
        pill: "999px",
      },
      boxShadow: {
        card: "0 24px 60px rgba(120,92,60,0.12)",
        float: "0 18px 50px rgba(120,92,60,0.16)",
        soft: "0 10px 30px rgba(120,92,60,0.08)",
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
