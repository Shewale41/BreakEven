/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        body: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      colors: {
        ink: {
          50: '#f4f6f5',
          100: '#e4e9e6',
          400: '#7a8a84',
          600: '#455850',
          800: '#26332e',
          900: '#141c19'
        },
        moss: {
          400: '#7fae98',
          500: '#5c9179',
          600: '#437760',
          700: '#345d4b'
        },
        gold: {
          300: '#e3c98a',
          400: '#cba455',
          500: '#a8823a'
        }
      }
    }
  },
  plugins: []
}
