/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./frontend/index.html",
    "./frontend/src/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        fintech: {
          50: '#f0f5ff',
          100: '#e0ecff',
          200: '#c7dcfe',
          300: '#9ec4fd',
          400: '#6ca2fa',
          500: '#427ef5',
          600: '#2563eb', // Royal Blue
          700: '#1d4ed8',
          800: '#1e40af', // Navy Blue
          900: '#1e377a',
          950: '#0f1d42',
        }
      }
    },
  },
  plugins: [],
}
