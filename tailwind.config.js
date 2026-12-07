/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0c0e",
        panel: "#0e1114",
        line: "rgba(255,255,255,0.08)",
        muted: "#8b9096",
        teal: "#2dd4d4",
        lime: "#d6f23a",
        ember: "#f26b4b",
        amber: "#f0b84c",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      boxShadow: {
        teal: "0 0 24px rgba(45,212,212,0.12)",
        lime: "0 0 18px rgba(214,242,58,0.14)",
      },
    },
  },
  plugins: [],
};
