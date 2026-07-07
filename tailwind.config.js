/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Adding your custom biophilic palette
        'forest-green': '#1b4332',
        'sage-green': '#40916c',
        'champagne-gold': '#d4af37',
        'soft-cream': '#f9f9f6',
      }
    },
  },
  plugins: [],
}