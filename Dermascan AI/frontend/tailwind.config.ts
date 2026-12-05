import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: "#141419",
        surface: "#1C1C24",
        subtle: "#23232E",
        line: "#2E2E3D",
        ink: {
          primary: "#EDEDF2",
          secondary: "#9595A8",
          muted: "#6B6B7E",
        },
        pastel: {
          lavender: "#C4B5FD",
          mint: "#A7F3D0",
          peach: "#FDE68A",
          coral: "#FCA5A5",
          sky: "#BAE6FD",
          pink: "#FBCFE8",
        },
      },
    },
  },
  plugins: [],
};

export default config;
