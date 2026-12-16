import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { wonBadges } from "@/data/badges";
import { levelFor } from "@/engine/levels";
import { IDLE_MS, MIN_PAGE_MS } from "@/engine/rewards";
import { factsNow } from "@/hooks/use-facts";
import { useLibraryStore } from "@/stores/library-store";
import { type Outcome } from "@/stores/moment-store";
import { todayOf, useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";

/** Saved to the stores this often, so the goal ring moves while reading. */
const FLUSH_EVERY = 5;

/**
 * Counts reading time while the book is on screen, the app is in front and the reader touched it in the last
 * few minutes. Pages count only going forward, and only when the page stayed long enough to be read.
 */
export function useReadingSession(bookId: string, kind: string) {
    const [goalReached, setGoalReached] = useState(false);
    const lastTouch = useRef(0);
    const lastPage = useRef(0);
    const furthest = useRef<string | null>(null);
    const pending = useRef({ seconds: 0, pages: 0 });
    const session = useRef({ seconds: 0, pages: 0 });
    const before = useRef<{ leaves: number; badges: string[]; goalMet: boolean } | null>(null);
    const active = useRef(AppState.currentState === "active");

    const flush = useCallback(() => {
        const { seconds, pages } = pending.current;
        if (!seconds && !pages) return;
        pending.current = { seconds: 0, pages: 0 };
        useLibraryStore.getState().spend(bookId, seconds, pages);
        const reached = useReadingStore.getState().read({
            bookId,
            seconds,
            pages,
            session: session.current.seconds,
            goalMinutes: useSettingsStore.getState().dailyGoal,
        });
        if (reached) setGoalReached(true);
    }, [bookId]);

    useEffect(() => {
        lastTouch.current = Date.now();
        lastPage.current = Date.now();
        const reading = useReadingStore.getState();
        before.current = {
            leaves: reading.leaves,
            badges: wonBadges(factsNow()),
            goalMet: todayOf(reading.today).goalMet,
        };
        reading.start(bookId, kind);
        useLibraryStore.getState().open(bookId);

        const timer = setInterval(() => {
            if (!active.current || Date.now() - lastTouch.current > IDLE_MS) return;
            pending.current.seconds += 1;
            session.current.seconds += 1;
            if (pending.current.seconds >= FLUSH_EVERY) flush();
        }, 1000);
        const listener = AppState.addEventListener("change", (status) => {
            active.current = status === "active";
            if (!active.current) flush();
            else lastTouch.current = Date.now();
        });
        return () => {
            clearInterval(timer);
            listener.remove();
        };
    }, [bookId, kind, flush]);

    /** Any touch on the page keeps the session alive. */
    const touch = useCallback(() => {
        lastTouch.current = Date.now();
    }, []);

    /** A page shown. `key` orders pages ("0003-0012" = chapter 3, page 12). */
    const page = useCallback((key: string) => {
        const now = Date.now();
        lastTouch.current = now;
        if (furthest.current === null) {
            furthest.current = key;
            lastPage.current = now;
            return;
        }
        if (key > furthest.current) {
            if (now - lastPage.current >= MIN_PAGE_MS) {
                pending.current.pages += 1;
                session.current.pages += 1;
            }
            furthest.current = key;
        }
        lastPage.current = now;
    }, []);

    /** Saves what's left and sums up the session. */
    const end = useCallback(
        (finishedBook: boolean): Outcome => {
            flush();
            const reading = useReadingStore.getState();
            const start = before.current ?? { leaves: reading.leaves, badges: [], goalMet: false };
            const levelBefore = levelFor(start.leaves);
            const levelNow = levelFor(reading.leaves);
            const badges = wonBadges(factsNow()).filter((id) => !start.badges.includes(id));
            const today = todayOf(reading.today);
            return {
                bookId,
                seconds: session.current.seconds,
                pages: session.current.pages,
                leaves: reading.leaves - start.leaves,
                goalReached: today.goalMet && !start.goalMet,
                goalDone: today.goalMet,
                streak: reading.streak.count,
                finishedBook,
                levelUp: levelNow.index > levelBefore.index ? levelNow.name : null,
                badges,
            };
        },
        [bookId, flush]
    );

    return { touch, page, end, goalReached, dismissGoal: () => setGoalReached(false) };
}
