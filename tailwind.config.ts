import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { night: "#141a33", indigo2: "#1d2547", lantern: "#e8a33d", paddy: "#3f9d63", mati: "#8a5a3b", cream: "#f6ecd9" }, fontFamily: { bn: ["'Hind Siliguri'", "sans-serif"], serifbn: ["'Noto Serif Bengali'", "serif"] } } },
  plugins: [],
} satisfies Config;
