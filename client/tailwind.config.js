/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Public Sans"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        civic: {
          50: '#EEF3F8',
          100: '#D9E4EF',
          200: '#B5CAE0',
          600: '#1B4974',
          700: '#14395C',
          800: '#0F2D4A',
          900: '#0A1E33',
        },
        signal: {
          amber: '#B45309',
          amberBg: '#FEF3C7',
          crimson: '#B91C1C',
          crimsonBg: '#FEE2E2',
          emerald: '#047857',
          emeraldBg: '#D1FAE5',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.05), 0 1px 1px rgba(15, 23, 42, 0.03)',
        panel: '0 8px 24px -6px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
};
