/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        // Theme mapped colors (variables)
        bg: {
          primary: "var(--bg-primary)",
          secondary: "var(--bg-secondary)",
        },
        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
        },
        borderTheme: "var(--border-color)",
        epurple: {
          DEFAULT: "var(--purple)",
          hover: "var(--purple-hover)",
        },
        eblue: {
          DEFAULT: "var(--blue)",
          hover: "var(--blue-hover)",
        },
        eyellow: {
          DEFAULT: "var(--yellow)",
          hover: "var(--yellow-hover)",
        },
        ered: {
          DEFAULT: "var(--red)",
          hover: "var(--red-hover)",
        },
        ewhite: "var(--white)",
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "16px",
        "2xl": "20px",
      },
      boxShadow: {
        soft: "var(--card-shadow)",
        card: "var(--card-shadow)",
      },
    },
  },
  plugins: [],
};