import React from "react";
import { View, type ViewProps } from "react-native";
import Animated, { type AnimatedProps } from "react-native-reanimated";

type MotionProps = ViewProps & {
    className?: string;
    entering?: AnimatedProps<ViewProps>["entering"];
    exiting?: AnimatedProps<ViewProps>["exiting"];
    /** Takes the space left in the parent. */
    fill?: boolean;
    /** Lies over the whole parent. */
    cover?: boolean;
};

const WIDE = { alignSelf: "stretch" } as const;
const FILL = { flex: 1 } as const;
const COVER = { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 } as const;

/** A box that comes in with an animation. Animated views don't take classes, so those go on a box inside. */
export function Motion({ entering, exiting, fill, cover, ...props }: MotionProps) {
    return (
        <Animated.View entering={entering} exiting={exiting} style={cover ? COVER : fill ? FILL : WIDE}>
            <View {...props} />
        </Animated.View>
    );
}
