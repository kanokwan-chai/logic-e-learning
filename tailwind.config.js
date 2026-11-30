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
        sans: ['"Prompt"', '"Kanit"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        pixel: ['"Fredoka"', '"Prompt"', '"Kanit"', 'sans-serif'],
        arcade: ['"Fredoka"', '"Prompt"', '"Kanit"', 'sans-serif'],
      },
      colors: {
        ink: '#1E293B',
        cream: '#FFFDF7',
        primary: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          light: '#EFF6FF',
          dark: '#1E40AF',
        },
        secondary: {
          DEFAULT: '#A855F7',
          hover: '#9333EA',
          light: '#FAF5FF',
          dark: '#6B21A8',
        },
        accent: {
          DEFAULT: '#EC4899',
          hover: '#DB2777',
          light: '#FDF2F8',
          dark: '#BE185D',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
          dark: '#B45309',
        },
        success: {
          DEFAULT: '#10B981',
          light: '#D1FAE5',
          dark: '#047857',
        },
        danger: {
          DEFAULT: '#F43F5E',
          light: '#FFE4E6',
          dark: '#BE123C',
        },
        background: '#FFFDF7',
        card: '#FFFFFF',
        dark: '#1E293B',
      },
      borderRadius: {
        'xl': '0.625rem',
        '2xl': '0.75rem',
        '3xl': '1rem',
        '4xl': '1.25rem',
      },
      boxShadow: {
        'soft-xs': '2px 2px 0px #1E293B',
        'soft-sm': '3px 3px 0px #1E293B',
        'soft-md': '4px 4px 0px #1E293B',
        'soft-lg': '6px 6px 0px #1E293B',
        'soft-xl': '8px 8px 0px #1E293B',
        'pixel-xs': '2px 2px 0px #1E293B',
        'pixel-sm': '3px 3px 0px #1E293B',
        'pixel': '4px 4px 0px #1E293B',
        'pixel-lg': '6px 6px 0px #1E293B',
        'glow': '4px 4px 0px #2563EB',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
};
