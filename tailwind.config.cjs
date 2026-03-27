const forms = require('@tailwindcss/forms');
const containerQueries = require('@tailwindcss/container-queries');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './App.{js,jsx,ts,tsx}',
    './index.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './views/**/*.{js,jsx,ts,tsx}',
    './services/**/*.{js,jsx,ts,tsx}',
    './types/**/*.{js,jsx,ts,tsx}',
    './utils/**/*.{js,jsx,ts,tsx}',
    './lib/**/*.{js,jsx,ts,tsx}',
    './future-campus-designer/**/*.{js,jsx,ts,tsx}',
    './api/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0fa0bd',
        'primary-teal': '#0fa0bd',
        'primary-blue': '#1A2C4F',
        'primary-dark': '#0b7c93',
        accent: '#FFD23F',
        'background-light': '#f6f8f8',
        'background-dark': '#101f22',
        'surface-light': '#ffffff',
        'surface-dark': '#182b2f',
        'text-main': '#0d191b',
        'text-sub': '#4c8d9a',
        'text-dark': '#111827',
        'text-muted': '#9ca3af',
        'corporate-blue': '#1A2C4F',
        success: '#10b981',
        'accent-green': '#10b981',
        warning: '#f59e0b',
        'punk-red': '#f20d0d',
        'steam-yellow': '#FFD166',
        'steam-blue': '#118AB2',
        'steam-green': '#06D6A0',
        'steam-red': '#EF476F',
        'steam-dark': '#073B4C',
        'paper-bg': '#F9F7F2',
      },
      fontFamily: {
        display: ['Spline Sans', 'Noto Sans SC', 'sans-serif'],
        logo: ['Gilroy', 'Spline Sans', 'Noto Sans SC', 'sans-serif'],
        body: ['Spline Sans', 'Noto Sans SC', 'sans-serif'],
        title: ['ZCOOL QingKe HuangYou', 'cursive'],
        punk: ['Rubik Glitch', 'cursive'],
        sc: ['Noto Sans SC', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        lg: '1rem',
        xl: '1.5rem',
        '2xl': '2rem',
      },
      boxShadow: {
        cartoon: '4px 4px 0px 0px rgba(7, 59, 76, 1)',
        'cartoon-hover': '6px 6px 0px 0px rgba(7, 59, 76, 1)',
        'cartoon-sm': '2px 2px 0px 0px rgba(7, 59, 76, 1)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-soft': 'pulse-soft 2s infinite',
        'fade-in': 'fade-in 0.4s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { boxShadow: '0 0 0 0px rgba(15, 160, 189, 0.3)' },
          '50%': { boxShadow: '0 0 0 8px rgba(15, 160, 189, 0.1)' },
        },
      },
    },
  },
  plugins: [forms, containerQueries],
};
