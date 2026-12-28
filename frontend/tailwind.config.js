/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      colors: {
        hf: {
          primary: "#1A73E8",
          primaryHover: "#1557B0",
          navy: "#0D3B8E",
          bg: "#F6F8FC",
          card: "#FFFFFF",
          border: "#E2E8F0",
          text: "#0F172A",
          secondary: "#64748B",
          muted: "#94A3B8",
          success: "#16A34A",
          successBg: "#DCFCE7",
          warning: "#D97706",
          warningBg: "#FEF3C7",
          danger: "#DC2626",
          dangerBg: "#FEE2E2",
          chartSecondary: "#BFDBFE",
        },
      },
      borderRadius: {
        card: "12px",
        ctrl: "8px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,0.04)",
      },
      width: {
        sidebar: "240px",
      },
      height: {
        header: "72px",
      },
    },
  },
  plugins: [],
};
