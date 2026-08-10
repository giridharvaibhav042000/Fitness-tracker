/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg:        '#0f0f0f',
        surface:   '#1a1a1a',
        card:      '#222222',
        'card-elevated': '#282828',
        border:    '#2a2a2a',
        primary:   '#f97316',
        accent:    '#facc15',
        text:      '#f5f5f5',
        soft:      '#a1a1aa',
        muted:     '#52525b',
        // Mirrors STATUS.bad in src/theme/tokens.ts — that file is the origin.
        danger:    '#e06666',
        protein:   '#3987e5',
        carbs:     '#199e70',
        fats:      '#c98500',
        weight:    '#d95926',
      },
      fontFamily: {
        display: ['Oxanium_700Bold'],
        mono:    ['SpaceMono_400Regular'],
        body:    ['DMSans_400Regular'],
      },
    },
  },
}
