export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        ink: "#0b1020",
        panel: "#111827",
        line: "#243044",
        brand: "#ff5a5f",
        mint: "#24d18f",
        amber: "#f6c453"
      },
      boxShadow: {
        glow: "0 18px 50px rgba(0,0,0,.35)"
      }
    }
  },
  plugins: []
};
