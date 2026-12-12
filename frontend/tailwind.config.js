/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#0E4D45", dark: "#00352F", light: "#84BDB2" },
        secondary: { DEFAULT: "#D97706", container: "#FE932C", dark: "#663500" },
        tertiary: "#1E293B",
        ink: "#0F172A",
        "on-surface-variant": "#475569",
        surface: {
          canvas: "#F8FAFC",
          card: "#FFFFFF",
          subtle: "#F1F5F9",
          receipt: "#FAFAF9",
          container: "#EAEDFF",
          "container-low": "#F2F3FF",
        },
        status: { success: "#047857", warning: "#B45309", danger: "#B91C1C" },
        whatsapp: "#16A34A",
        outline: "#CBD5E1",
      },
      fontFamily: {
        display: ["system-ui", "sans-serif"],
        body: ["system-ui", "sans-serif"],
        mono: ["ui-monospace", "monospace"],
      },
      borderRadius: { sm: "4px", DEFAULT: "6px", lg: "8px", xl: "12px" },
      boxShadow: {
        card: "0 1px 2px 0 rgba(15,23,42,0.04)",
        raised: "0 4px 6px -1px rgba(15,23,42,0.06), 0 2px 4px -2px rgba(15,23,42,0.04)",
        modal: "0 20px 25px -5px rgba(14,77,69,0.12), 0 8px 10px -6px rgba(14,77,69,0.08)",
      },
    },
  },
  plugins: [],
};