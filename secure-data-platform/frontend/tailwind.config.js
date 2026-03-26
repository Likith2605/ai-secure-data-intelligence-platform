/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0b1120',
        panelBg: '#1e293b',
        primary: '#38bdf8',
        accent: '#818cf8',
        critical: '#ef4444',
        high: '#f97316',
        medium: '#eab308',
        low: '#3b82f6',
        safe: '#22c55e',
      }
    },
  },
  plugins: [],
}
