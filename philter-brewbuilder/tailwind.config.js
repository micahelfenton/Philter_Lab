/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'holo-cyan':    '#00FFFF',
        'crimson':      '#8B0000',
        'philter-gold': '#C8891A',  // matches --amber from Philter.html
        'parchment':    '#F5F1E8',
        'cream':        '#F2ECD8',  // matches --cream from Philter.html
        'navy':         '#002061',  // matches --navy from Philter.html
        'canvas-bg':    '#06060F',  // near-black with slight blue tint
      },
      fontFamily: {
        heading: ['Syne', 'sans-serif'],
        mono:    ['"Share Tech Mono"', 'monospace'],
        body:    ['Poppins', 'sans-serif'],
      },
      keyframes: {
        'vortex-pulse': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%':       { opacity: '0.85', transform: 'scale(1.04)' },
        },
        'vortex-spin-cw': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
        'vortex-spin-ccw': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(-360deg)' },
        },
        'crt-flicker': {
          '0%, 100%': { opacity: '1' },
          '92%':      { opacity: '1' },
          '93%':      { opacity: '0.82' },
          '94%':      { opacity: '1' },
          '96%':      { opacity: '0.9' },
          '97%':      { opacity: '1' },
        },
      },
      animation: {
        'vortex-pulse':    'vortex-pulse 3s ease-in-out infinite',
        'vortex-slow-cw':  'vortex-spin-cw 6s linear infinite',
        'vortex-mid-ccw':  'vortex-spin-ccw 3.8s linear infinite',
        'vortex-fast-cw':  'vortex-spin-cw 2.2s linear infinite',
        'crt-flicker':     'crt-flicker 8s linear infinite',
      },
    },
  },
  plugins: [],
  // Disable Tailwind's global CSS reset (preflight) so it doesn't clobber
  // styles in the parent Philter.html page (beer card modal etc.)
  corePlugins: {
    preflight: false,
  },
};
