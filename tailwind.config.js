/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060A12',
          900: '#0B1120',
          850: '#0F172A',
          800: '#151F36',
          700: '#1E293B',
          600: '#334155'
        },
        cyan: {
          400: '#22D3EE',
          500: '#06B6D4',
          glow: '#00F0FF'
        },
        traffic: {
          green: '#10B981',
          yellow: '#F59E0B',
          orange: '#F97316',
          red: '#EF4444'
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(6, 182, 212, 0.35)',
        'glow-blue': '0 0 25px rgba(59, 130, 246, 0.3)',
        'card-glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      }
    },
  },
  plugins: [],
}
