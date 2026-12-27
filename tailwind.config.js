/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0F294A',
          light: '#1B365D',
          dark: '#0A1C33',
        },
        danger: {
          DEFAULT: '#B91C1C',
          bright: '#DC2626',
          soft: '#FEF2F2',
        },
        safe: {
          DEFAULT: '#15803D',
          soft: '#F0FDF4',
        },
        warn: {
          DEFAULT: '#B45309',
          soft: '#FFFBEB',
        },
      },
    },
  },
  plugins: [],
};
