import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1.25rem", md: "2rem" }, screens: { "2xl": "1360px" } },
    extend: {
      colors: {
        cream: { DEFAULT: "#F5F0E8", 50: "#FBF8F3", 100: "#F5F0E8", 200: "#EAE2D3", 300: "#DDD2BE" },
        forest: { DEFAULT: "#1F3D2B", 50: "#E9EFEA", 300: "#5E7D68", 500: "#2C5039", 700: "#1F3D2B", 800: "#16301F", 900: "#0F1F15", 950: "#0A140E" },
        terracotta: { DEFAULT: "#D9734E", 100: "#F8E3D9", 300: "#E8A083", 500: "#D9734E", 700: "#A9502F", 800: "#8A3F23" },
        sage: { DEFAULT: "#A8B89A", 100: "#E6ECE0", 300: "#C5D1BA", 500: "#A8B89A", 700: "#6E8160" },
        butter: { DEFAULT: "#F2D58A", 100: "#FBF1D6", 300: "#F6E2AE", 500: "#F2D58A", 700: "#C9A445" },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        border: "hsl(var(--border))",
        input: "hsl(var(--border))",
        ring: "hsl(var(--ring))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', "Georgia", "serif"],
        sans: ['"Inter Variable"', "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: { "4xl": "2rem", "5xl": "2.5rem" },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        blob: {
          "0%,100%": { borderRadius: "42% 58% 70% 30% / 45% 45% 55% 55%" },
          "50%": { borderRadius: "70% 30% 46% 54% / 30% 39% 61% 70%" },
        },
      },
      animation: {
        marquee: "marquee 28s linear infinite",
        shimmer: "shimmer 1.6s infinite",
        float: "float 6s ease-in-out infinite",
        "spin-slow": "spin-slow 18s linear infinite",
        blob: "blob 14s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
};
export default config;
