import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: 'var(--rh-bg)',
          soft: 'var(--rh-bg-soft)',
          card: 'var(--rh-card)',
          elevated: 'var(--rh-card-alt)',
          ink: 'var(--rh-ink)',
          muted: 'var(--rh-muted)',
          border: 'var(--rh-border)',
        },
        rh: {
          black: '#000000',
          obsidian: '#0B0D0B',
          charcoal: '#141714',
          surface: '#1A1E19',
          borderDark: '#262B25',
          neon: '#CCFF00',
          neonHover: '#D9FF33',
          green: '#00C805',
          greenDark: '#009E04',
          red: '#FF5000',
          stone: '#F4F6F1',
          stoneDark: '#EAECE5',
          ink: '#0D0F0D',
          muted: '#464C44',
        },
      },
      fontFamily: {
        sans: ['var(--geist-sans)', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'Times New Roman', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
