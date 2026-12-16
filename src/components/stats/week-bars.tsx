import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { Icon } from "@/components/icon/icon";
import { Fire02Icon } from "@/components/icon/icons";
import { Txt } from "@/components/ui/txt";
import { week } from "@/engine/stats";
import { easing, staggerDelay } from "@/theme/motion";
import { useColors } from "@/theme/scheme";

const HEIGHT = 96;
const LETTERS = ["S", "T", "Q", "Q", "S", "S", "D"];

function Column({ value, index, lit, today }: { value: number; index: number; lit: boolean; today: boolean }) {
    const colors = useColors();
    const grow = useSharedValue(0);
    useEffect(() => {
        grow.value = withDelay(staggerDelay(index), withTiming(value, { duration: 700, easing: easing.enter }));
    }, [grow, index, value]);
    const style = useAnimatedStyle(() => ({ height: Math.max(6, grow.value * HEIGHT) }));
    return (
        <View className="flex-1 items-center gap-2">
            <View style={{ height: HEIGHT }} className="w-full items-center justify-end">
                <Animated.View
                    style={[
                        { width: 22, borderRadius: 11, backgroundColor: lit ? colors.accent : colors.track },
                        style,
                    ]}
                />
            </View>
            <View className={`h-7 w-7 items-center justify-center rounded-full ${lit ? "bg-accent" : ""}`}>
                {lit ? (
                    <Icon icon={Fire02Icon} size={15} color={colors.onInk} />
                ) : (
                    <Txt className={`text-xs ${today ? "font-bold" : "text-mute"}`}>{LETTERS[index]}</Txt>
                )}
            </View>
        </View>
    );
}

/** Minutes of each day of this week against the goal line. A flame where the goal was met. */
export function WeekBars({
    days,
    met,
    day,
    goal,
}: {
    days: Record<string, number>;
    met: Record<string, true>;
    day: string;
    goal: number;
}) {
    const values = week(days, day);
    const top = Math.max(goal * 60 * 1.25, ...values.map((item) => item.seconds));
    const line = (goal * 60) / top;
    return (
        <View>
            <View className="flex-row">
                {values.map((item, i) => (
                    <Column
                        key={item.key}
                        index={i}
                        value={item.seconds / top}
                        lit={!!met[item.key]}
                        today={item.key === day}
                    />
                ))}
            </View>
            <View
                pointerEvents="none"
                className="absolute left-0 right-0 border-t border-dashed border-line"
                style={{ top: HEIGHT - line * HEIGHT }}
            />
        </View>
    );
}
