import React from "react";
import { View } from "react-native";

import { Txt } from "@/components/ui/txt";
import { heatmap } from "@/engine/stats";
import { useColors } from "@/theme/scheme";

/** One square a day, darker the more was read. Seeing the squares fill is half the habit. */
export function Heatmap({ days, day, goal }: { days: Record<string, number>; day: string; goal: number }) {
    const colors = useColors();
    const columns = heatmap(days, day);
    const shade = (seconds: number) => {
        if (!seconds) return colors.raised;
        const share = seconds / (goal * 60);
        return share >= 1 ? colors.accent : share >= 0.5 ? `${colors.accent}AA` : `${colors.accent}55`;
    };
    return (
        <View>
            <View className="flex-row justify-between">
                {columns.map((column, w) => (
                    <View key={w} className="gap-[4px]">
                        {column.map((cell) => (
                            <View
                                key={cell.key}
                                style={{
                                    width: 14,
                                    height: 14,
                                    borderRadius: 4,
                                    backgroundColor: cell.future ? "transparent" : shade(cell.seconds),
                                    borderWidth: cell.key === day ? 1.5 : 0,
                                    borderColor: colors.ink,
                                }}
                            />
                        ))}
                    </View>
                ))}
            </View>
            <View className="mt-3 flex-row items-center justify-end gap-1.5">
                <Txt className="mr-1 text-xs text-mute">menos</Txt>
                {[colors.raised, `${colors.accent}55`, `${colors.accent}AA`, colors.accent].map((color) => (
                    <View key={color} style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />
                ))}
                <Txt className="ml-1 text-xs text-mute">mais</Txt>
            </View>
        </View>
    );
}
