import React, { useEffect } from "react";
import { View } from "react-native";
import { FadeOutUp, SlideInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Motion } from "@/components/ui/motion";
import { Txt } from "@/components/ui/txt";
import { LEAVES } from "@/engine/rewards";
import { haptics } from "@/lib/haptics";
import { duration, easing } from "@/theme/motion";
import { SHADOW_FLOAT } from "@/theme/scheme";

/** Drops in from the top the moment the day's goal is met, mid-page, and leaves by itself. */
export function GoalToast({ streak, onDark, onDone }: { streak: number; onDark: boolean; onDone: () => void }) {
    const { top } = useSafeAreaInsets();
    useEffect(() => {
        haptics.success();
        const timer = setTimeout(onDone, 3800);
        return () => clearTimeout(timer);
    }, [onDone]);
    return (
        <View pointerEvents="none" className="absolute left-0 right-0 items-center" style={{ top: top + 8 }}>
            <Motion
                entering={SlideInUp.duration(duration.slow).easing(easing.enter)}
                exiting={FadeOutUp.duration(duration.exit)}
                className="mx-5 flex-row items-center gap-3 rounded-full py-2.5 pl-2.5 pr-5"
                style={[SHADOW_FLOAT, { backgroundColor: onDark ? "#FFFFFF" : "#111111" }]}
            >
                <View className="h-11 w-11 items-center justify-center rounded-full bg-accent">
                    <Txt className="text-xl">🔥</Txt>
                </View>
                <View>
                    <Txt className="font-bold" style={{ color: onDark ? "#111111" : "#FFFFFF" }}>
                        Meta de hoje cumprida!
                    </Txt>
                    <Txt className="text-sm opacity-70" style={{ color: onDark ? "#111111" : "#FFFFFF" }}>
                        {streak === 1 ? "1 dia seguido" : `${streak} dias seguidos`} · +{LEAVES.goal} 🍃
                    </Txt>
                </View>
            </Motion>
        </View>
    );
}
