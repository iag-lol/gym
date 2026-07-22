import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Fondos oscuros profesionales
        ink: {
          950: '#07090c',
          900: '#0b0e13',
          850: '#10141b',
          800: '#151a22',
          700: '#1c222c',
          600: '#252c38',
        },
        // Acento principal (verde/lima progreso positivo)
        brand: {
          DEFAULT: '#22d39a',
          400: '#3ee7ad',
          500: '#22d39a',
          600: '#12b884',
          700: '#0d9268',
        },
        // Turquesa secundario
        aqua: {
          DEFAULT: '#2dd4bf',
          400: '#5eead4',
          600: '#0d9488',
        },
        lime: {
          DEFAULT: '#a3e635',
        },
        warn: '#f59e0b', // naranja advertencia
        danger: '#ef4444', // rojo alerta
        muted: '#8a94a6',
      },
      borderRadius: {
        xl: '0.9rem',
        '2xl': '1.15rem',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
        glow: '0 0 0 1px rgba(34,211,154,0.25), 0 8px 30px -8px rgba(34,211,154,0.25)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.7' },
          '70%': { transform: 'scale(1.1)', opacity: '0' },
          '100%': { opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out',
        'pulse-ring': 'pulse-ring 1.8s cubic-bezier(0.4,0,0.6,1) infinite',
      },
    },
  },
  plugins: [],
};

export default config;
