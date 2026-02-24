import type { Config } from 'tailwindcss'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // 新配色 - Duolingo/Google 风格
        green: '#22C55E',
        greenLight: '#DCFCE7',
        greenDark: '#16A34A',
        blue: '#3B82F6',
        blueLight: '#DBEAFE',
        blueDark: '#1D4ED8',
        orange: '#F97316',
        orangeLight: '#FFEDD5',
        orangeDark: '#C2410C',
        purple: '#A855F7',
        purpleLight: '#F3E8FF',
        purpleDark: '#7E22CE',
        yellow: '#EAB308',
        yellowLight: '#FEF9C3',
        yellowDark: '#CA8A04',
        red: '#EF4444',
        redLight: '#FEE2E2',
        bg: '#F8FAFC',
        card: '#FFFFFF',
        text: '#1E293B',
        textSub: '#64748B',
        textLight: '#94A3B8',
        border: '#E2E8F0',
        // 保留旧配色以便兼容
        cream: '#FFF8F0',
        peach: '#FFD4B2',
        skyblue: '#B8E4F0',
        mint: '#C5E8D0',
        lavender: '#D4C5F0',
        sunny: '#FFF2CC',
        warmgray: '#6B5E57',
      },
      boxShadow: {
        'pill-green': '0 4px 0 #16A34A',
        'pill-blue': '0 4px 0 #1D4ED8',
        'pill-orange': '0 4px 0 #C2410C',
        'pill-gray': '0 4px 0 #E2E8F0',
        'card-sm': '0 3px 0 #E2E8F0',
        'card-md': '0 4px 0 #E2E8F0',
        'card-lg': '0 6px 0 #E2E8F0',
      },
      animation: {
        'pop-in': 'popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'slide-up': 'slideUp 0.25s ease-out',
        'float-shape': 'floatShape 4s ease-in-out infinite',
        'loading-bar': 'loadingBar 2.2s ease-in-out forwards',
        'bounce-light': 'bounce 1s ease-in-out infinite',
      },
      keyframes: {
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.92) translateY(10px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounce: {
          '0%, 60%, 100%': { transform: 'translateY(0)' },
          '30%': { transform: 'translateY(-6px)' },
        },
        floatShape: {
          '0%, 100%': { transform: 'translateY(0) rotate(var(--tw-rotate, 0deg))' },
          '50%': { transform: 'translateY(-12px) rotate(var(--tw-rotate, 0deg))' },
        },
        loadingBar: {
          '0%': { width: '0%' },
          '50%': { width: '65%' },
          '100%': { width: '100%' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
