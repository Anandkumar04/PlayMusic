/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: '#0f172a', /* Slate 900 */
        darker: '#020617', /* Slate 950 */
        primary: '#8b5cf6', /* Violet 500 */
        primaryLight: '#a78bfa', /* Violet 400 */
        accent: '#ec4899', /* Pink 500 */
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
