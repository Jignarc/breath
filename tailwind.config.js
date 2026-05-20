/**
 * tailwind.config.js — Tailwind CSS v3 configuration.
 * Scans index.html and src for class names. No custom theme yet.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: { 50: '#FAF7F2' },
        ink: '#2A2520',
        muted: '#8A8074',
      },
    },
  },
  plugins: [],
};
