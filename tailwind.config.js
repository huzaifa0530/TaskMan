/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#070B12',
        card: '#0D1420',
        elevated: '#121C2D',
        panel: '#0B101B',
        hud: {
          cyan: '#00E5FF',
          sky: '#38BDF8',
          border: 'rgba(56, 189, 248, 0.22)',
          borderHover: 'rgba(56, 189, 248, 0.45)',
          glow: 'rgba(0, 229, 255, 0.15)',
          emerald: '#10B981',
          amber: '#F59E0B',
          crimson: '#EF4444',
          muted: '#64748B',
          text: '#E2E8F0',
          textDim: '#94A3B8',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'hud-glow': '0 0 20px rgba(0, 229, 255, 0.12)',
        'hud-focus': '0 0 0 2px #00E5FF, 0 0 15px rgba(0, 229, 255, 0.45)',
        'hud-card': '0 4px 20px -2px rgba(0, 0, 0, 0.7), 0 0 1px 1px rgba(56, 189, 248, 0.15)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 8s linear infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' },
        }
      }
    },
  },
  plugins: [],
}
