import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        petora: {
          primary: "#0B5D3B",
          secondary: "#54AC68",
          accent: "#A5D614",
          aqua: "#04A3E7",
          highlight: "#FF8A00",
          floral: "#FF4D8D",
          forest: "#0B5D3B",
          "forest-dark": "#073B25",
          "forest-light": "#127C50",
          leaf: "#54AC68",
          "leaf-light": "#72C484",
          lime: "#A5D614",
          offwhite: "#F8FAF6",
          gold: "#FF8A00",
        },
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "#0B5D3B",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#54AC68",
          foreground: "#FFFFFF",
        },
        accent: {
          DEFAULT: "#A5D614",
          foreground: "#0B5D3B",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "#0B5D3B",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-poppins)", "Poppins", "sans-serif"],
        poppins: ["var(--font-poppins)", "Poppins", "sans-serif"],
        serif: ["var(--font-poppins)", "Poppins", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 2px 10px rgba(11, 93, 59, 0.05)",
        card: "0 4px 20px -2px rgba(11, 93, 59, 0.08)",
        elevated: "0 10px 30px -4px rgba(11, 93, 59, 0.12)",
        hero: "0 20px 45px -10px rgba(11, 93, 59, 0.15)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
