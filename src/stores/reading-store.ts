import { create } from "zustand";
import { persist } from "zustand/middleware";

import { dayKey } from "@/engine/day";
import { missionsOf, newToday, type Today } from "@/engine/missions";
import { EARLY_HOUR, LEAVES, NIGHT_HOUR } from "@/engine/rewards";
import { feed, NEW_STREAK, type Streak } from "@/engine/streak";
import { PAGE_THEMES } from "@/theme/reader";
import { storage } from "@/stores/hydration";

interface Totals {
    seconds: number;
    pages: number;
    sessions: number;
    longest: number;
    night: number;
    early: number;
}

export interface Tick {
    bookId: string;
    seconds: number;
    pages: number;
    /** Seconds in the current session so far. */
    session: number;
    goalMinutes: number;
}

interface ReadingState {
    /** Leaves earned ever: sets the level. */
    leaves: number;
    spent: number;
    /** Seconds not yet paid in leaves. */
    carry: number;
    streak: Streak;
    today: Today;
    /** Seconds read by day. */
    days: Record<string, number>;
    /** Days the goal was met. */
    met: Record<string, true>;
    totals: Totals;
    /** Finished books by day. */
    finished: { id: string; day: string }[];
    formats: string[];
    themes: string[];
    seenBadges: string[];
    start: (bookId: string, kind: string) => void;
    /** Adds reading time; true when it just met the day's goal. */
    read: (tick: Tick) => boolean;
    finishBook: (bookId: string) => void;
    claim: (missionId: string) => void;
    buy: (themeId: string) => boolean;
    see: (badges: string[]) => void;
    reset: () => void;
}

const START = {
    leaves: 0,
    spent: 0,
    carry: 0,
    streak: NEW_STREAK,
    today: newToday("2000-01-01"),
    days: {} as Record<string, number>,
    met: {} as Record<string, true>,
    totals: { seconds: 0, pages: 0, sessions: 0, longest: 0, night: 0, early: 0 },
    finished: [] as { id: string; day: string }[],
    formats: [] as string[],
    themes: PAGE_THEMES.filter((theme) => !theme.cost).map((theme) => theme.id),
    seenBadges: [] as string[],
};

/** Today's counters, from zero if the saved ones are from another day. */
export const todayOf = (today: Today, day = dayKey()): Today => (today.day === day ? today : newToday(day));

export const useReadingStore = create<ReadingState>()(
    persist(
        (set, get) => ({
            ...START,
            start: (bookId, kind) => {
                const state = get();
                const today = todayOf(state.today);
                const hour = new Date().getHours();
                set({
                    today: {
                        ...today,
                        sessions: today.sessions + 1,
                        books: today.books.includes(bookId) ? today.books : [...today.books, bookId],
                    },
                    formats: state.formats.includes(kind) ? state.formats : [...state.formats, kind],
                    totals: {
                        ...state.totals,
                        sessions: state.totals.sessions + 1,
                        night: state.totals.night + (hour >= NIGHT_HOUR ? 1 : 0),
                        early: state.totals.early + (hour < EARLY_HOUR && hour >= 4 ? 1 : 0),
                    },
                });
            },
            read: ({ seconds, pages, session, goalMinutes }) => {
                const state = get();
                const day = dayKey();
                const today = todayOf(state.today, day);
                const carried = state.carry + seconds;
                const minutes = Math.floor(carried / 60);
                const total = today.seconds + seconds;
                const reached = !today.goalMet && total >= goalMinutes * 60;
                const leaves = minutes * LEAVES.perMinute + pages * LEAVES.perPage + (reached ? LEAVES.goal : 0);
                set({
                    leaves: state.leaves + leaves,
                    carry: carried % 60,
                    streak: reached ? feed(state.streak, day) : state.streak,
                    met: reached ? { ...state.met, [day]: true } : state.met,
                    days: { ...state.days, [day]: (state.days[day] ?? 0) + seconds },
                    today: {
                        ...today,
                        seconds: total,
                        pages: today.pages + pages,
                        longest: Math.max(today.longest, session),
                        goalMet: today.goalMet || reached,
                        leaves: today.leaves + leaves,
                    },
                    totals: {
                        ...state.totals,
                        seconds: state.totals.seconds + seconds,
                        pages: state.totals.pages + pages,
                        longest: Math.max(state.totals.longest, session),
                    },
                });
                return reached;
            },
            finishBook: (bookId) => {
                const state = get();
                if (state.finished.some((item) => item.id === bookId)) return;
                const today = todayOf(state.today);
                set({
                    leaves: state.leaves + LEAVES.book,
                    finished: [...state.finished, { id: bookId, day: dayKey() }],
                    today: { ...today, leaves: today.leaves + LEAVES.book },
                });
            },
            claim: (missionId) => {
                const state = get();
                const day = dayKey();
                const today = todayOf(state.today, day);
                const mission = missionsOf(day).find((item) => item.id === missionId);
                if (!mission || today.claimed.includes(missionId) || mission.value(today) < mission.target) return;
                set({
                    leaves: state.leaves + LEAVES.mission,
                    today: { ...today, leaves: today.leaves + LEAVES.mission, claimed: [...today.claimed, missionId] },
                });
            },
            buy: (themeId) => {
                const state = get();
                const theme = PAGE_THEMES.find((item) => item.id === themeId);
                if (!theme || state.themes.includes(themeId) || state.leaves - state.spent < theme.cost) return false;
                set({ spent: state.spent + theme.cost, themes: [...state.themes, themeId] });
                return true;
            },
            see: (badges) => set(({ seenBadges }) => ({ seenBadges: [...new Set([...seenBadges, ...badges])] })),
            reset: () => set(START),
        }),
        { name: "jesse-reading", storage: storage() }
    )
);
