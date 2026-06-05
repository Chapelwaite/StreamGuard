/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Backgrounds
        navy: '#0a0f1d',
        surface: {
          DEFAULT: '#0f172a', // slate-900 base card/page
          light: '#1e293b', // slate-800 raised card
          border: '#1f2a44',
        },
        // Primary accent (cyan/blue)
        brand: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          DEFAULT: '#22d3ee',
        },
        // Status colors
        status: {
          online: '#22c55e',
          offline: '#ef4444',
          degraded: '#f59e0b',
          unknown: '#64748b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.4), 0 1px 2px -1px rgba(0,0,0,0.4)',
        glow: '0 0 0 1px rgba(34,211,238,0.15), 0 8px 30px rgba(6,182,212,0.08)',
      },
      borderRadius: {
        xl: '0.9rem',
        '2xl': '1.1rem',
      },
    },
  },
  plugins: [],
};
