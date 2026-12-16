import { colorScheme } from "nativewind";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { storage } from "@/stores/hydration";

export type Appearance = "system" | "light" | "dark";

interface AppearanceState {
    /** "system" follows the phone's light / dark setting. */
    appearance: Appearance;
    setAppearance: (appearance: Appearance) => void;
}

/** Light / dark choice, remembered between launches. */
export const useAppearanceStore = create<AppearanceState>()(
    persist(
        (set) => ({
            appearance: "system",
            setAppearance: (appearance) => {
                colorScheme.set(appearance);
                set({ appearance });
            },
        }),
        {
            name: "jesse-appearance",
            storage: storage(),
            onRehydrateStorage: () => (state) => {
                if (state) colorScheme.set(state.appearance);
            },
        }
    )
);
