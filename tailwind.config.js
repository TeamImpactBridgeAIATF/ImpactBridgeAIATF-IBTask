/** @type {import('tailwindcss').Config} */
// IBTask design tokens, taken from the Figma "Colour & semantics", "Typography",
// and "Layout & elevation" boards. Add new tokens here, not as hard-coded hex values in components.
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Action/Primary uses 500. Links, primary icons and focus use 700. Selected surfaces use 50.
        primary: {
          50: '#FFF4ED',
          100: '#FFE4D1',
          200: '#FFC6A3',
          300: '#FFA06B',
          400: '#F57532',
          500: '#D74105',
          600: '#BC3704',
          700: '#9D2E04',
          800: '#7D2606',
          900: '#622006',
          950: '#381003',
          DEFAULT: '#D74105',
        },
        ink: {
          DEFAULT: '#263238',
          secondary: '#546168',
          tertiary: '#66747A',
          disabled: '#9CA3A6',
        },
        inverse: '#FFFFFF',
        link: '#9D2E04',
        canvas: '#F7F4EF',
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#FAF8F5',
          selected: '#FFF4ED',
          disabled: '#F1F2F1',
        },
        line: {
          DEFAULT: '#D6D8D7',
          strong: '#7C8588',
          subtle: '#E7E8E5',
          focus: '#9D2E04',
        },
        accent: {
          sage: '#78A083',
          amber: '#F2C078',
        },
        success: {
          DEFAULT: '#78A083',
          text: '#326444',
          bg: '#EDF6EF',
        },
        error: {
          DEFAULT: '#B42318',
          bg: '#FEF3F2',
        },
        warning: {
          DEFAULT: '#F2C078',
          text: '#854D0E',
          bg: '#FFF7E6',
        },
        info: {
          DEFAULT: '#6250A4',
          bg: '#F3F0FC',
        },
      },
      fontFamily: {
        // Inter for UI copy and form controls (default). Manrope for display and headings.
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['48px', '58px'],
        'display-md': ['40px', '48px'],
        h1: ['32px', '40px'],
        h2: ['28px', '36px'],
        h3: ['24px', '32px'],
        h4: ['20px', '28px'],
        h5: ['18px', '26px'],
        'body-lg': ['18px', '28px'],
        body: ['16px', '24px'],
        'body-sm': ['14px', '22px'],
        label: ['14px', '20px'],
        'label-sm': ['12px', '18px'],
        caption: ['12px', '18px'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },
      boxShadow: {
        // Approximations of the elevation styles. Refine against the Figma elevation board.
        'elevation-sm': '0 1px 2px rgba(38, 50, 56, 0.06)',
        'elevation-md': '0 4px 12px rgba(38, 50, 56, 0.08)',
        'elevation-modal': '0 16px 40px rgba(38, 50, 56, 0.16)',
      },
    },
  },
  plugins: [],
}
