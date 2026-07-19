/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      boxShadow: {
        phone: "0 18px 70px rgba(20, 24, 33, 0.16)"
      }
    }
  },
  plugins: []
};
