import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    path.join(dir, 'index.html'),
    path.join(dir, 'src/**/*.{js,ts,jsx,tsx}'),
  ],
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
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        suave: '0 10px 30px -12px rgba(122, 106, 175, 0.35)',
      },
    },
  },
  plugins: [],
};
