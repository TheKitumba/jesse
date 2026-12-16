/** "45 min", "1 h 05". */
export function duration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
}

export const percent = (value: number) => `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`;

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** A file name made readable: "o_primo-basilio (1).epub" → "O primo basilio". */
export function titleFromFileName(name: string): string {
    const base = name
        .replace(/\.(pdf|epub)$/i, "")
        .replace(/\s*\(\d+\)$/, "")
        .replace(/[_.-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    return base ? base[0].toUpperCase() + base.slice(1) : "Sem título";
}
