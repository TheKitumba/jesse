import React from "react";
import { ActivityIndicator, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Txt } from "@/components/ui/txt";
import { plural } from "@/engine/format";
import { type ImportState } from "@/hooks/use-import";
import { useColors } from "@/theme/scheme";

/** How an import is going, and what came of it. */
export function ImportSheet({ state, onClose }: { state: ImportState; onClose: () => void }) {
    const colors = useColors();
    const open = state.busy || state.total > 0;
    const title = state.busy ? "A juntar livros…" : state.added.length ? "Na estante!" : "Não deu";
    return (
        <Sheet open={open} title={title} onClose={state.busy ? () => undefined : onClose}>
            {state.busy ? (
                <View className="items-center gap-3 py-6">
                    <ActivityIndicator color={colors.ink} />
                    <Txt className="text-mute">
                        {state.done} de {state.total}
                    </Txt>
                </View>
            ) : (
                <View className="gap-4">
                    {state.added.length ? (
                        <Txt className="text-lg">
                            {plural(state.added.length, "livro novo", "livros novos")} 📚 Escolhe um e começa.
                        </Txt>
                    ) : null}
                    {state.errors.map((error) => (
                        <View key={error} className="rounded-[18px] bg-bad-soft p-4">
                            <Txt className="text-sm text-bad">{error}</Txt>
                        </View>
                    ))}
                    <Button label="Fechar" onPress={onClose} />
                </View>
            )}
        </Sheet>
    );
}
