/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#101828',
        sidebar: '#101828',
        'enterprise-blue': '#3659E3',
        indigo: {
          brand: '#3659E3',
        },
        ai: {
          purple: '#7C3AED',
        },
        teal: {
          brand: '#0D9488',
        },
        cyan: {
          accent: '#06B6D4',
        },
        success: '#16A34A',
        warning: '#F59E0B',
        danger: '#DC2626',
        surface: '#FFFFFF',
        canvas: '#F3F6FC',
        ink: '#182230',
        muted: '#667085',
        line: '#E2E8F0',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
