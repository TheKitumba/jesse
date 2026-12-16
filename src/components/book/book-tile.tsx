import { useRouter } from "expo-router";
import React, { useRef } from "react";
import { View } from "react-native";

import { Cover } from "@/components/book/cover";
import { Icon } from "@/components/icon/icon";
import { Tick02Icon } from "@/components/icon/icons";
import { Bar } from "@/components/ui/card";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { percent } from "@/engine/format";
import { useOpenBook, type ViewRef } from "@/hooks/use-open-book";
import type { Book } from "@/stores/library-store";
import { useColors } from "@/theme/scheme";

/** A cover on a shelf: tap to read, hold for the book's page. */
export function BookTile({ book, width, details = true }: { book: Book; width: number; details?: boolean }) {
    const router = useRouter();
    const colors = useColors();
    const open = useOpenBook();
    const cover = useRef<ViewRef>(null);
    return (
        <Tap
            accessibilityLabel={`${book.title}. ${book.finishedAt ? "Lido" : percent(book.progress)}`}
            accessibilityHint="Toca para ler, mantém para ver o livro"
            onPress={() => open(book.id, cover)}
            onLongPress={() => router.push({ pathname: "/livro/[id]", params: { id: book.id } })}
            delayLongPress={350}
            style={{ width }}
        >
            <View ref={cover} collapsable={false}>
                <Cover book={book} width={width} />
            </View>
            {details ? (
                <View className="mt-2.5 gap-1">
                    <Txt numberOfLines={1} className="font-semibold text-sm">
                        {book.title}
                    </Txt>
                    {book.finishedAt ? (
                        <View className="flex-row items-center gap-1">
                            <Icon icon={Tick02Icon} size={14} color={colors.ok} />
                            <Txt className="font-medium text-xs text-ok">Lido</Txt>
                        </View>
                    ) : book.openedAt ? (
                        <View className="flex-row items-center gap-2">
                            <Bar value={book.progress} dark className="flex-1" />
                            <Txt className="text-xs text-mute">{percent(book.progress)}</Txt>
                        </View>
                    ) : (
                        <Txt className="font-medium text-xs text-accent-text">Novo</Txt>
                    )}
                </View>
            ) : null}
        </Tap>
    );
}
