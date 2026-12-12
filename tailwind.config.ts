import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080b12",
        night: "#0d1220",
        panel: "#121a2b",
        line: "#1e2a40",
        mint: "#26d0a3",
        gold: "#e9b949",
        sand: "#f5efe3",
      },
      fontFamily: {
        sans: ["Tajawal", "Cairo", "Segoe UI", "Tahoma", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 18px 60px -20px rgba(38, 208, 163, 0.45)",
        card: "0 10px 30px -18px rgba(0, 0, 0, 0.6)",
      },
    },
  },
  plugins: [],
};

export default config;
