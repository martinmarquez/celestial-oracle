/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mystic: {
          navy:         '#0a0e1a',
          indigo:       '#1a1f3a',
          purple:       '#2d1b69',
          violet:       '#4c2f8a',
          gold:         '#c9a84c',
          'gold-light': '#f0d080',
          silver:       '#9ba8c0',
          'deep-blue':  '#0d1230',
        },
        element: {
          fire:  '#c0392b',
          earth: '#27ae60',
          air:   '#f39c12',
          water: '#2980b9',
        },
        aspect: {
          trine:       '#3498db',
          square:      '#e74c3c',
          sextile:     '#2ecc71',
          opposition:  '#9b59b6',
          conjunction: '#f39c12',
        },
      },
      fontFamily: {
        cinzel:   ['"Cinzel"', 'serif'],
        garamond: ['"EB Garamond"', 'serif'],
      },
      keyframes: {
        shuffle: {
          '0%, 100%': { transform: 'translateX(0) rotate(0deg)' },
          '25%':      { transform: 'translateX(-8px) rotate(-3deg)' },
          '75%':      { transform: 'translateX(8px) rotate(3deg)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px #c9a84c44' },
          '50%':      { boxShadow: '0 0 20px #c9a84c, 0 0 40px #c9a84c44' },
        },
      },
      animation: {
        shuffle: 'shuffle 0.5s ease-in-out infinite',
        glow:    'glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
