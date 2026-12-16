import React from "react";
import { Pressable, type PressableProps, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { haptics } from "@/lib/haptics";

type TapProps = Omit<PressableProps, "style"> & {
    style?: ViewStyle;
    className?: string;
    /** Classes of the animated wrapper: what the parent's layout needs to see (flex-1, w-full…). */
    outer?: string;
    silent?: boolean;
};

/** Everything that can be pressed: shrinks a little under the finger and ticks. */
export function Tap({ outer = "", silent, onPressIn, onPressOut, onPress, disabled, ...props }: TapProps) {
    const scale = useSharedValue(1);
    const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
    return (
        <View className={outer}>
            <Animated.View style={style}>
                <Pressable
                    accessibilityRole="button"
                    disabled={disabled}
                    {...props}
                    onPressIn={(event) => {
                        scale.set(withTiming(0.96, { duration: 90 }));
                        onPressIn?.(event);
                    }}
                    onPressOut={(event) => {
                        scale.set(withTiming(1, { duration: 160 }));
                        onPressOut?.(event);
                    }}
                    onPress={(event) => {
                        if (!silent) haptics.tap();
                        onPress?.(event);
                    }}
                />
            </Animated.View>
        </View>
    );
}
