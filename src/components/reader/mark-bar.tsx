import React from "react";
import { View } from "react-native";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";

import { Icon } from "@/components/icon/icon";
import { Copy01Icon, Delete02Icon } from "@/components/icon/icons";
import { Tap } from "@/components/ui/tap";
import { duration, easing } from "@/theme/motion";
import { MARK_COLORS, type PageTheme } from "@/theme/reader";

type MarkBarProps = {
    theme: PageTheme;
    bottom: number;
    /** Colour of the mark being changed; nothing when marking new text. */
    current?: string;
    onPick: (color: string) => void;
    onErase?: () => void;
    /** For PDFs; in an EPUB the system's own menu copies. */
    onCopy?: () => void;
};

/** The highlighter colours, for the selected text or for a mark that was touched. */
export function MarkBar({ theme, bottom, current, onPick, onErase, onCopy }: MarkBarProps) {
    return (
        <Animated.View
            pointerEvents="box-none"
            entering={FadeInDown.duration(duration.base).easing(easing.enter)}
            exiting={FadeOut.duration(duration.exit)}
            style={{ position: "absolute", left: 0, right: 0, bottom, alignItems: "center" }}
        >
            <View
                className="flex-row items-center gap-1 rounded-full px-2 py-1.5"
                style={{
                    backgroundColor: theme.dark ? "#3A3A3E" : "#FFFFFF",
                    boxShadow: "0px 4px 20px rgba(0,0,0,0.22)",
                }}
            >
                {MARK_COLORS.map((color) => (
                    <Tap
                        key={color.id}
                        accessibilityLabel={`Marcar a ${color.name.toLowerCase()}`}
                        accessibilityState={{ selected: current === color.id }}
                        onPress={() => onPick(color.id)}
                        className="h-11 w-11 items-center justify-center"
                    >
                        <View
                            style={{
                                width: 30,
                                height: 30,
                                borderRadius: 15,
                                backgroundColor: color.solid,
                                borderWidth: current === color.id ? 3 : 0,
                                borderColor: theme.dark ? "#FFFFFF" : "#1C1C1E",
                            }}
                        />
                    </Tap>
                ))}
                {onCopy ? (
                    <Tap
                        accessibilityLabel="Copiar o texto"
                        onPress={onCopy}
                        className="h-11 w-11 items-center justify-center"
                    >
                        <Icon icon={Copy01Icon} size={20} color={theme.dark ? "#FFFFFF" : "#1C1C1E"} />
                    </Tap>
                ) : null}
                {onErase ? (
                    <Tap
                        accessibilityLabel="Apagar a marcação"
                        onPress={onErase}
                        className="h-11 w-11 items-center justify-center"
                    >
                        <Icon icon={Delete02Icon} size={20} color={theme.dark ? "#FFFFFF" : "#1C1C1E"} />
                    </Tap>
                ) : null}
            </View>
        </Animated.View>
    );
}
