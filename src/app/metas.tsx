import React from "react";
import { View } from "react-native";

import { MinusSignIcon, PlusSignIcon } from "@/components/icon/icons";
import { Button, RoundButton } from "@/components/ui/button";
import { Card, Pill } from "@/components/ui/card";
import { Header, Screen } from "@/components/ui/screen";
import { Txt } from "@/components/ui/txt";
import { useBack } from "@/hooks/use-back";
import { DAILY_GOALS, useSettingsStore } from "@/stores/settings-store";

export default function GoalsScreen() {
    const back = useBack();
    const { dailyGoal, yearGoal, update } = useSettingsStore();
    return (
        <Screen>
            <Header title="Metas" />
            <View className="gap-4">
                <Card title="Todos os dias">
                    <View className="items-center">
                        <View className="flex-row items-end">
                            <Txt className="font-black text-5xl">{dailyGoal}</Txt>
                            <Txt className="mb-2 font-bold text-xl text-mute"> min</Txt>
                        </View>
                    </View>
                    <View className="mt-4 flex-row flex-wrap justify-center gap-2">
                        {DAILY_GOALS.map((minutes) => (
                            <Pill
                                key={minutes}
                                label={`${minutes}`}
                                active={dailyGoal === minutes}
                                onPress={() => update({ dailyGoal: minutes })}
                            />
                        ))}
                    </View>
                    <Txt className="mt-4 text-center text-sm text-mute">
                        Começar pequeno ganha. Cinco minutos todos os dias valem mais que uma hora ao domingo.
                    </Txt>
                </Card>
                <Card title="Livros este ano">
                    <View className="flex-row items-center justify-between">
                        <RoundButton
                            icon={MinusSignIcon}
                            label="Menos um livro"
                            kind="raised"
                            size={56}
                            disabled={yearGoal <= 1}
                            onPress={() => update({ yearGoal: Math.max(1, yearGoal - 1) })}
                        />
                        <View className="items-center">
                            <Txt className="font-black text-5xl">{yearGoal}</Txt>
                            <Txt className="text-mute">{yearGoal === 1 ? "livro" : "livros"}</Txt>
                        </View>
                        <RoundButton
                            icon={PlusSignIcon}
                            label="Mais um livro"
                            kind="raised"
                            size={56}
                            disabled={yearGoal >= 365}
                            onPress={() => update({ yearGoal: Math.min(365, yearGoal + 1) })}
                        />
                    </View>
                    <Txt className="mt-4 text-center text-sm text-mute">
                        {yearGoal >= 52
                            ? "Um livro por semana. Respeito."
                            : `Cerca de um livro a cada ${Math.round(52 / yearGoal)} semanas.`}
                    </Txt>
                </Card>
                <Button label="Feito" onPress={back} />
            </View>
        </Screen>
    );
}
