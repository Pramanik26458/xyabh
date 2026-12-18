/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // PostKaro Brand Palette
        forest: '#102C2A',
        sage: '#397A67',
        lime: '#D5F36A',
        charcoal: '#202725',
        amberWarm: '#E9A66B',
        pk: {
          bg: 'var(--pk-bg)',
          surface: 'var(--pk-surface)',
          subtle: 'var(--pk-surface-subtle)',
          text: 'var(--pk-text-primary)',
          muted: 'var(--pk-text-secondary)',
          border: 'var(--pk-border)',
        },
        // Remapped semantic brand scale
        brand: {
          50: '#F2F7F4',
          100: '#E0EDE6',
          200: '#C2DBD0',
          300: '#94BFB0',
          400: '#D5F36A',
          500: '#397A67',
          600: '#2B6151',
          700: '#1F4B3F',
          800: '#173A32',
          900: '#102C2A',
        },
        // Midnight Graphite Dark Mode surface scale
        navy: {
          DEFAULT: '#102C2A',
          hover: '#0C2220',
          tint: '#F2F7F4',
          800: '#202633', // Secondary surfaces, inputs, pills in dark mode
          850: '#242B38', // Cards & elevated surfaces in dark mode
          900: '#1E2430', // Sidebar & Header in dark mode
          950: '#171A22', // Main background in dark mode
        },
        teal: {
          enterprise: '#397A67',
          enterpriseHover: '#2B6151',
          tint: '#F2F7F4',
        },
      },
      boxShadow: {
        'surface': '0 1px 2px 0 rgba(16, 44, 42, 0.05)',
        'surface-md': '0 4px 12px -2px rgba(16, 44, 42, 0.08), 0 1px 3px 0 rgba(16, 44, 42, 0.04)',
        'modal': '0 20px 40px -12px rgba(10, 14, 22, 0.35), 0 4px 12px -2px rgba(10, 14, 22, 0.2)',
      },
    },
  },
  plugins: [],
}
