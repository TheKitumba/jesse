import { addDays, dayNumber } from "@/engine/day";

export interface Streak {
    /** Days in a row with the daily goal met. */
    count: number;
    best: number;
    lastDay: string | null;
    /** Bookmarks: each one keeps the streak alive through one missed day. */
    marks: number;
    /** Missed days a bookmark covered. */
    saved: string[];
}

export const MAX_MARKS = 3;
/** A bookmark is earned every this many days in a row. */
export const MARK_EVERY = 5;

export const NEW_STREAK: Streak = { count: 0, best: 0, lastDay: null, marks: 2, saved: [] };

const missedBetween = (last: string, today: string) => Math.max(0, dayNumber(today) - dayNumber(last) - 1);

/** The streak after meeting the goal on `today`. Missed days use bookmarks first; without enough, it restarts at 1. */
export function feed(streak: Streak, today: string): Streak {
    if (streak.lastDay === today) return streak;
    const { lastDay } = streak;
    const missed = lastDay ? missedBetween(lastDay, today) : 0;
    const alive = lastDay !== null && missed <= streak.marks;
    const count = alive ? streak.count + 1 : 1;
    const used = alive ? missed : 0;
    const earned = count % MARK_EVERY === 0 ? 1 : 0;
    const covered = alive && lastDay ? Array.from({ length: missed }, (_, i) => addDays(lastDay, i + 1)) : [];
    return {
        count,
        best: Math.max(streak.best, count),
        lastDay: today,
        marks: Math.min(MAX_MARKS, streak.marks - used + earned),
        saved: [...streak.saved, ...covered].slice(-30),
    };
}

/** Days to show on `today`, before reading: 0 once the streak can't be saved any more. */
export function liveCount(streak: Streak, today: string): number {
    if (!streak.lastDay) return 0;
    return missedBetween(streak.lastDay, today) <= streak.marks ? streak.count : 0;
}
