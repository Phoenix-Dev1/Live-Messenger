import type { Config } from "tailwindcss";

/** Colours live in globals.css, once for light and once for dark. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        panel: token("panel"),
        chat: token("chat"),
        ink: token("ink"),
        dim: token("dim"),
        line: token("line"),
        field: token("field"),
        hover: token("hover"),
        selected: token("selected"),
        bubble: token("bubble"),
        accent: token("accent"),
        "on-accent": token("on-accent"),
        online: token("online"),
      },
      fontFamily: { sans: ["var(--font-figtree)", "system-ui", "sans-serif"] },
      width: { list: "340px" },
      padding: { list: "340px" },
      keyframes: {
        shimmer: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        typing: {
          "0%, 60%, 100%": { transform: "none", opacity: "0.5" },
          "30%": { transform: "translateY(-4px)", opacity: "1" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s ease-in-out infinite",
        typing: "typing 1s infinite",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")({ strategy: "class" })],
};
export default config;
