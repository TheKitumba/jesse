// Draws every emoji used in src as an image in assets/emoji, so they look the same on every phone, even on those
// whose system doesn't have them. Run `pnpm emojis` after using a new emoji.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { Resvg } from "@resvg/resvg-js";

const root = join(import.meta.dirname, "..");
const svgs = dirname(createRequire(import.meta.url).resolve("@twemoji/svg/package.json"));
const out = join(root, "assets/emoji");
const map = join(root, "src/components/icon/emoji-map.ts");
const SIZE = 240;

const used = new Set();
for (const file of readdirSync(join(root, "src"), { recursive: true })) {
    const path = join(root, "src", file);
    if (!/\.tsx?$/.test(file) || path === map) continue;
    for (const [emoji] of readFileSync(path, "utf8").matchAll(/\p{RGI_Emoji}/gv)) used.add(emoji);
}

const fileName = (emoji) => {
    const text = emoji.includes("‍") ? emoji : emoji.replaceAll("️", "");
    return [...text].map((char) => char.codePointAt(0).toString(16)).join("-");
};

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const lines = [];
// Longest first: a person with a skin tone must be found before the person.
for (const emoji of [...used].sort((a, b) => b.length - a.length || (a < b ? -1 : 1))) {
    const name = fileName(emoji);
    let svg;
    try {
        svg = readFileSync(join(svgs, `${name}.svg`));
    } catch {
        console.warn(`Sem desenho: ${emoji} (${name})`);
        continue;
    }
    writeFileSync(join(out, `${name}.png`), new Resvg(svg, { fitTo: { mode: "width", value: SIZE } }).render().asPng());
    lines.push(`    "${emoji}": require("../../../assets/emoji/${name}.png"),`);
}
writeFileSync(
    map,
    `// Made by scripts/emojis.mjs. Don't edit.\nimport type { ImageSourcePropType } from "react-native";\n\nexport const EMOJIS: Record<string, ImageSourcePropType> = {\n${lines.join("\n")}\n};\n`
);
console.log(`${lines.length} emojis`);
