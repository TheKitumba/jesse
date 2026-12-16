export interface Facts {
    seconds: number;
    pages: number;
    books: number;
    best: number;
    longest: number;
    night: number;
    early: number;
    formats: string[];
    library: number;
    themes: number;
    yearBooks: number;
    yearGoal: number;
}

export interface Badge {
    id: string;
    title: string;
    how: string;
    emoji: string;
    target: number;
    value: (facts: Facts) => number;
}

const hours = (f: Facts) => Math.floor(f.seconds / 3600);

export const BADGES: Badge[] = [
    {
        id: "pagina1",
        title: "Primeira página",
        how: "Vira a primeira página",
        emoji: "🌱",
        target: 1,
        value: (f) => f.pages,
    },
    { id: "livro1", title: "Fim!", how: "Acaba o primeiro livro", emoji: "🏁", target: 1, value: (f) => f.books },
    { id: "livro5", title: "Estante a crescer", how: "Acaba 5 livros", emoji: "📚", target: 5, value: (f) => f.books },
    { id: "livro25", title: "Biblioteca viva", how: "Acaba 25 livros", emoji: "🏛️", target: 25, value: (f) => f.books },
    { id: "seq3", title: "Faísca", how: "Cumpre a meta 3 dias seguidos", emoji: "✨", target: 3, value: (f) => f.best },
    { id: "seq7", title: "Semana em chamas", how: "7 dias seguidos", emoji: "🔥", target: 7, value: (f) => f.best },
    { id: "seq30", title: "Hábito de ferro", how: "30 dias seguidos", emoji: "🛡️", target: 30, value: (f) => f.best },
    { id: "seq100", title: "Centenário", how: "100 dias seguidos", emoji: "💯", target: 100, value: (f) => f.best },
    { id: "pag1000", title: "Mil páginas", how: "Vira 1000 páginas", emoji: "📜", target: 1000, value: (f) => f.pages },
    { id: "horas10", title: "Dez horas", how: "Lê 10 horas ao todo", emoji: "⏳", target: 10, value: hours },
    {
        id: "maratona",
        title: "Maratona",
        how: "Lê 60 minutos de uma vez",
        emoji: "🏃🏾",
        target: 60,
        value: (f) => Math.floor(f.longest / 60),
    },
    { id: "coruja", title: "Coruja", how: "Lê depois das 23h", emoji: "🦉", target: 1, value: (f) => f.night },
    { id: "madrugador", title: "Madrugador", how: "Lê antes das 7h", emoji: "🌅", target: 1, value: (f) => f.early },
    {
        id: "formatos",
        title: "Dois mundos",
        how: "Lê um PDF e um EPUB",
        emoji: "🔀",
        target: 2,
        value: (f) => f.formats.length,
    },
    { id: "colecao", title: "Colecionador", how: "Junta 10 livros", emoji: "🗃️", target: 10, value: (f) => f.library },
    { id: "estilo", title: "Com estilo", how: "Abre um tema novo", emoji: "🎨", target: 1, value: (f) => f.themes },
    {
        id: "ano",
        title: "Desafio do ano",
        how: "Cumpre a meta de livros do ano",
        emoji: "🏆",
        target: 1,
        value: (f) => (f.yearGoal > 0 && f.yearBooks >= f.yearGoal ? 1 : 0),
    },
];

export const wonBadges = (facts: Facts) =>
    BADGES.filter((badge) => badge.value(facts) >= badge.target).map((b) => b.id);
