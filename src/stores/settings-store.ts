import { create } from "zustand";
import { persist } from "zustand/middleware";

import { storage } from "@/stores/hydration";

export const DAILY_GOALS = [5, 10, 15, 20, 30, 45, 60];
export const YEAR_GOALS = [6, 12, 24, 52];

export interface Look {
    theme: string;
    font: string;
    size: number;
    lineHeight: number;
    margin: number;
    justify: boolean;
}

export const DEFAULT_LOOK: Look = {
    theme: "papel",
    font: "serifa",
    size: 20,
    lineHeight: 1.55,
    margin: 30,
    justify: true,
};

export interface ReminderSetting {
    on: boolean;
    hour: number;
    minute: number;
}

interface SettingsState {
    onboarded: boolean;
    /** Minutes a day. */
    dailyGoal: number;
    /** Books a year. */
    yearGoal: number;
    look: Look;
    /** PDF pages side by side like a book, or one long scroll. */
    pdfPaged: boolean;
    reminder: ReminderSetting;
    setReminder: (change: Partial<ReminderSetting>) => void;
    finishOnboarding: (dailyGoal: number, yearGoal: number) => void;
    update: (change: Partial<Pick<SettingsState, "dailyGoal" | "yearGoal" | "pdfPaged" | "onboarded">>) => void;
    setLook: (change: Partial<Look>) => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            onboarded: false,
            dailyGoal: 15,
            yearGoal: 12,
            look: DEFAULT_LOOK,
            pdfPaged: true,
            reminder: { on: false, hour: 21, minute: 0 },
            setReminder: (change) => set(({ reminder }) => ({ reminder: { ...reminder, ...change } })),
            finishOnboarding: (dailyGoal, yearGoal) => set({ onboarded: true, dailyGoal, yearGoal }),
            update: (change) => set(change),
            setLook: (change) => set(({ look }) => ({ look: { ...look, ...change } })),
        }),
        { name: "jesse-settings", storage: storage() }
    )
);
