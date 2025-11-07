import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#2563eb",
          foreground: "#f8fafc"
        },
        secondary: {
          DEFAULT: "#1e293b",
          foreground: "#e2e8f0"
        },
        success: "#16a34a",
        warning: "#f59e0b",
        danger: "#dc2626",
        slate: {
          950: "#020617"
        }
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" }
        }
      },
      animation: {
        shimmer: "shimmer 3s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
