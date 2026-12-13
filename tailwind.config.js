/** @type {import('tailwindcss').Config} */
// Every UI colour is a token defined in src/index.css (light + dark values).
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: token('page'),
        card: token('card'),
        soft: token('soft'),
        side: token('side'),
        ink: token('ink'),
        'ink-2': token('ink-2'),
        muted: token('muted'),
        line: token('line'),
        'line-strong': token('line-strong'),
        accent: token('accent'),
        warn: token('warn'),
        'warn-ink': token('warn-ink'),
        down: token('down'),
        up: token('up'),
        live: token('live'),
        tip: token('tip'),
        brand: {
          50: '#f0f7ff',
          100: '#e0efff',
          500: '#3b82f6',
          600: '#2563eb'
        }
      },
      borderColor: {
        DEFAULT: token('line')
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 2px rgb(0 0 0 / .04), 0 1px 1px rgb(0 0 0 / .02)',
        pop: '0 12px 32px -8px rgb(0 0 0 / .18), 0 0 0 1px rgb(0 0 0 / .06)'
      },
      borderRadius: {
        xl: '14px'
      }
    }
  },
  plugins: []
}
