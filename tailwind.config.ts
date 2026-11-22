import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FAF7F4",
        sand: "#F5EFEA",
        rose: "#D49A9A",
        "rose-deep": "#C98A8A",
        taupe: "#B08D79",
        "taupe-deep": "#8C6D5E",
        cocoa: "#3D3430",
        "warm-gray": "#6E6560",
        wellness: {
          50: "#fdf8f5",
          100: "#f7ebe6",
          400: "#c98a8a",
          500: "#d49a9a",
          primary: "#c98a8a",
          accent: "#b08d79",
          darkBg: "#faf7f4",
          card: "#ffffff",
          border: "#eadfd7",
          text: "#3d3430",
        },
      },
    },
  },
  plugins: [],
};

export default config;
