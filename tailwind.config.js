/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'mes-bg': '#0F172A',
        'mes-bg-light': '#1E293B',
        'mes-bg-lighter': '#334155',
        'mes-primary': '#3B82F6',
        'mes-primary-dark': '#2563EB',
        'mes-success': '#10B981',
        'mes-warning': '#F97316',
        'mes-danger': '#EF4444',
        'mes-info': '#06B6D4',
        'mes-purple': '#8B5CF6',
        'mes-text': '#F1F5F9',
        'mes-text-secondary': '#94A3B8',
        'mes-text-muted': '#64748B',
        'mes-border': '#334155',
        'mes-border-light': '#475569',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'mes-glow': '0 0 20px rgba(59, 130, 246, 0.3)',
        'mes-card': '0 4px 20px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(59, 130, 246, 0.5)' },
          '100%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
