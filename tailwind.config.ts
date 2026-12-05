import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        tina: {
          bg: "#f1f4fc",
          ink: "#1e2140",
          muted: "#6b7090",
          soft: "#9aa0b8",
          line: "#e8ebf5",
          cyan: "#22b8cf",
          violet: "#7c6cf0",
          pink: "#e05aa8",
          lav: "#f1effd",
        },
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(30,33,64,0.04), 0 8px 28px -8px rgba(60,70,140,0.12)",
      },
      letterSpacing: {
        label: "0.2em",
      },
    },
  },
  plugins: [],
};
export default config;
