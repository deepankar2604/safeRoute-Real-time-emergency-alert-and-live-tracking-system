/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        neonRed: "#ff003c",
        darkBg: "#0a0a0f",
      },
    },
  },
  plugins: [],
};
