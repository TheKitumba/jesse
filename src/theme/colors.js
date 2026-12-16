// Every colour of the app, by the role it plays. CommonJS so tailwind.config.js and scripts can read it too.
// global.css repeats these values as CSS variables: change both.
const light = {
    page: "#FFFFFF",
    ink: "#111111",
    onInk: "#FFFFFF",
    card: "#F4F4F5",
    raised: "#FFFFFF",
    sub: "#4B4B50",
    mute: "#77777D",
    line: "#E3E3E6",
    track: "#E9E9EC",
    accent: "#EE7736",
    accentText: "#B4480F",
    accentSoft: "#FDEBE0",
    ok: "#1F8A4C",
    okSoft: "#E1F4E8",
    bad: "#C9382A",
    badSoft: "#FCE7E4",
};

const dark = {
    page: "#0D0D0E",
    ink: "#F6F6F6",
    onInk: "#111111",
    card: "#1A1A1C",
    raised: "#2A2A2D",
    sub: "#C0C0C5",
    mute: "#97979D",
    line: "#37373B",
    track: "#2C2C2F",
    accent: "#F08549",
    accentText: "#F7A477",
    accentSoft: "#3A2417",
    ok: "#55CB86",
    okSoft: "#15301F",
    bad: "#F4796C",
    badSoft: "#3B1B18",
};

module.exports = { light, dark };
