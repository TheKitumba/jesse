import { type Facts } from "@/data/badges";
import { yearOf } from "@/engine/stats";
import { dayKey } from "@/engine/day";
import { useLibraryStore } from "@/stores/library-store";
import { useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";
import { PAGE_THEMES } from "@/theme/reader";

type Snapshot = {
    reading: ReturnType<typeof useReadingStore.getState>;
    books: number;
    yearGoal: number;
};

export function factsOf({ reading, books, yearGoal }: Snapshot): Facts {
    const year = yearOf(dayKey());
    return {
        seconds: reading.totals.seconds,
        pages: reading.totals.pages,
        books: reading.finished.length,
        best: reading.streak.best,
        longest: reading.totals.longest,
        night: reading.totals.night,
        early: reading.totals.early,
        formats: reading.formats,
        library: books,
        themes: reading.themes.filter((id) => (PAGE_THEMES.find((theme) => theme.id === id)?.cost ?? 0) > 0).length,
        yearBooks: reading.finished.filter((item) => yearOf(item.day) === year).length,
        yearGoal,
    };
}

/** The same facts, read now, outside React. */
export const factsNow = () =>
    factsOf({
        reading: useReadingStore.getState(),
        books: Object.keys(useLibraryStore.getState().books).length,
        yearGoal: useSettingsStore.getState().yearGoal,
    });

/** What the badges are measured on. */
export function useFacts(): Facts {
    const reading = useReadingStore();
    const books = useLibraryStore((state) => Object.keys(state.books).length);
    const yearGoal = useSettingsStore((state) => state.yearGoal);
    return factsOf({ reading, books, yearGoal });
}
