import { dayNumber } from "@/engine/day";

/** What was read today; starts from zero every day. */
export interface Today {
    day: string;
    seconds: number;
    pages: number;
    sessions: number;
    /** Longest single session, in seconds. */
    longest: number;
    books: string[];
    goalMet: boolean;
    leaves: number;
    claimed: string[];
}

export const newToday = (day: string): Today => ({
    day,
    seconds: 0,
    pages: 0,
    sessions: 0,
    longest: 0,
    books: [],
    goalMet: false,
    leaves: 0,
    claimed: [],
});

export interface Mission {
    id: string;
    title: string;
    emoji: string;
    target: number;
    value: (today: Today) => number;
}

const minutes = (today: Today) => Math.floor(today.seconds / 60);

const EVERY_DAY: Mission = {
    id: "meta",
    title: "Cumpre a meta de hoje",
    emoji: "🎯",
    target: 1,
    value: (t) => (t.goalMet ? 1 : 0),
};

const SECOND: Mission[] = [
    { id: "paginas25", title: "Vira 25 páginas", emoji: "📄", target: 25, value: (t) => t.pages },
    { id: "duas", title: "Lê em 2 momentos do dia", emoji: "☀️", target: 2, value: (t) => t.sessions },
    {
        id: "seguidos",
        title: "Lê 15 minutos seguidos",
        emoji: "⏱️",
        target: 15,
        value: (t) => Math.floor(t.longest / 60),
    },
];

const THIRD: Mission[] = [
    { id: "meia-hora", title: "Lê 30 minutos", emoji: "🔥", target: 30, value: minutes },
    { id: "livros2", title: "Pega em 2 livros diferentes", emoji: "📚", target: 2, value: (t) => t.books.length },
    { id: "paginas50", title: "Vira 50 páginas", emoji: "🚀", target: 50, value: (t) => t.pages },
];

/** The three missions of a day: the same all day, different the next. */
export function missionsOf(day: string): Mission[] {
    const n = dayNumber(day);
    return [EVERY_DAY, SECOND[n % SECOND.length], THIRD[(n >> 1) % THIRD.length]];
}
