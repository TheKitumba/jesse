import React, { useEffect, useState } from "react";
import { type LayoutChangeEvent, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { Txt } from "@/components/ui/txt";
import { haptics } from "@/lib/haptics";

type ScrubberProps = {
    value: number;
    ink: string;
    track: string;
    /** What a position means, shown while dragging. */
    label: (value: number) => string;
    onSeek: (value: number) => void;
};

/** The whole book as a line: drag the dot to go anywhere. */
export function Scrubber({ value, ink, track, label, onSeek }: ScrubberProps) {
    const width = useSharedValue(1);
    const at = useSharedValue(value);
    const dragging = useSharedValue(false);
    const [shown, setShown] = useState<number | null>(null);

    useEffect(() => {
        if (!dragging.get()) at.set(value);
    }, [at, dragging, value]);

    const pan = usePanGesture({
        minDistance: 0,
        onBegin: (event) => {
            "worklet";
            dragging.set(true);
            at.set(Math.min(1, Math.max(0, event.x / width.get())));
            scheduleOnRN(setShown, at.get());
        },
        onUpdate: (event) => {
            "worklet";
            at.set(Math.min(1, Math.max(0, event.x / width.get())));
            scheduleOnRN(setShown, at.get());
        },
        onFinalize: () => {
            "worklet";
            dragging.set(false);
            scheduleOnRN(setShown, null);
            scheduleOnRN(onSeek, at.get());
            scheduleOnRN(haptics.tap);
        },
    });

    const fill = useAnimatedStyle(() => ({ width: `${at.value * 100}%` }));
    const dot = useAnimatedStyle(() => ({
        transform: [{ translateX: at.value * width.value - 9 }, { scale: dragging.value ? 1.35 : 1 }],
    }));

    return (
        <View>
            {shown !== null ? (
                <View className="absolute -top-12 left-0 right-0 items-center">
                    <View className="rounded-full px-4 py-2" style={{ backgroundColor: ink }}>
                        <Txt className="font-semibold text-sm" style={{ color: track }} numberOfLines={1}>
                            {label(shown)}
                        </Txt>
                    </View>
                </View>
            ) : null}
            <GestureDetector gesture={pan}>
                <View
                    className="h-9 justify-center"
                    onLayout={(event: LayoutChangeEvent) => width.set(event.nativeEvent.layout.width)}
                    accessibilityRole="adjustable"
                    accessibilityLabel="Posição no livro"
                    accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
                >
                    <View className="h-[4px] overflow-hidden rounded-full" style={{ backgroundColor: `${ink}26` }}>
                        <Animated.View style={[{ height: "100%", backgroundColor: ink }, fill]} />
                    </View>
                    <Animated.View
                        style={[
                            { position: "absolute", width: 18, height: 18, borderRadius: 9, backgroundColor: ink },
                            dot,
                        ]}
                    />
                </View>
            </GestureDetector>
        </View>
    );
}
