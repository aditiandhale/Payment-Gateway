/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Sora", "system-ui", "sans-serif"] },
      // colours point to CSS variables (see styles.css) so dark mode switches automatically
      colors: {
        ink: "var(--ink)",
        paper: "var(--paper)",
        card: "var(--card)",
        line: "var(--line)",
        muted: "var(--muted)",
        brass: "var(--brass)",
        go: "var(--go)",
        stop: "var(--stop)",
      },
      keyframes: {
        sweep: { "0%": { top: "0" }, "100%": { top: "calc(100% - 4px)" } },
      },
      animation: { sweep: "sweep 1.2s linear infinite" },
    },
  },
  plugins: [],
};
