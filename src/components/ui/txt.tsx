import React from "react";
import { StyleSheet, Text, type TextProps, useWindowDimensions, View } from "react-native";

import { Emoji, splitEmojis } from "@/components/icon/emoji";

/** Large system font sizes scale the text up to this factor, so fixed layouts still fit. */
export const MAX_FONT_SCALE = 1.35;

const SIZES: Record<string, number> = {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 21,
    "2xl": 26,
    "3xl": 32,
    "4xl": 42,
    "5xl": 56,
    "6xl": 68,
};
const SIZE = /\btext-(xs|sm|base|lg|xl|[2-6]xl)\b/;

/** All the text of the app. Font weight comes from a family class: `font-medium`, `font-bold`… */
export function Txt({ className = "", children, style, ...props }: TextProps & { className?: string }) {
    const scale = Math.min(useWindowDimensions().fontScale, MAX_FONT_SCALE);
    const named = SIZE.exec(className)?.[1];
    const fontSize = (StyleSheet.flatten(style)?.fontSize ?? SIZES[named ?? "base"]) * scale;

    // Emojis are drawn with the app's own images: not every system has them all.
    const only = typeof children === "string" ? splitEmojis(children) : [];
    if (only.length === 3 && !only[0] && !only[2].trim()) {
        return (
            <View className={className} style={style}>
                <Emoji emoji={only[1]} size={fontSize * 1.1} />
            </View>
        );
    }

    const family = /\bfont-(sans|medium|semibold|bold|black)\b/.test(className) ? "" : "font-sans";
    const size = named ? "" : "text-base";
    const color = /\btext-(ink|on-ink|sub|mute|accent|accent-text|ok|bad|page)\b/.test(className) ? "" : "text-ink";
    return (
        <Text
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            {...props}
            style={style}
            className={`${family} ${size} ${color} ${className}`}
        >
            {React.Children.map(children, (child) => {
                if (typeof child !== "string") return child;
                const parts = splitEmojis(child);
                if (parts.length === 1) return child;
                // iOS takes the alignment from the first character, and an image has none.
                if (!parts[0]) parts[0] = "\u200b";
                return parts.map((part, i) => (i % 2 ? <Emoji key={i} emoji={part} size={fontSize} inline /> : part));
            })}
        </Text>
    );
}
