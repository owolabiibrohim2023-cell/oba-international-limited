/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#082B5B',
          deep: '#041A38',
          dark: '#06203F',
          light: '#0E3A73',
        },
        brand: {
          orange: '#FF8500',
          'orange-dark': '#E67600',
          'orange-light': '#FFF3E6',
        },
        mist: '#F5F8FD',
        hero: {
          blue: '#0B3A6E',
          light: '#1D5C9E',
          band: '#0A3364',
        },
        tile: '#EEF2FC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Sora', 'Inter', 'system-ui', 'sans-serif'],
        script: ['Caveat', 'Segoe Script', 'cursive'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(4, 26, 56, 0.18)',
        lift: '0 20px 45px -15px rgba(4, 26, 56, 0.28)',
        glow: '0 0 0 4px rgba(255, 133, 0, 0.18)',
      },
      animation: {
        'fade-up': 'fadeUp 0.7s ease both',
        'fade-in': 'fadeIn 0.5s ease both',
        'float-slow': 'floatSlow 7s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
