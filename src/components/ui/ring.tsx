import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { easing } from "@/theme/motion";
import { useColors } from "@/theme/scheme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const ARC = 0.76;

type RingProps = { value: number; size?: number; stroke?: number; children?: React.ReactNode };

/** Open ring gauge (0–1) with the mascot in the middle. */
export function Ring({ value, size = 230, stroke = 22, children }: RingProps) {
    const colors = useColors();
    const r = (size - stroke) / 2;
    const around = 2 * Math.PI * r;
    const shown = useSharedValue(0);

    useEffect(() => {
        shown.value = withTiming(Math.min(1, Math.max(0, value)), { duration: 900, easing: easing.enter });
    }, [shown, value]);

    const animatedProps = useAnimatedProps(() => ({
        strokeDasharray: [Math.max(0.01, around * ARC * shown.value), around],
        strokeOpacity: shown.value > 0.004 ? 1 : 0,
    }));
    const circle = {
        cx: size / 2,
        cy: size / 2,
        r,
        fill: "none",
        strokeWidth: stroke,
        strokeLinecap: "round" as const,
        transform: `rotate(${90 + ((1 - ARC) / 2) * 360} ${size / 2} ${size / 2})`,
    };

    return (
        <View style={{ width: size, height: size }} className="items-center justify-center">
            <Svg width={size} height={size} style={{ position: "absolute" }}>
                <Circle {...circle} stroke={colors.track} strokeDasharray={[around * ARC, around]} />
                <AnimatedCircle {...circle} stroke={colors.accent} animatedProps={animatedProps} />
            </Svg>
            {children}
        </View>
    );
}
