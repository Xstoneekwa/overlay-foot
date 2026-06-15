import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Palette broadcast sombre de l'overlay
        panel: "rgba(8,11,16,0.88)",
        ink: "#0C0F14",
        live: "#2BD98A",
        bel: "#FFD200",
        egy: "#FF5A6E",
        accent: "#F2A623",
        muted: "#7A8494",
        soft: "#9AA4B2",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
