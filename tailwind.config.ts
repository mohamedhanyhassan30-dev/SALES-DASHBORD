import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090f',
        foreground: '#f6f0df',
        gold: '#d4af37',
        card: '#141421',
        muted: '#9ca3af'
      },
      fontFamily: {
        arabic: ['"IBM Plex Sans Arabic"', 'sans-serif']
      }
    }
  },
  plugins: []
} satisfies Config;
