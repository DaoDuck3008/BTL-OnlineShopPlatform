/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/views/**/*.ejs", "./src/public/js/**/*.js"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          light: "#e8e7ff",
          DEFAULT: "#6C63FF",
          dark: "#574fd6",
        },
        secondary: "#FF6584",
        accent: "#43D9A2",
        dark: {
          DEFAULT: "#0f0f1a",
          lighter: "#1a1a2e",
        },
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
