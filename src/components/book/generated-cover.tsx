import React from "react";
import { Platform, Text, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

const PALETTES = [
    ["#1F3A5F", "#3E6A9A", "#F5E6C8"],
    ["#5B2333", "#9C3D54", "#F7E1D7"],
    ["#1E4D40", "#3C8D77", "#E9F5EC"],
    ["#3D2C5E", "#6E4FA3", "#EFE7FF"],
    ["#7A3B12", "#C46A2B", "#FFF1E0"],
    ["#22313F", "#4B6378", "#F1F4F7"],
    ["#5C4A12", "#A88C2C", "#FFF8DC"],
    ["#0E4A5A", "#1F8AA0", "#E3F7FB"],
];

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" });

export const hashOf = (text: string) => [...text].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);

/** A cover drawn from the title, for books without one. Same book, same cover. */
export function GeneratedCover({
    title,
    author,
    width,
    height,
}: {
    title: string;
    author?: string;
    width: number;
    height: number;
}) {
    const [deep, light, paper] = PALETTES[hashOf(title) % PALETTES.length];
    const id = `g${hashOf(title)}`;
    const big = width > 120;
    return (
        <View style={{ width, height }}>
            <Svg width={width} height={height} style={{ position: "absolute" }}>
                <Defs>
                    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                        <Stop offset="0" stopColor={light} />
                        <Stop offset="1" stopColor={deep} />
                    </LinearGradient>
                </Defs>
                <Rect width={width} height={height} fill={`url(#${id})`} />
                <Rect x={width * 0.08} y={height * 0.62} width={width * 0.2} height={2} fill={paper} opacity={0.8} />
            </Svg>
            <View style={{ flex: 1, padding: width * 0.09, paddingTop: width * 0.12 }}>
                <Text
                    numberOfLines={big ? 5 : 4}
                    style={{
                        color: paper,
                        fontFamily: SERIF,
                        fontWeight: "700",
                        fontSize: Math.max(10, width * 0.13),
                        lineHeight: Math.max(12, width * 0.155),
                    }}
                >
                    {title}
                </Text>
                {author ? (
                    <Text
                        numberOfLines={2}
                        style={{
                            position: "absolute",
                            left: width * 0.09,
                            right: width * 0.09,
                            top: height * 0.67,
                            color: paper,
                            opacity: 0.85,
                            fontSize: Math.max(8, width * 0.075),
                        }}
                    >
                        {author}
                    </Text>
                ) : null}
            </View>
        </View>
    );
}
