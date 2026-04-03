/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#09090b",
        foreground: "#fafafa",
        primary: {
          DEFAULT: "#8b5cf6", // Violet 500
          hover: "#7c3aed",
        },
        secondary: {
          DEFAULT: "#2dd4bf", // Teal 400
          hover: "#14b8a6",
        },
        card: "#18181b", // Zinc 900
        danger: "#ef4444",
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: 1, boxShadow: '0 0 15px rgba(139, 92, 246, 0.5)' },
          '50%': { opacity: .7, boxShadow: '0 0 30px rgba(139, 92, 246, 0.8)' },
        }
      }
    },
  },
  plugins: [],
}
