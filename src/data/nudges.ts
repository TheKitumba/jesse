interface Moment {
    hour: number;
    streak: number;
    readToday: boolean;
    goalDone: boolean;
    left: number;
    hasBooks: boolean;
}

/** One line on the home screen that nudges toward the next page. */
export function nudge({ hour, streak, readToday, goalDone, left, hasBooks }: Moment): string {
    if (!hasBooks) return "Junta o teu primeiro livro. Um PDF ou um EPUB, como quiseres.";
    if (goalDone && streak > 1) return `${streak} dias seguidos. Amanhã, mais um?`;
    if (goalDone) return "Meta cumprida. Cada página a mais é lucro.";
    if (streak > 0 && hour >= 20) return `Faltam ${left} min para guardares os teus ${streak} dias.`;
    if (readToday) return `Só mais ${left} min e a meta fica feita.`;
    if (hour < 12) return "Bom dia. Umas páginas antes de tudo o resto?";
    if (hour < 19) return "Uma pausa com um livro vale mais que o telemóvel.";
    return "Lê um bocadinho antes de dormir. Dormes melhor.";
}
