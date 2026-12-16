/** Local calendar day, e.g. "2026-12-11". */
export function dayKey(date = new Date()): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Days since the epoch for a day key, so days can be subtracted whatever the clock changes. */
export function dayNumber(key: string): number {
    const [y, m, d] = key.split("-").map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function addDays(key: string, days: number): string {
    return new Date((dayNumber(key) + days) * 86_400_000).toISOString().slice(0, 10);
}

/** Monday to Sunday of the week `key` is in. */
export function weekOf(key: string): string[] {
    const weekday = new Date(dayNumber(key) * 86_400_000).getUTCDay();
    const monday = addDays(key, -((weekday + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
