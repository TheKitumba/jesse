import { addDays, dayKey } from "@/engine/day";

export interface ReminderMoment {
    /** Days in a row so far, alive today. */
    streak: number;
    goalMetToday: boolean;
    dailyGoal: number;
    /** Minutes still missing today; the goal when nothing was read. */
    minutesLeft?: number;
    /** The book being read, to name it. */
    book?: { title: string; progress: number };
    hour: number;
    minute: number;
    now: Date;
}

export interface Reminder {
    at: Date;
    title: string;
    body: string;
}

export const REMINDER_TIMES = [
    { hour: 7, minute: 30 },
    { hour: 12, minute: 30 },
    { hour: 19, minute: 0 },
    { hour: 21, minute: 0 },
    { hour: 22, minute: 30 },
];

export const clock = (hour: number, minute: number) =>
    `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;

const at = (key: string, hour: number, minute: number) => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d, hour, minute, 0, 0);
};

/**
 * The reminders of the coming days, each with its own words. Today's is left out once the goal is met or the time
 * has passed. Days further ahead don't know the streak yet, so they speak of the habit, not of a number.
 */
export function planReminders(
    { streak, goalMetToday, dailyGoal, minutesLeft, book, hour, minute, now }: ReminderMoment,
    days = 7
): Reminder[] {
    const today = dayKey(now);
    const percent = book ? Math.round(book.progress * 100) : 0;
    const where = book
        ? percent > 0
            ? `«${book.title}» está à tua espera, a ${percent}%.`
            : `«${book.title}» está à tua espera.`
        : "O teu livro está onde o deixaste.";
    const left = Math.max(1, Math.min(dailyGoal, Math.ceil(minutesLeft ?? dailyGoal)));
    const reminders: Reminder[] = [];
    for (let i = 0; i < days; i++) {
        const when = at(addDays(today, i), hour, minute);
        if (when <= now) continue;
        if (i === 0 && goalMetToday) continue;
        if (i === 0 && streak > 0) {
            reminders.push({
                at: when,
                title: `🔥 ${streak} ${streak === 1 ? "dia seguido" : "dias seguidos"}`,
                body: `Faltam ${left} min para guardares a sequência. ${where}`,
            });
        } else if (i === 1 && (streak > 0 || goalMetToday)) {
            const next = goalMetToday ? streak + 1 : streak;
            reminders.push({
                at: when,
                title: `🔥 Vai para o dia ${next}`,
                body: `${dailyGoal} minutos e a sequência cresce. ${where}`,
            });
        } else if (i === 0 && left < dailyGoal) {
            reminders.push({ at: when, title: `⏳ Faltam só ${left} min`, body: `Hoje já começaste. ${where}` });
        } else {
            const lines = [
                { title: `📖 ${dailyGoal} minutos para ti`, body: where },
                { title: "🍃 Há folhas por ganhar", body: `Cumpre a meta de hoje e ganha +25 folhas. ${where}` },
                { title: "🎯 As missões de hoje chegaram", body: `Três novas, à tua espera. ${where}` },
            ];
            reminders.push({ at: when, ...lines[i % lines.length] });
        }
    }
    return reminders;
}
