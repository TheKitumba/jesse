import React, { useState } from "react";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Card, Pill, Row } from "@/components/ui/card";
import { ReminderCard } from "@/components/ui/reminder-card";
import { Header, Screen } from "@/components/ui/screen";
import { Sheet } from "@/components/ui/sheet";
import { Txt } from "@/components/ui/txt";
import { type Appearance, useAppearanceStore } from "@/stores/appearance-store";
import { useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";

const LOOKS: { id: Appearance; name: string }[] = [
    { id: "system", name: "Como o telefone" },
    { id: "light", name: "Claro" },
    { id: "dark", name: "Escuro" },
];

export default function SettingsScreen() {
    const { appearance, setAppearance } = useAppearanceStore();
    const { pdfPaged, update } = useSettingsStore();
    const reset = useReadingStore((state) => state.reset);
    const [resetting, setResetting] = useState(false);

    return (
        <Screen>
            <Header title="Ajustes" />
            <View className="gap-4">
                <ReminderCard />
                <Card title="Aparência da app">
                    <View className="flex-row flex-wrap gap-2">
                        {LOOKS.map(({ id, name }) => (
                            <Pill key={id} label={name} active={appearance === id} onPress={() => setAppearance(id)} />
                        ))}
                    </View>
                    <Txt className="mt-3 text-sm text-mute">
                        A cor das páginas escolhe-se dentro do livro, no botão Aa.
                    </Txt>
                </Card>
                <Card title="PDFs">
                    <View className="flex-row gap-2">
                        <Pill label="Página a página" active={pdfPaged} onPress={() => update({ pdfPaged: true })} />
                        <Pill label="Em rolo" active={!pdfPaged} onPress={() => update({ pdfPaged: false })} />
                    </View>
                </Card>
                <Card>
                    <Row
                        title="Começar do zero"
                        sub="Apaga folhas, sequência, medalhas e estatísticas"
                        onPress={() => setResetting(true)}
                    />
                </Card>
                <Txt className="px-2 text-center text-xs text-mute">
                    Jesse não pede conta nem internet. Os livros e o que lês ficam só neste telefone.
                </Txt>
            </View>
            <Sheet open={resetting} title="Começar do zero?" onClose={() => setResetting(false)}>
                <Txt className="mb-5 text-sub">O progresso apaga-se e não volta. Os livros ficam na estante.</Txt>
                <Button
                    kind="bad"
                    label="Apagar o progresso"
                    onPress={() => {
                        reset();
                        setResetting(false);
                    }}
                />
            </Sheet>
        </Screen>
    );
}
