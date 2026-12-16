import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Breathing room between the status bar (or notch/Dynamic Island) and a screen's first element. */
export const SCREEN_TOP_SPACING = 12;

/** Top padding for a screen's content: safe area inset plus a consistent margin. */
export function useScreenTop() {
    const insets = useSafeAreaInsets();
    return insets.top + SCREEN_TOP_SPACING;
}
