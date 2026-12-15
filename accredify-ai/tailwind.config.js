export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#0B2545', 700: '#13315C', 500: '#1F4E8C' },
        teal: { DEFAULT: '#12A594', 600: '#0E8A7C', 50: '#E6F6F4' },
        soft: '#EAF2FB',
        canvas: '#F4F6F9',

        // Landing page palette tokens
        background: '#FAFBFD',
        foreground: '#0F172A',
        card: { DEFAULT: '#FFFFFF', foreground: '#0F172A' },
        primary: { DEFAULT: '#0B2545', foreground: '#FFFFFF' },
        secondary: { DEFAULT: '#F0F5FA', foreground: '#0B2545' },
        muted: { DEFAULT: '#F5F7FA', foreground: '#64748B' },
        accent: { DEFAULT: '#E2EEFA', foreground: '#13315C' },
        highlight: { DEFAULT: '#12A594', soft: '#D6EAF8' },
        'highlight-soft': '#D6EAF8',
        'navy-deep': { DEFAULT: '#08172E', foreground: '#F8FAFC' },
        'navy-muted': '#94A3B8',
        border: '#E2E8F0',
        'status-ok': { DEFAULT: '#059669', soft: '#ECFDF5' },
        'status-review': { DEFAULT: '#D97706', soft: '#FFFBEB' },
        'status-failed': { DEFAULT: '#DC2626', soft: '#FEF2F2' },
      },
      fontFamily: {
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
        display: ['"Public Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(11, 37, 69, 0.06), 0 6px 16px -4px rgba(11, 37, 69, 0.08)',
        lift: '0 4px 6px -1px rgba(11, 37, 69, 0.08), 0 20px 25px -5px rgba(11, 37, 69, 0.12)',
        panel: '0 2px 4px rgba(11, 37, 69, 0.06), 0 25px 50px -12px rgba(11, 37, 69, 0.25)',
        button: '0 4px 14px rgba(11, 37, 69, 0.25)',
      }
    }
  },
  plugins: []
}
