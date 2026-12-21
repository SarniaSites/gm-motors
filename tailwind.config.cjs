/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './cars/*.html', './assets/js/*.js'],
  theme: {
    extend: {
      colors: {
        // Brand: the deep navy of the GM Motors logo (#070939, sampled from the logo file),
        // stepped darker for page grounds and lighter for panels and lines.
        navy: {
          950: '#04051C', // darkest ground (footer, sheet backdrop)
          900: '#070939', // logo navy
          850: '#0B0E45',
          800: '#121653',
          700: '#1E2366',
          600: '#2E3483',
        },
        // Supporting: the cool silver-grey that sits in the logo (#B7B9C8), used for muted text on navy and hairlines.
        steel: { DEFAULT: '#B7B9C8', 300: '#D4D5DF', 500: '#8C8FA6', 600: '#6D7089' },
        // Neutrals: a warm off-white so the navy and the car photos sit on paper rather than pure white.
        paper: { DEFAULT: '#F3F2EE', 50: '#FBFAF7', 200: '#E8E6E0', 300: '#D9D6CE' },
        // Ink: a navy-tinted dark for text on paper (never pure black).
        ink: { DEFAULT: '#0C0E2B', soft: '#444760', faint: '#6B6E84' },
        // Action: indicator amber, reserved for Call, Browse and Book buttons and small accents.
        // Picked to stand out against the navy the way an indicator does; always used with navy text.
        amber: { DEFAULT: '#FF8A1F', 600: '#EC7306', 300: '#FFB46B' },
      },
      fontFamily: {
        // Unbounded: wide, rounded geometric capitals and lowercase, close to the "gm motors" wordmark
        display: ['"Unbounded Variable"', '"Arial Black"', 'system-ui', 'sans-serif'],
        // Wix Madefor Text: a clear, compact text face that reads well in spec lists and forms
        sans: ['"Wix Madefor Text Variable"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      maxWidth: { site: '76rem' },
      transitionTimingFunction: { out: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
