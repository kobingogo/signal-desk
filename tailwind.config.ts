import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        mist: "#f4f7f8",
        line: "#d8e0e3",
        signal: "#0f766e"
      }
    }
  },
  plugins: []
};

export default config;
