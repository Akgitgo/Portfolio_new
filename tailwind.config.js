/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0A0C10',
          secondary: '#0F1218',
          surface: '#11141B',
          'surface-elevated': '#161A23',
          'surface-hover': '#1C222E',
        },
        border: {
          subtle: 'rgba(255, 255, 255, 0.06)',
          card: 'rgba(255, 255, 255, 0.08)',
          hover: 'rgba(255, 255, 255, 0.16)',
          focus: 'rgba(16, 185, 129, 0.4)',
        },
        text: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
          muted: '#64748B',
        },
        accent: {
          emerald: '#10B981',
          'emerald-subtle': 'rgba(16, 185, 129, 0.12)',
          cyan: '#06B6D4',
          'cyan-subtle': 'rgba(6, 182, 212, 0.12)',
          amber: '#F59E0B',
          'amber-subtle': 'rgba(245, 158, 11, 0.12)',
        },
        indicator: {
          neon: '#C6FF5E',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      maxWidth: {
        '6xl': '72rem', /* 1152px */
      },
      animation: {
        'pulse-emerald': 'pulse-emerald 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'subtle-glow': 'subtle-glow 4s ease-in-out infinite alternate',
      },
      keyframes: {
        'pulse-emerald': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.95)' },
        },
        'subtle-glow': {
          '0%': { opacity: '0.15' },
          '100%': { opacity: '0.3' },
        }
      }
    },
  },
  plugins: [],
}
