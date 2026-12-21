/* =========================================================================
   CONQUERING BDS — Shared Tailwind configuration
   Loaded on every page directly AFTER the Tailwind CDN <script>.
   One place to change fonts, brand colours, radii and shadows site-wide.
   ========================================================================= */
tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        // UI + headings
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // Wordmark only
        brand: ['Cinzel', 'Georgia', 'serif'],
        // Small labels / counters (tabular figures are applied in theme.css)
        mono: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        obsidian: '#F7F4EC',
        midnight: '#F3ECE0',
        navyink: '#0F1C36',
        gold: { 300: '#9A6B12', 400: '#B5831D', 500: '#C8962E', 600: '#7C5308' },
        clinical: { 300: '#045A8D', 400: '#0284C7', 500: '#0E7490' }
      },
      // Tighter, more business-like corner radii than Tailwind's defaults
      borderRadius: {
        xl: '0.625rem',
        '2xl': '0.875rem',
        '3xl': '1rem'
      },
      // Quieter, navy-tinted elevation scale
      boxShadow: {
        sm: '0 1px 2px 0 rgba(15, 28, 54, 0.05)',
        DEFAULT: '0 1px 3px 0 rgba(15, 28, 54, 0.08), 0 1px 2px -1px rgba(15, 28, 54, 0.06)',
        md: '0 4px 10px -2px rgba(15, 28, 54, 0.08), 0 2px 4px -2px rgba(15, 28, 54, 0.05)',
        lg: '0 12px 28px -8px rgba(15, 28, 54, 0.14), 0 4px 8px -4px rgba(15, 28, 54, 0.06)',
        xl: '0 20px 40px -12px rgba(15, 28, 54, 0.18)',
        '2xl': '0 24px 56px -16px rgba(15, 28, 54, 0.28)'
      }
    }
  }
};
