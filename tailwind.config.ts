import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B0E14",
          900: "#11151F",
          800: "#171C29",
          700: "#212739",
          600: "#2C3348",
        },
        mist: {
          400: "#8891A7",
          300: "#A6AEC0",
          200: "#C7CCDA",
          100: "#E7E9F0",
        },
        signal: {
          amber: "#E8A23D",
          coral: "#E8664F",
          mint: "#4FD1A5",
          violet: "#8B7CF6",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.06), 0 8px 30px rgba(0,0,0,0.35)",
      },
      keyframes: {
        "toast-in": {
          "0%": { transform: "translate(-50%, -24px)", opacity: "0" },
          "100%": { transform: "translate(-50%, 0)", opacity: "1" },
        },
        "ring-fill": {
          "0%": { strokeDashoffset: "var(--ring-start)" },
          "100%": { strokeDashoffset: "var(--ring-end)" },
        },
      },
      animation: {
        "toast-in": "toast-in 0.35s cubic-bezier(0.16,1,0.3,1)",
      },
    },
  },
  plugins: [],
};
export default config;
