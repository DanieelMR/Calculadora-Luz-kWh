/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Text',
          'Inter',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          50: '#fffbe6',
          100: '#fff3b0',
          200: '#ffe57a',
          300: '#ffd23f',
          400: '#ffbd00',
          500: '#f5a300',
          600: '#cc8500',
          700: '#996300',
          800: '#664200',
          900: '#332100',
        },
        ink: {
          50: '#f7f8fb',
          100: '#eef0f6',
          200: '#dee1ec',
          300: '#b9bfd1',
          400: '#7d859f',
          500: '#525a73',
          600: '#363c52',
          700: '#22273a',
          800: '#141828',
          900: '#0b1020',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(0,0,0,0.25)',
        card: '0 4px 20px -8px rgba(0,0,0,0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 220ms ease-out',
        'slide-up': 'slideUp 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        'pop': 'pop 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
