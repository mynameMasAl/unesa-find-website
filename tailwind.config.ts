import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1E4FA3",
        navy: "#122C52",
        ink: "#1F2937",
        muted: "#64748B",
        line: "#DFE5ED",
        blueLight: "#EAF1FC",
        bg: "#F5F7FA",
        accent: "#F5B50A",
        amber: "#8A5B00",
        amberLight: "#FFF5D6",
        green: "#18734E",
        greenLight: "#EAF7EF",
        red: "#B83336",
        redLight: "#FFF0F0",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 10px rgba(18, 44, 82, 0.06)",
        float: "0 16px 40px rgba(18, 44, 82, 0.16)",
      },
      maxWidth: {
        desktop: "1200px",
      },
    },
  },
  plugins: [],
};

export default config;
