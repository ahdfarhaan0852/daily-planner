/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        stone: {
          105: '#f2ede4',
          150: '#e9e4dc',
          250: '#d4cdc3',
          350: '#bfb5a7',
          450: '#8a7e72',
          455: '#85786c',
          550: '#6b6055',
          750: '#3d3731',
          850: '#211e1c',
        }
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        cyber: ['"Orbitron"', 'sans-serif'],
        cyberMono: ['"Share Tech Mono"', 'monospace'],
        fantasy: ['"Cinzel"', 'serif'],
        cyberBody: ['"Rajdhani"', 'sans-serif'],
        display: ['"Playfair Display"', 'serif'],
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"Montserrat"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

