/** @type {import('tailwindcss').Config} */
export default {
  content: ['./client/index.html', './client/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        lavanda: {
          50: '#F7F4FD',
          100: '#EFE9FA',
          200: '#DCD0F3',
          300: '#B9A9E0',
          400: '#9682CC',
          500: '#7A6AAF',
          600: '#635494',
          700: '#4E4376',
        },
        cerezo: {
          50: '#FFF5F9',
          100: '#FBE6EF',
          200: '#F8D7E3',
          300: '#F1B7CE',
          400: '#EFA7C0',
          500: '#DE86A7',
          600: '#C46B8E',
        },
        tinta: '#3A3450',
        fondo: '#FBFAFE',
      },
      fontFamily: {
        sans: ['"M PLUS Rounded 1c"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Mochiy Pop One"', '"M PLUS Rounded 1c"', 'sans-serif'],
      },
      boxShadow: {
        suave: '0 10px 30px -12px rgba(122, 106, 175, 0.35)',
        cute: '0 12px 28px -10px rgba(239, 167, 192, 0.45)',
        glow: '0 0 0 4px rgba(248, 215, 227, 0.45)',
      },
      borderRadius: {
        cute: '1.5rem',
      },
    },
  },
  plugins: [],
};
