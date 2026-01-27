/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/types/**/*.{js,ts,jsx,tsx}',
  ],
  safelist: [
    'bg-chip-white',
    'bg-chip-yellow',
    'bg-chip-orange',
    'bg-chip-red',
  ],
  theme: {
    extend: {
      colors: {
        'chip-white': '#f5f5f5',
        'chip-yellow': '#fbbf24',
        'chip-orange': '#f97316',
        'chip-red': '#ef4444',
        'vault-gold': '#fcd34d',
        'alarm-red': '#dc2626',
        'felt-green': '#166534',
        'card-red': '#dc2626',
        'card-black': '#1f2937',
      },
    },
  },
  plugins: [],
}
