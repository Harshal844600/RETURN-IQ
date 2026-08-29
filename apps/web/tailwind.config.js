/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          black: '#0a0a0a',
          white: '#ffffff',
          'zinc-500': '#71717a',
          'zinc-900': '#18181b',
          'gray-bg': '#f9fafb',
          'border-light': '#f3f4f6',
          'border-hover': '#e5e7eb',
          'action-blue': '#2563eb',
          'success-green': '#22c55e',
          'text-body': '#666666'
        }
      },
      fontFamily: {
        sans: ['Satoshi', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '3xl': '32px',
        '4xl': '40px',
      }
    },
  },
  plugins: [],
}
