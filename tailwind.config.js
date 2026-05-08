/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: '#F8FAFC', // Ghost White/Soft Gray
          paper: '#FFFFFF', // Pure White for cards
        },
        primary: {
          DEFAULT: '#0057B7', // Calming Blue
          light: '#3378C5',
          dark: '#003D80',
        },
        success: {
          DEFAULT: '#28A745', // Vibrant Green
        },
        warning: {
          DEFAULT: '#F59E0B', // Soft Amber
        },
        accent: {
          cyan: '#06B6D4',
          electric: '#3B82F6',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
