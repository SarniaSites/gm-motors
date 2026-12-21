/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './*/index.html', './assets/js/*.js', './scripts/*.mjs', './src/**/*.mjs'],
  theme: {
    extend: {
      colors: {
        // Black and white, with the blue from GM Motors' van and sign as the accent
        ink: { DEFAULT: '#0B0B0D', soft: '#4A4B53', faint: '#75767E' }, // near-black text, never pure #000
        paper: '#FFFFFF',
        mist: '#F4F4F1',      // light grey alternate sections
        line: '#E4E4E0',      // hairlines and card borders
        coal: '#111114',      // dark sections and footer
        navy: '#262B4C',      // sampled from the van's side panel and the unit 5 sign
        blue: { DEFAULT: '#2E3BB2', light: '#9BA4FF' }, // brighter version of the van navy for accents (links, numbers, focus); light one for use on black
      },
      fontFamily: {
        // Mona Sans: one variable family (weight + width). Headings use it slightly wider for a car-brochure feel.
        sans: ['"Mona Sans Variable"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      maxWidth: { site: '80rem' },
    },
  },
  plugins: [],
};
