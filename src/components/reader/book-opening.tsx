import React, { useEffect } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, {
    interpolate,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { Cover, COVER_RATIO } from "@/components/book/cover";
import type { Book } from "@/stores/library-store";
import type { Opening } from "@/stores/moment-store";
import { easing } from "@/theme/motion";

const GROW_MS = 460;
const SWING_MS = 620;

type BookOpeningProps = {
    book: Book;
    from: Opening;
    /** "open": from the shelf to the page. "close": back to the shelf. */
    mode: "open" | "close";
    onDone: () => void;
};

/**
 * The cover leaves the shelf and grows until it fills the screen's height, then swings open on its spine to show
 * the page. Closing plays it backwards. Only transforms move, so it stays on the UI thread.
 */
export function BookOpening({ book, from, mode, onDone }: BookOpeningProps) {
    const { width: W, height: H } = useWindowDimensions();
    const reduced = useReducedMotion();
    const coverW = H / COVER_RATIO;
    const grow = useSharedValue(mode === "open" ? 0 : 1);
    const swing = useSharedValue(mode === "open" ? 0 : 1);

    useEffect(() => {
        if (reduced) return onDone();
        if (mode === "open") {
            grow.value = withTiming(1, { duration: GROW_MS, easing: easing.enter });
            swing.value = withDelay(
                GROW_MS - 60,
                withTiming(1, { duration: SWING_MS, easing: easing.move }, (done) => {
                    if (done) scheduleOnRN(onDone);
                })
            );
        } else {
            swing.value = withTiming(0, { duration: SWING_MS - 120, easing: easing.move });
            grow.value = withDelay(
                SWING_MS - 180,
                withTiming(0, { duration: GROW_MS - 60, easing: easing.exit }, (done) => {
                    if (done) scheduleOnRN(onDone);
                })
            );
        }
        // Runs once: the animation owns the cover until it calls onDone.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const scale0 = from.width / coverW;
    const style = useAnimatedStyle(() => {
        const scale = interpolate(grow.value, [0, 1], [scale0, 1]);
        // Centre of the cover on its way from the shelf to the middle of the screen.
        const cx = interpolate(grow.value, [0, 1], [from.x + from.width / 2, W / 2]);
        const cy = interpolate(grow.value, [0, 1], [from.y + from.height / 2, H / 2]);
        const angle = interpolate(swing.value, [0, 1], [0, -105]);
        // Swings on the spine: the left edge of the screen once grown, the cover's own edge before.
        const pivot = Math.min(W, coverW * scale) / 2;
        return {
            opacity: interpolate(swing.value, [0, 0.75, 1], [1, 1, 0]),
            transform: [
                { perspective: 1400 },
                { translateX: cx - coverW / 2 },
                { translateY: cy - H / 2 },
                { translateX: -pivot },
                { rotateY: `${angle}deg` },
                { translateX: pivot },
                { scale },
            ],
        };
    });

    const shade = useAnimatedStyle(() => ({ opacity: interpolate(swing.value, [0, 1], [0, 0.35]) }));

    if (reduced) return null;
    return (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}>
            <Animated.View style={[{ position: "absolute", top: 0, left: 0, width: coverW, height: H }, style]}>
                <Cover book={book} width={coverW} />
                <Animated.View
                    style={[
                        { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "#000" },
                        shade,
                    ]}
                />
            </Animated.View>
        </View>
    );
}
