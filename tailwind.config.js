/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './App.{js,ts,tsx}',
    './src/pages/**/*.{js,ts,tsx}',
    './src/components/**/*.{js,ts,tsx}',
    './src/theme/**/*.{js,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Custom OLED dark mode colors
        oled: {
          black: '#000000',
          surface: '#111111',
          border: '#222222',
        },
        // Brand colors
        brand: {
          blue: '#2563eb',
          'blue-light': '#3b82f6',
        },
      },
      backgroundColor: {
        // Light mode backgrounds
        'app-light': '#f9fafb',
        'surface-light': '#ffffff',
        // Dark mode OLED backgrounds
        'app-dark': '#000000',
        'surface-dark': '#111111',
      },
      borderColor: {
        // Light mode - blue-tinted borders
        'card-light': '#eff6ff',
        // Dark mode - charcoal borders
        'card-dark': '#222222',
      },
    },
  },
  plugins: [],
};
