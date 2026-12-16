import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";
import { createJSONStorage } from "zustand/middleware";

/** Where stores are saved. Static web rendering runs without a window, where there's nothing to read. */
const nowhere = { getItem: async () => null, setItem: async () => undefined, removeItem: async () => undefined };
export const storage = () => createJSONStorage(() => (typeof window === "undefined" ? nowhere : AsyncStorage));

interface Persisted {
    persist: { hasHydrated: () => boolean; onFinishHydration: (listener: () => void) => () => void };
}

/** Whether a store has been read back from the phone. */
export function useHydrated(store: Persisted): boolean {
    return useSyncExternalStore(
        (notify) => store.persist.onFinishHydration(notify),
        () => store.persist.hasHydrated(),
        () => false
    );
}
