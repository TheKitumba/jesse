import React, { useEffect, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import Animated, {
    Easing,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withTiming,
} from "react-native-reanimated";

import { useColors } from "@/theme/scheme";

type Seed = { x: number; drift: number; delay: number; size: number; spin: number; color: string };

function Piece({ seed, height }: { seed: Seed; height: number }) {
    const t = useSharedValue(0);
    useEffect(() => {
        t.value = withDelay(seed.delay, withTiming(1, { duration: 2400, easing: Easing.out(Easing.quad) }));
    }, [seed.delay, t]);
    const style = useAnimatedStyle(() => ({
        opacity: t.value < 0.75 ? 1 : (1 - t.value) * 4,
        transform: [
            { translateX: seed.x + seed.drift * t.value },
            { translateY: -30 + (height * 0.75 + 30) * t.value },
            { rotate: `${seed.spin * t.value}deg` },
        ],
    }));
    return (
        <Animated.View
            style={[
                {
                    position: "absolute",
                    width: seed.size,
                    height: seed.size * 1.5,
                    borderRadius: seed.size,
                    backgroundColor: seed.color,
                },
                style,
            ]}
        />
    );
}

/** Seeds falling, for what deserves a party. */
export function Confetti() {
    const { width, height } = useWindowDimensions();
    const colors = useColors();
    const reduced = useReducedMotion();
    const [seeds] = useState<Seed[]>(() =>
        Array.from({ length: 28 }, (_, i) => ({
            x: Math.random() * width,
            drift: (Math.random() - 0.5) * 120,
            delay: Math.random() * 500,
            size: 7 + Math.random() * 6,
            spin: 180 + Math.random() * 500,
            color: [colors.accent, colors.ink, "#F2C46B", colors.track][i % 4],
        }))
    );
    if (reduced) return null;
    return (
        <View pointerEvents="none" className="absolute inset-0 overflow-hidden">
            {seeds.map((seed, i) => (
                <Piece key={i} seed={seed} height={height} />
            ))}
        </View>
    );
}
