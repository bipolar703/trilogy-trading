/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Emit hover: variants inside @media (hover: hover) so hover motion does not
  // stick after a tap on touch devices.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050d1a',
          900: '#060b14',
          850: '#05070a',
          800: '#0a1222',
          750: '#111827',
          700: '#1f2937',
          600: '#374151',
        },
        gold: {
          50:  '#fdf9e7',
          100: '#f9f0c0',
          200: '#f2ea79',
          300: '#e6c84a',
          400: '#d4af37',
          500: '#b8860b',
          600: '#9a6f0a',
          700: '#92400e',
          800: '#78350f',
          900: '#451a03',
        },
      },
      // Tailwind's defaults (-0.05em / -0.025em) are calibrated for normal-width
      // faces. Barlow Condensed Black uppercase has far smaller sidebearings, so
      // those values ate into the glyphs themselves — tracking-tighter resolved to
      // -8px at the 160px product hero and the letters visibly collided.
      // Re-tuned to this font: tight display feel, no collisions.
      letterSpacing: {
        tighter: '-0.015em',
        tight: '-0.005em',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Barlow Condensed Fallback"', 'sans-serif'],
        serif:   ['"Bodoni Moda"', '"Bodoni Moda Fallback"', 'Georgia', 'serif'],
        body:    ['"Figtree"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'Consolas', 'monospace'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #d4af37, #b8860b, #92400e)',
        'gold-shine': 'linear-gradient(to right, #f2ea79, #d9981e, #a67e33, #d9981e, #f2ea79)',
        'navy-gradient': 'linear-gradient(180deg, #0f172a, #111827 40%, #1f2937)',
        'card-hover': 'linear-gradient(135deg, rgba(212,175,55,0.05), rgba(184,134,11,0.05))',
      },
      animation: {
        'shine': 'shine 8s linear infinite',
        'pulse-light': 'pulseLight 10s infinite ease-in-out',
        'subtle-gradient': 'subtleGradient 8s ease-in-out infinite alternate',
        'fade-slide': 'fadeSlide 0.6s ease',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        shine: {
          '0%': { backgroundPosition: '0% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        pulseLight: {
          '0%, 100%': { transform: 'scale(0.8)', opacity: '0' },
          '50%': { transform: 'scale(1.2)', opacity: '0.15' },
        },
        subtleGradient: {
          '0%': { opacity: '0.7' },
          '100%': { opacity: '0.9' },
        },
        fadeSlide: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
      boxShadow: {
        'gold': '0 8px 25px rgba(212,175,55,0.3)',
        'gold-sm': '0 4px 12px rgba(212,175,55,0.15)',
        'gold-lg': '0 20px 40px rgba(212,175,55,0.2)',
      },
    },
  },
  safelist: [
    'bg-gold-gradient',
    'text-gold-400',
    'border-gold-400',
    'shadow-gold',
  ],
  plugins: [],
}
