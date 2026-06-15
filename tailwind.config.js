/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0e1a',
        surface: 'rgba(17, 24, 39, 0.7)',
        accent: '#06b6d4'
      }
    },
  },
  plugins: [],
}
