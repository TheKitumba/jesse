import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { View } from "react-native";
import { FadeInDown } from "react-native-reanimated";

import { Cover } from "@/components/book/cover";
import { Delete02Icon, Tick02Icon } from "@/components/icon/icons";
import { Button } from "@/components/ui/button";
import { Bar, Card, Chip, Row } from "@/components/ui/card";
import { Motion } from "@/components/ui/motion";
import { Header, Screen } from "@/components/ui/screen";
import { Sheet } from "@/components/ui/sheet";
import { Txt } from "@/components/ui/txt";
import { duration, percent, plural } from "@/engine/format";
import { useBack } from "@/hooks/use-back";
import { useOpenBook, type ViewRef } from "@/hooks/use-open-book";
import { useLibraryStore } from "@/stores/library-store";
import { useMarksStore } from "@/stores/marks-store";
import { useReadingStore } from "@/stores/reading-store";
import { duration as ms, easing } from "@/theme/motion";

export default function BookScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const back = useBack();
    const open = useOpenBook();
    const cover = useRef<ViewRef>(null);
    const book = useLibraryStore((state) => state.books[id]);
    const { remove, finish, unfinish } = useLibraryStore.getState();
    const [removing, setRemoving] = useState(false);

    if (!book) {
        return (
            <Screen>
                <Header />
                <Txt className="text-mute">Este livro já não está na estante.</Txt>
            </Screen>
        );
    }

    const added = new Date(book.addedAt).toLocaleDateString("pt-PT", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <Screen>
            <Header />
            <View className="items-center">
                <Motion entering={FadeInDown.duration(ms.enter).easing(easing.enter)} className="items-center">
                    <View ref={cover} collapsable={false}>
                        <Cover book={book} width={180} />
                    </View>
                </Motion>
                <Txt accessibilityRole="header" className="mt-6 text-center font-black text-2xl">
                    {book.title}
                </Txt>
                {book.author ? <Txt className="mt-1 text-center text-mute">{book.author}</Txt> : null}
                <View className="mt-4 flex-row gap-2">
                    <Chip label={book.kind.toUpperCase()} />
                    {book.finishedAt ? <Chip icon={Tick02Icon} tone="ok" label="Lido" /> : null}
                    {book.pages ? <Chip label={plural(book.pages, "página", "páginas")} /> : null}
                </View>
            </View>

            <View className="mt-7">
                <Button
                    label={book.openedAt ? "Continuar a ler" : "Começar a ler"}
                    onPress={() => open(book.id, cover)}
                />
            </View>

            <Card className="mt-6">
                <View className="flex-row items-end justify-between">
                    <Txt className="font-black text-3xl">{percent(book.progress)}</Txt>
                    <Txt className="mb-1 text-sm text-mute">lido</Txt>
                </View>
                <Bar value={book.progress} className="mt-3 h-[8px]" />
                <View className="mt-5 flex-row">
                    <View className="flex-1">
                        <Txt className="font-bold text-lg">{duration(book.seconds)}</Txt>
                        <Txt className="text-xs text-mute">neste livro</Txt>
                    </View>
                    <View className="flex-1">
                        <Txt className="font-bold text-lg">{book.pagesRead}</Txt>
                        <Txt className="text-xs text-mute">páginas viradas</Txt>
                    </View>
                    <View className="flex-1">
                        <Txt className="font-bold text-lg">{book.toc?.length ?? "—"}</Txt>
                        <Txt className="text-xs text-mute">no índice</Txt>
                    </View>
                </View>
                <Txt className="mt-4 text-xs text-mute">Na estante desde {added}</Txt>
            </Card>

            <Card className="mt-4">
                <View className="gap-4">
                    {book.finishedAt ? (
                        <Row icon={Tick02Icon} title="Marcar como por acabar" onPress={() => unfinish(book.id)} />
                    ) : (
                        <Row
                            icon={Tick02Icon}
                            title="Marcar como lido"
                            sub="Conta para o desafio do ano"
                            onPress={() => {
                                if (finish(book.id)) useReadingStore.getState().finishBook(book.id);
                            }}
                        />
                    )}
                    <Row
                        icon={Delete02Icon}
                        title="Tirar da estante"
                        sub="Apaga o ficheiro deste telefone"
                        onPress={() => setRemoving(true)}
                    />
                </View>
            </Card>

            <Sheet open={removing} title="Tirar da estante?" onClose={() => setRemoving(false)}>
                <Txt className="mb-5 text-sub">
                    O ficheiro sai do telefone. As marcações também se apagam. O tempo que leste e as conquistas ficam.
                </Txt>
                <Button
                    kind="bad"
                    label="Tirar o livro"
                    onPress={() => {
                        setRemoving(false);
                        back();
                        // After the screen has gone, so it never draws a missing book.
                        setTimeout(() => {
                            remove(book.id);
                            useMarksStore.getState().forget(book.id);
                        }, 400);
                        router.navigate("/biblioteca");
                    }}
                />
            </Sheet>
        </Screen>
    );
}
