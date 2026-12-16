import React from "react";
import { View } from "react-native";

import type { TocItem } from "@/books/types";
import { Sheet } from "@/components/ui/sheet";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";

type TocSheetProps = {
    open: boolean;
    items: TocItem[];
    /** Chapter (EPUB) or page (PDF) on screen. */
    current: number;
    pdf: boolean;
    onPick: (item: TocItem) => void;
    onClose: () => void;
};

/** The table of contents; the part being read is marked. */
export function TocSheet({ open, items, current, pdf, onPick, onClose }: TocSheetProps) {
    const here = pdf
        ? items.reduce((found, item, i) => (item.chapter <= current ? i : found), -1)
        : items.reduce((found, item, i) => (item.chapter === current && found < 0 ? i : found), -1);
    return (
        <Sheet open={open} title="Índice" onClose={onClose}>
            {items.length ? (
                <View className="gap-1">
                    {items.map((item, i) => (
                        <Tap
                            key={`${item.chapter}-${i}`}
                            onPress={() => onPick(item)}
                            className={`min-h-[48px] flex-row items-center gap-3 rounded-[16px] px-3 ${i === here ? "bg-card" : ""}`}
                            style={{ paddingLeft: 12 + item.depth * 16 }}
                        >
                            <Txt
                                numberOfLines={2}
                                className={`flex-1 ${i === here ? "font-bold" : item.depth ? "text-sub" : "font-medium"}`}
                            >
                                {item.title}
                            </Txt>
                            {pdf ? <Txt className="text-sm text-mute">{item.chapter}</Txt> : null}
                        </Tap>
                    ))}
                </View>
            ) : (
                <Txt className="pb-4 text-mute">Este livro não traz índice.</Txt>
            )}
        </Sheet>
    );
}
