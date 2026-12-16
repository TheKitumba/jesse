import { useRouter } from "expo-router";
import { useEffect } from "react";
import { AppState } from "react-native";

import { planReminders } from "@/engine/reminders";
import { liveCount } from "@/engine/streak";
import { useToday } from "@/hooks/use-today";
import { cancelReminders, onReminderOpened, scheduleReminders } from "@/lib/reminders";
import { reading, useLibraryStore } from "@/stores/library-store";
import { todayOf, useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";

/** The reminders the app would send now. */
export function currentReminders(now = new Date()) {
    const { reminder, dailyGoal } = useSettingsStore.getState();
    const progress = useReadingStore.getState();
    const books = useLibraryStore.getState().books;
    const book = reading(books)[0] ?? Object.values(books).sort((a, b) => b.addedAt - a.addedAt)[0];
    const today = todayOf(progress.today);
    const plan = planReminders({
        streak: liveCount(progress.streak, today.day),
        goalMetToday: today.goalMet,
        dailyGoal,
        minutesLeft: dailyGoal - today.seconds / 60,
        book: book ? { title: book.title, progress: book.progress } : undefined,
        hour: reminder.hour,
        minute: reminder.minute,
        now,
    });
    return { plan, bookId: book?.id };
}

/**
 * Keeps the scheduled reminders true to what happened: today's goes away the moment the goal is met, and the words
 * follow the streak and the book. Also opens the book when a reminder is tapped.
 */
export function useReminders() {
    const router = useRouter();
    const day = useToday();
    const reminder = useSettingsStore((state) => state.reminder);
    const dailyGoal = useSettingsStore((state) => state.dailyGoal);
    const goalMet = useReadingStore((state) => todayOf(state.today, day).goalMet);
    const streak = useReadingStore((state) => state.streak.count);
    const book = useLibraryStore((state) => reading(state.books)[0]?.id);

    useEffect(() => {
        if (!reminder.on) return void cancelReminders();
        const { plan, bookId } = currentReminders();
        void scheduleReminders(plan, bookId);
    }, [reminder.on, reminder.hour, reminder.minute, dailyGoal, goalMet, streak, book, day]);

    useEffect(() => {
        const listener = AppState.addEventListener("change", (status) => {
            // Back in front: a new day may have begun. Leaving: today's reading changes what is left.
            if (status === "inactive" || !useSettingsStore.getState().reminder.on) return;
            const { plan, bookId } = currentReminders();
            void scheduleReminders(plan, bookId);
        });
        return () => listener.remove();
    }, []);

    useEffect(
        () =>
            onReminderOpened((bookId) => {
                // A tap can launch the app: give the navigator a moment to be there.
                if (bookId && useLibraryStore.getState().books[bookId])
                    setTimeout(() => router.push({ pathname: "/ler/[id]", params: { id: bookId } }), 400);
            }),
        [router]
    );
}
