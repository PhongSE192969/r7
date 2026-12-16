/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px) rotate(-2deg)' },
          '40%': { transform: 'translateX(6px) rotate(2deg)' },
          '60%': { transform: 'translateX(-4px) rotate(-1deg)' },
          '80%': { transform: 'translateX(4px) rotate(1deg)' },
        },
        popIn: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '70%': { transform: 'scale(1.05)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        goalieSway: {
          '0%, 100%': { transform: 'translateX(-8px)' },
          '50%': { transform: 'translateX(8px)' },
        },
      },
      animation: {
        float: 'float 3s ease-in-out infinite',
        shake: 'shake 0.45s ease-in-out',
        popIn: 'popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        goalieSway: 'goalieSway 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
