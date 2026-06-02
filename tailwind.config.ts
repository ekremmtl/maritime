import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#0c1828',
          900: '#0e1e34',
          800: '#122540',
          700: '#17304f',
          600: '#1e4168',
          500: '#265488',
        },
        ocean: {
          deep: '#0c1828',
          surface: '#102040',
          mid: '#0e2040',
        },
        // Brand blue — replaces cyber-cyan system
        // primary = #004a91 (deep institutional navy), hover = #118acb (marine bright)
        brand: {
          primary: '#004a91',
          hover:   '#118acb',
          mid:     '#1a6baf',
        },
        // Keep cyber.cyan mapped to brand hover so existing text-cyber-cyan
        // classes automatically pick up the new brand color
        cyber: {
          cyan:  '#118acb',
          teal:  '#14b8a6',
          green: '#10b981',
          blue:  '#3b82f6',
        },
        alert: {
          warning:  '#f59e0b',
          critical: '#ef4444',
          info:     '#3b82f6',
          success:  '#10b981',
        },
      },
      fontFamily: {
        // Source Code Pro — monospace companion, tabular numerics, coordinates, timestamps
        mono: ['"Source Code Pro"', '"JetBrains Mono"', '"Cascadia Code"', 'monospace'],
        // Source Sans Pro — humanist sans by Adobe, designed for UI legibility at small sizes
        display: ['"Source Sans Pro"', 'system-ui', 'sans-serif'],
        sans:    ['"Source Sans Pro"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow':    'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-fast':    'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        sweep:           'sweep 4s linear infinite',
        scan:            'scan 2s ease-in-out infinite',
        'fade-in':       'fadeIn 0.5s ease-out forwards',
        'fade-in-slow':  'fadeIn 1.2s ease-out forwards',
        'slide-in-right':'slideInRight 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-out-right':'slideOutRight 0.25s cubic-bezier(0.7, 0, 0.84, 0) forwards',
        'slide-in-up':   'slideInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'ping-slow':     'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'spin-slow':     'spin 8s linear infinite',
        flicker:         'flicker 4s ease-in-out infinite',
      },
      keyframes: {
        sweep: {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        scan: {
          '0%, 100%': { transform: 'translateY(-100%)' },
          '50%':      { transform: 'translateY(100%)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%':   { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)',    opacity: '1' },
        },
        slideOutRight: {
          '0%':   { transform: 'translateX(0)',    opacity: '1' },
          '100%': { transform: 'translateX(100%)', opacity: '0' },
        },
        slideInUp: {
          '0%':   { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.7' },
          '75%':      { opacity: '0.9' },
        },
      },
      boxShadow: {
        // Updated to brand blue (was cyan)
        'glow-cyan':    '0 0 15px rgba(17, 138, 203, 0.38), 0 0 30px rgba(17, 138, 203, 0.14)',
        'glow-cyan-lg': '0 0 25px rgba(17, 138, 203, 0.48), 0 0 50px rgba(17, 138, 203, 0.18)',
        'glow-amber':   '0 0 15px rgba(245, 158, 11, 0.5),  0 0 30px rgba(245, 158, 11, 0.2)',
        'glow-red':     '0 0 15px rgba(239, 68, 68, 0.6),   0 0 30px rgba(239, 68, 68, 0.25)',
        'glow-green':   '0 0 15px rgba(16, 185, 129, 0.4),  0 0 30px rgba(16, 185, 129, 0.15)',
        'inner-glow':   'inset 0 0 20px rgba(17, 138, 203, 0.07)',
        glass:          '0 4px 24px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        'glass-lg':     '0 8px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':  'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        // Grid tinted with brand blue
        'grid-navy':
          'linear-gradient(rgba(17,138,203,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(17,138,203,0.04) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-sm': '20px 20px',
        'grid-md': '40px 40px',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
} satisfies Config;
