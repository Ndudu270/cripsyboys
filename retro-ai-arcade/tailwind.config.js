/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        arcade: {
          bg: '#0a0a0f',
          primary: '#ff006e',
          secondary: '#3a86ff',
          accent: '#8338ec',
          success: '#06d6a0',
          warning: '#ffd166',
          text: '#edf2f4',
          muted: '#718096',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'cursive', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          'from': { boxShadow: '0 0 10px #ff006e, 0 0 20px #ff006e' },
          'to': { boxShadow: '0 0 20px #ff006e, 0 0 30px #ff006e' },
        },
      },
    },
  },
  plugins: [],
}

