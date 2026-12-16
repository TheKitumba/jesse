export interface Level {
    xp: number;
    name: string;
    emoji: string;
}

/** Levels by leaves earned ever. Spending leaves on themes never lowers the level. */
export const LEVELS: Level[] = [
    { xp: 0, name: "Folha em branco", emoji: "📄" },
    { xp: 100, name: "Primeiras linhas", emoji: "✏️" },
    { xp: 300, name: "Leitor curioso", emoji: "🔍" },
    { xp: 700, name: "Virador de páginas", emoji: "📖" },
    { xp: 1500, name: "Rato de biblioteca", emoji: "🐭" },
    { xp: 3000, name: "Devorador de livros", emoji: "📚" },
    { xp: 6000, name: "Sábio das estantes", emoji: "🦉" },
    { xp: 12000, name: "Lenda da leitura", emoji: "🏛️" },
    { xp: 25000, name: "Guardião das histórias", emoji: "👑" },
];

export function levelFor(xp: number) {
    let index = 0;
    for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].xp) index = i;
    const level = LEVELS[index];
    const next = LEVELS[index + 1] ?? null;
    const progress = next ? (xp - level.xp) / (next.xp - level.xp) : 1;
    return { ...level, index, number: index + 1, next, progress };
}
