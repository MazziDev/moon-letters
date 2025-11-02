/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        script: ['"Great Vibes"', 'cursive'],
        serif: ['"Cormorant Garamond"', 'serif'],
      },
      colors: {
        lunar: {
          beige: '#f5eddf',
          lilac: '#d9cced',
          silver: '#cfd9ee',
          pearl: '#fdfcfa',
        },
      },
      boxShadow: {
        moon: '0 25px 60px rgba(120, 100, 160, 0.25)',
      },
      animation: {
        shimmer: 'shimmer 18s ease-in-out infinite',
        twinkle: 'twinkle 14s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translate(-30%, -10%) scale(1)', opacity: 0.35 },
          '50%': { transform: 'translate(20%, 30%) scale(1.15)', opacity: 0.55 },
          '100%': { transform: 'translate(-25%, -10%) scale(1)', opacity: 0.3 },
        },
        twinkle: {
          '0%, 100%': { opacity: 0.15 },
          '50%': { opacity: 0.7 },
        },
      },
    },
  },
  plugins: [],
}

