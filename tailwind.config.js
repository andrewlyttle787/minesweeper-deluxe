/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/views/**/*.njk",
    "./public/**/*.js",
  ],
  theme: {
    extend: {
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 1s ease-in-out',
        'shake': 'shake 0.5s ease-in-out',
        'explode': 'explode 0.3s ease-out forwards',
        'reveal': 'reveal 0.2s ease-out forwards',
        'flag-wave': 'flagWave 0.5s ease-in-out',
        'confetti': 'confetti 1s ease-out forwards',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        explode: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.5)', opacity: '0.5' },
          '100%': { transform: 'scale(2)', opacity: '0' },
        },
        reveal: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        flagWave: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%': { transform: 'rotate(-10deg)' },
          '75%': { transform: 'rotate(10deg)' },
        },
        confetti: {
          '0%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(-100px) rotate(720deg)', opacity: '0' },
        },
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      "light",
      "dark", 
      "cupcake",
      "cyberpunk",
      "retro",
      "valentine",
      "halloween",
      "forest",
      "aqua",
      "luxury",
      "dracula",
      "night",
      "coffee",
      "synthwave",
    ],
    darkTheme: "dark",
    base: true,
    styled: true,
    utils: true,
  },
}
