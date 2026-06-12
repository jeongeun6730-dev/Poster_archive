/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Helvetica Neue', 'Helvetica', 'Inter', 'Arial', 'sans-serif'],
      },
      colors: {
        // Swiss modernist palette
        white: '#FFFFFF',
        'off-white': '#F7F7F6',
        'grey-50': '#F2F2F1',
        'grey-100': '#E8E8E7',
        'grey-200': '#D0D0CE',
        'grey-300': '#B0B0AE',
        'grey-400': '#888886',
        'grey-500': '#606060',
        'grey-700': '#3A3A38',
        'grey-900': '#1A1A18',
        'baby-blue': '#C8D8E8',
        'baby-blue-light': '#E0EAEF',
        'baby-blue-mid': '#A8C0D4',
        'baby-blue-deep': '#7AA0BB',
        accent: '#4A7FA5',
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem', letterSpacing: '0.08em' }],
        xs: ['0.75rem', { lineHeight: '1.1rem', letterSpacing: '0.06em' }],
        sm: ['0.8125rem', { lineHeight: '1.25rem', letterSpacing: '0.03em' }],
        base: ['0.9375rem', { lineHeight: '1.5rem', letterSpacing: '0.01em' }],
        lg: ['1.0625rem', { lineHeight: '1.6rem', letterSpacing: '0' }],
        xl: ['1.25rem', { lineHeight: '1.7rem', letterSpacing: '-0.01em' }],
        '2xl': ['1.5rem', { lineHeight: '1.9rem', letterSpacing: '-0.02em' }],
        '3xl': ['2rem', { lineHeight: '2.4rem', letterSpacing: '-0.03em' }],
        '4xl': ['2.75rem', { lineHeight: '3rem', letterSpacing: '-0.04em' }],
        '5xl': ['3.75rem', { lineHeight: '4rem', letterSpacing: '-0.04em' }],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '26': '6.5rem',
      },
      gridTemplateColumns: {
        'archive-sm': 'repeat(2, minmax(0, 1fr))',
        'archive-md': 'repeat(3, minmax(0, 1fr))',
        'archive-lg': 'repeat(4, minmax(0, 1fr))',
        'archive-xl': 'repeat(5, minmax(0, 1fr))',
      },
      transitionDuration: {
        '400': '400ms',
        '600': '600ms',
      },
      transitionTimingFunction: {
        'swiss': 'cubic-bezier(0.25, 0.0, 0.0, 1.0)',
      },
      borderWidth: {
        DEFAULT: '1px',
        '0.5': '0.5px',
      },
      aspectRatio: {
        'a4': '1 / 1.414',
        'a3': '1 / 1.414',
      },
    },
  },
  plugins: [],
};
