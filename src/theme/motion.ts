import { Easing, type EntryExitAnimationFunction, withDelay, withTiming } from "react-native-reanimated";

/**
 * Motion tokens: eased timings instead of springs, so nothing overshoots.
 * Things arriving decelerate (fast start, soft landing); things leaving accelerate and are quicker.
 */
export const easing = {
    /** Arriving on screen. */
    enter: Easing.bezier(0.22, 1, 0.36, 1),
    /** Leaving the screen. */
    exit: Easing.bezier(0.4, 0, 1, 1),
    /** Moving between two on-screen positions. */
    move: Easing.bezier(0.25, 0.1, 0.25, 1),
};

export const duration = {
    fast: 160,
    exit: 200,
    base: 260,
    enter: 340,
    /** Hero moments only. */
    slow: 600,
};

/** Gap between items of a list that appear one after the other; only the first few are staggered. */
export const STAGGER_MS = 50;
const MAX_STAGGERED = 6;

/** Entry delay for the item at `index` of a staggered list. */
export function staggerDelay(index: number) {
    return Math.min(index, MAX_STAGGERED) * STAGGER_MS;
}

/** Layout animation: fades in while growing from `from` to full size, without overshooting. */
export function fadeScaleIn({ from = 0.85, delay = 0, ms = duration.enter } = {}): EntryExitAnimationFunction {
    return () => {
        "worklet";
        const config = { duration: ms, easing: easing.enter };
        return {
            initialValues: { opacity: 0, transform: [{ scale: from }] },
            animations: {
                opacity: withDelay(delay, withTiming(1, config)),
                transform: [{ scale: withDelay(delay, withTiming(1, config)) }],
            },
        };
    };
}
