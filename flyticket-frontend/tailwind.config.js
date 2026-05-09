/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/components/**/*.{js,vue,ts}",
    "./app/layouts/**/*.vue",
    "./app/pages/**/*.vue",
    "./app/plugins/**/*.{js,ts}",
    "./app/app.vue",
    "./app/error.vue"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1E3A8A', // Deep trustworthy blue
          red: '#E11D48', // Vibrant action red
          blueLight: '#3B82F6', // Lighter blue for hover/accents
          redLight: '#F43F5E', // Lighter red
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
