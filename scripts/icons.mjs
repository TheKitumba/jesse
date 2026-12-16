// Draws the app icon, the Android adaptive layers, the splash mark and the favicon. Run `pnpm icons`, then prebuild.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { Resvg } from "@resvg/resvg-js";

import { createRequire } from "node:module";

const colors = createRequire(import.meta.url)("../src/theme/colors.js");
const out = join(import.meta.dirname, "../assets/images");

// An open book: two pages curving from the spine, and a bookmark ribbon.
const book = (fill, ribbon) => `
<g>
  <path d="M512 330 C 430 270 300 250 190 268 L 190 700 C 300 684 430 702 512 760 Z" fill="${fill}"/>
  <path d="M512 330 C 594 270 724 250 834 268 L 834 700 C 724 684 594 702 512 760 Z" fill="${fill}" opacity="0.86"/>
  <path d="M640 282 L 640 470 L 690 432 L 740 470 L 740 268 C 706 268 672 274 640 282 Z" fill="${ribbon}"/>
</g>`;

const svg = (size, body, bg = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${bg}${body}</svg>`;
const gradient = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F59A62"/><stop offset="1" stop-color="${colors.light.accentText}"/></linearGradient></defs><rect width="1024" height="1024" fill="url(#g)"/>`;
const shrink = (body, scale) => `<g transform="translate(${512 - 512 * scale} ${512 - 512 * scale}) scale(${scale})">${body}</g>`;

const png = (name, size, content) => {
    writeFileSync(join(out, name), new Resvg(svg(size, content.body, content.bg)).render().asPng());
};

png("icon.png", 1024, { bg: gradient, body: shrink(book("#FFFFFF", colors.light.ink), 0.92) });
png("android-icon-background.png", 1024, { bg: gradient, body: "" });
png("android-icon-foreground.png", 1024, { body: shrink(book("#FFFFFF", colors.light.ink), 0.62) });
png("android-icon-monochrome.png", 1024, { body: shrink(book("#FFFFFF", "#FFFFFF"), 0.62) });
png("splash-icon.png", 512, { body: book(colors.light.accent, colors.light.ink) });
png("splash-icon-dark.png", 512, { body: book(colors.dark.accent, colors.dark.ink) });
// Android draws the status-bar icon from the alpha only: white on transparent.
png("notification-icon.png", 96, { body: shrink(book("#FFFFFF", "#FFFFFF"), 1) });
png("favicon.png", 96, { bg: gradient, body: shrink(book("#FFFFFF", colors.light.ink), 0.95) });
console.log("ícones feitos");
