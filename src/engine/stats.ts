import { addDays, weekOf } from "@/engine/day";

/** Seconds read on each day of the week `day` is in, Monday first. */
export function week(days: Record<string, number>, day: string) {
    return weekOf(day).map((key) => ({ key, seconds: days[key] ?? 0 }));
}

/** The last `weeks` whole weeks, ending with this one, as columns of 7 days. */
export function heatmap(days: Record<string, number>, day: string, weeks = 17) {
    const monday = weekOf(day)[0];
    return Array.from({ length: weeks }, (_, w) =>
        Array.from({ length: 7 }, (_, d) => {
            const key = addDays(monday, (w - weeks + 1) * 7 + d);
            return { key, seconds: days[key] ?? 0, future: key > day };
        })
    );
}

export const yearOf = (day: string) => day.slice(0, 4);
