import React, { useMemo, useState } from "react";
import { FlatList, ScrollView, TextInput, useWindowDimensions, View } from "react-native";
import { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BookTile } from "@/components/book/book-tile";
import { ImportSheet } from "@/components/book/import-sheet";
import { Icon } from "@/components/icon/icon";
import { Bookshelf01Icon, Cancel01Icon, FileImportIcon, Search01Icon } from "@/components/icon/icons";
import { Button, RoundButton } from "@/components/ui/button";
import { Pill } from "@/components/ui/card";
import { Motion } from "@/components/ui/motion";
import { COLUMN } from "@/components/ui/screen";
import { Txt } from "@/components/ui/txt";
import { plural } from "@/engine/format";
import { useImport } from "@/hooks/use-import";
import { useScreenTop } from "@/hooks/use-screen-top";
import { type Book, byRecent, useLibraryStore } from "@/stores/library-store";
import { useColors } from "@/theme/scheme";

const FILTERS: { id: string; name: string; keep: (book: Book) => boolean }[] = [
    { id: "todos", name: "Todos", keep: () => true },
    { id: "lendo", name: "A ler", keep: (b) => !!b.openedAt && !b.finishedAt },
    { id: "novos", name: "Por ler", keep: (b) => !b.openedAt && !b.finishedAt },
    { id: "lidos", name: "Lidos", keep: (b) => !!b.finishedAt },
    { id: "epub", name: "EPUB", keep: (b) => b.kind === "epub" },
    { id: "pdf", name: "PDF", keep: (b) => b.kind === "pdf" },
];

const GAP = 18;
const PAD = 20;

const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function LibraryScreen() {
    const colors = useColors();
    const top = useScreenTop();
    const { bottom } = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const books = useLibraryStore((state) => state.books);
    const importer = useImport();
    const [filter, setFilter] = useState("todos");
    const [searching, setSearching] = useState(false);
    const [query, setQuery] = useState("");

    const all = useMemo(() => Object.values(books).sort(byRecent), [books]);
    const keep = FILTERS.find((item) => item.id === filter)!.keep;
    const shown = all.filter(
        (book) => keep(book) && (!query || fold(`${book.title} ${book.author ?? ""}`).includes(fold(query)))
    );

    const inner = Math.min(width, 560) - PAD * 2;
    const columns = inner > 460 ? 4 : 3;
    const tile = Math.floor((inner - GAP * (columns - 1)) / columns);

    const header = (
        <View className="pb-2">
            <View className="flex-row items-center justify-between">
                <Txt accessibilityRole="header" className="font-black text-3xl">
                    Biblioteca
                </Txt>
                <View className="flex-row gap-2">
                    <RoundButton
                        icon={searching ? Cancel01Icon : Search01Icon}
                        label={searching ? "Fechar a pesquisa" : "Procurar"}
                        onPress={() => {
                            setSearching(!searching);
                            setQuery("");
                        }}
                    />
                    <RoundButton
                        icon={FileImportIcon}
                        label="Juntar livros"
                        kind="ink"
                        onPress={() => void importer.pick()}
                    />
                </View>
            </View>
            <Txt className="text-mute">{plural(all.length, "livro", "livros")}</Txt>
            {searching ? (
                <Motion
                    entering={FadeIn.duration(200)}
                    className="mt-4 h-12 flex-row items-center gap-2 rounded-full bg-card px-4"
                >
                    <Icon icon={Search01Icon} size={18} color={colors.mute} />
                    <TextInput
                        autoFocus
                        value={query}
                        onChangeText={setQuery}
                        placeholder="Título ou autor"
                        placeholderTextColor={colors.mute}
                        returnKeyType="search"
                        style={{ flex: 1, color: colors.ink, fontFamily: "Geist_400Regular", fontSize: 16 }}
                    />
                </Motion>
            ) : null}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="-mx-5 mt-4"
                contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
            >
                {FILTERS.map((item) => (
                    <Pill
                        key={item.id}
                        label={item.name}
                        active={filter === item.id}
                        onPress={() => setFilter(item.id)}
                    />
                ))}
            </ScrollView>
        </View>
    );

    return (
        <View className="flex-1 bg-page">
            <FlatList
                key={columns}
                data={shown}
                numColumns={columns}
                keyExtractor={(book) => book.id}
                ListHeaderComponent={header}
                contentContainerStyle={{
                    paddingTop: top,
                    paddingBottom: bottom + 130,
                    paddingHorizontal: PAD,
                    gap: 26,
                }}
                columnWrapperStyle={{ gap: GAP }}
                className={COLUMN}
                showsVerticalScrollIndicator={false}
                keyboardDismissMode="on-drag"
                initialNumToRender={12}
                windowSize={7}
                removeClippedSubviews
                renderItem={({ item }) => <BookTile book={item} width={tile} />}
                ListEmptyComponent={
                    <View className="items-center gap-3 pt-10">
                        <View className="h-20 w-20 items-center justify-center rounded-full bg-card">
                            <Icon icon={Bookshelf01Icon} size={34} />
                        </View>
                        <Txt className="font-bold text-xl">{all.length ? "Nada por aqui" : "A estante está vazia"}</Txt>
                        <Txt className="mb-3 text-center text-mute">
                            {all.length
                                ? "Experimenta outro filtro."
                                : "Junta PDFs e EPUBs do telefone, do iCloud ou do Drive."}
                        </Txt>
                        {all.length ? null : <Button label="Juntar livros" onPress={() => void importer.pick()} />}
                    </View>
                }
            />
            <ImportSheet state={importer} onClose={importer.clear} />
        </View>
    );
}
