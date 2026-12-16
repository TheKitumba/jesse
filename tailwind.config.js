// Colours live in src/theme/colors.js; global.css turns them into variables that change with .dark.
const names = Object.keys(require("./src/theme/colors").light);
const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./src/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    darkMode: "class",
    theme: {
        extend: {
            fontFamily: {
                sans: ["Geist_400Regular", "sans-serif"],
                medium: ["Geist_500Medium"],
                semibold: ["Geist_600SemiBold"],
                bold: ["Geist_700Bold"],
                black: ["Geist_800ExtraBold"],
            },
            fontSize: {
                xs: ["12px", { lineHeight: "16px" }],
                sm: ["14px", { lineHeight: "19px" }],
                base: ["16px", { lineHeight: "22px" }],
                lg: ["18px", { lineHeight: "24px" }],
                xl: ["21px", { lineHeight: "27px" }],
                "2xl": ["26px", { lineHeight: "32px" }],
                "3xl": ["32px", { lineHeight: "38px" }],
                "4xl": ["42px", { lineHeight: "48px" }],
                "5xl": ["56px", { lineHeight: "62px" }],
                "6xl": ["68px", { lineHeight: "74px" }],
            },
            borderRadius: { card: "26px" },
            colors: Object.fromEntries(names.map((name) => [kebab(name), `var(--${kebab(name)})`])),
        },
    },
    plugins: [],
};
