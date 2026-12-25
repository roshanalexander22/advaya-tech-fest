/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Obsidian × Oxblood Crimson × Parchment × Arcane ADVAYA Teal
        void: {
          DEFAULT: '#070405',
          surface: '#0D0708',
          elevated: '#140B0C',
          panel: '#190E10',
        },
        crimson: {
          DEFAULT: '#6B0F0E',
          deep: '#3D0708',
          bright: '#A8141A',
          glow: '#DC2626',
          ember: '#FF4545',
        },
        parchment: {
          DEFAULT: '#F4EAD5',
          bright: '#FFF6E5',
          dim: '#C2B49C',
          muted: '#8A7B68',
        },
        teal: {
          DEFAULT: '#008B94',
          deep: '#004E54',
          arcane: '#00E5EE',
          mist: '#7FF6FB',
        },
        cobalt: '#1B4D9E',
      },
      fontFamily: {
        display: ['"Sofia Sans Condensed"', 'sans-serif'],
        mythic: ['Cinzel', 'serif'],
        body: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"Spline Sans Mono"', 'monospace'],
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-rev': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        'slow-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'slow-spin-rev': {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'pulse-ring': {
          '0%, 100%': { opacity: '0.35', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.04)' },
        },
      },
      animation: {
        marquee: 'marquee 32s linear infinite',
        'marquee-rev': 'marquee-rev 36s linear infinite',
        'slow-spin': 'slow-spin 34s linear infinite',
        'slow-spin-rev': 'slow-spin-rev 42s linear infinite',
        shimmer: 'shimmer 4.5s linear infinite',
        'pulse-ring': 'pulse-ring 4.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
