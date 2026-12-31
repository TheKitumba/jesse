import React from "react";
import { View } from "react-native";

import { Icon } from "@/components/icon/icon";
import { Delete02Icon } from "@/components/icon/icons";
import { Sheet } from "@/components/ui/sheet";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import type { Mark } from "@/engine/marks";
import { findMarkColor } from "@/theme/reader";

type MarksSheetProps = {
    open: boolean;
    marks: Mark[];
    chapterTitle: (chapter: number) => string;
    onPick: (mark: Mark) => void;
    onErase: (mark: Mark) => void;
    onClose: () => void;
};

/** PDFs keep the line breaks of the page, words split with a hyphen included. */
const oneLine = (text: string) =>
    text
        .replace(/[-\u00AD\u0002\uFFFE]\s*[\r\n]+\s*/g, "")
        .replace(/\s+/g, " ")
        .trim();

/** Everything highlighted in the book, in reading order. */
export function MarksSheet({ open, marks, chapterTitle, onPick, onErase, onClose }: MarksSheetProps) {
    return (
        <Sheet open={open} title="Marcações" onClose={onClose}>
            {marks.length ? (
                <View className="gap-2">
                    {marks.map((mark) => (
                        <View key={mark.id} className="flex-row items-center rounded-[16px] bg-card">
                            <Tap
                                outer="flex-1"
                                onPress={() => onPick(mark)}
                                className="min-h-[48px] flex-row gap-3 py-3 pl-3"
                            >
                                <View
                                    style={{
                                        width: 5,
                                        borderRadius: 3,
                                        backgroundColor: findMarkColor(mark.color).solid,
                                    }}
                                />
                                <View className="flex-1">
                                    <Txt numberOfLines={4}>{oneLine(mark.text)}</Txt>
                                    <Txt numberOfLines={1} className="mt-1 text-xs text-mute">
                                        {chapterTitle(mark.chapter)}
                                    </Txt>
                                </View>
                            </Tap>
                            <Tap
                                accessibilityLabel="Apagar a marcação"
                                onPress={() => onErase(mark)}
                                className="h-12 w-12 items-center justify-center"
                            >
                                <Icon icon={Delete02Icon} size={18} color="#8E8E93" />
                            </Tap>
                        </View>
                    ))}
                </View>
            ) : (
                <Txt className="pb-4 text-mute">
                    Ainda não marcaste nada. Mantém o dedo numa palavra, arrasta até onde quiseres e escolhe uma cor.
                </Txt>
            )}
        </Sheet>
    );
}
