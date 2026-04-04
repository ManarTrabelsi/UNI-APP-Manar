/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        issatso: {
          navy:   '#1B2D42',   
          steel:  '#5B8DB8',   
          light:  '#D6E4F0',   
          warm:   '#F0EDE8',  
          border: '#C8C2BA',  
          muted:  '#B0A898',  
        },
        primary: {
          50:  '#EBF3FB', 100: '#C7DFEF', 200: '#9EC6E2',
          300: '#74ACD5', 400: '#4B93C8', 500: '#5B8DB8',
          600: '#1B2D42', 700: '#162438', 800: '#111C2E', 900: '#0C1524',
        },
        secondary: {
          50:  '#F8F6F3', 100: '#EDE9E4', 200: '#DDD8D0',
          300: '#C8C2BA', 400: '#A89E92', 500: '#8A7E72',
          600: '#6B5F54', 700: '#4D4239', 800: '#2E271F', 900: '#1B2D42',
        },
      },
      fontFamily: {
        sans: ['IBM Plex Sans', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '0',
        sm: '0',
        md: '0',
        lg: '2px',
        xl: '4px',
        full: '9999px',
      },
      boxShadow: {
        card:  '0 1px 3px 0 rgba(27,45,66,0.06), 0 1px 2px 0 rgba(27,45,66,0.04)',
        modal: '0 20px 60px -10px rgba(27,45,66,0.25)',
      },
    },
  },
  plugins: [],
};