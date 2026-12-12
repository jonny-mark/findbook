import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './data/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: '#F7F2E7',
          soft: '#FBF7EE',
          deep: '#EFE6D4',
          edge: '#E4D9C2',
        },
        ink: {
          DEFAULT: '#211C17',
          soft: '#3B342B',
          mute: '#7C6F5D',
          faint: '#A2937C',
        },
        line: {
          DEFAULT: '#E0D5C0',
          strong: '#CBBEA4',
        },
        brass: {
          DEFAULT: '#A9782F',
          light: '#C79A4E',
          dark: '#7E5620',
        },
        olive: '#5C6B4E',
        wine: '#7B3B37',
        night: '#191510',
      },
      fontFamily: {
        serif: [
          'Iowan Old Style',
          'Palatino Linotype',
          'Palatino',
          'Georgia',
          'Songti SC',
          'STSong',
          'Source Han Serif SC',
          'Noto Serif CJK SC',
          'serif',
        ],
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'PingFang SC',
          'Hiragino Sans GB',
          'Microsoft YaHei',
          'Segoe UI',
          'sans-serif',
        ],
        mono: ['SF Mono', 'ui-monospace', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(33,28,23,.05), 0 14px 34px -18px rgba(33,28,23,.28)',
        book: '0 2px 3px rgba(33,28,23,.14), 0 18px 30px -16px rgba(33,28,23,.42)',
        lamp: '0 0 120px -20px rgba(201,154,78,.55)',
      },
      transitionTimingFunction: {
        quiet: 'cubic-bezier(.22,.61,.36,1)',
      },
      keyframes: {
        drift: {
          '0%': { transform: 'translate3d(0,0,0)', opacity: '0' },
          '15%': { opacity: '.7' },
          '85%': { opacity: '.45' },
          '100%': { transform: 'translate3d(14px,-70px,0)', opacity: '0' },
        },
        breathe: {
          '0%,100%': { opacity: '.55' },
          '50%': { opacity: '.85' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        drift: 'drift linear infinite',
        breathe: 'breathe 9s ease-in-out infinite',
        rise: 'rise .8s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
};

export default config;
