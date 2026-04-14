/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#e8003d',
        dark: '#0a0a0a',
        'dark-card': '#1a1a1a',
        'dark-red': '#1a0a0a',
      }
    },
  },
  plugins: [],
}

