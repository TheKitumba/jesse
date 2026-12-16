import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";

import { Calendar03Icon, Clock01Icon, Settings02Icon, Target02Icon } from "@/components/icon/icons";
import { Heatmap } from "@/components/stats/heatmap";
import { RoundButton } from "@/components/ui/button";
import { Card, Row } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { Txt } from "@/components/ui/txt";
import { duration } from "@/engine/format";
import { liveCount } from "@/engine/streak";
import { yearOf } from "@/engine/stats";
import { useToday } from "@/hooks/use-today";
import { useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";

export default function MeScreen() {
    const router = useRouter();
    const day = useToday();
    const progress = useReadingStore();
    const { dailyGoal, yearGoal } = useSettingsStore();
    const yearBooks = progress.finished.filter((item) => yearOf(item.day) === yearOf(day)).length;
    const days = Object.keys(progress.days).length;

    const stats = [
        { value: duration(progress.totals.seconds), label: "a ler ao todo" },
        { value: String(progress.totals.pages), label: "páginas lidas" },
        { value: String(progress.finished.length), label: "livros acabados" },
        { value: String(liveCount(progress.streak, day)), label: "dias seguidos" },
        { value: String(progress.streak.best), label: "melhor sequência" },
        { value: duration(progress.totals.longest), label: "sessão mais longa" },
    ];

    return (
        <Screen tabs>
            <View className="flex-row items-center justify-between">
                <Txt accessibilityRole="header" className="font-black text-3xl">
                    Eu
                </Txt>
                <RoundButton icon={Settings02Icon} label="Ajustes" onPress={() => router.push("/ajustes")} />
            </View>

            <View className="mt-5 flex-row flex-wrap gap-3">
                {stats.map(({ value, label }) => (
                    <View key={label} className="min-w-[45%] flex-1 rounded-card bg-card p-5">
                        <Txt className="font-black text-3xl">{value}</Txt>
                        <Txt className="text-sm text-mute">{label}</Txt>
                    </View>
                ))}
            </View>

            <Card
                icon={Calendar03Icon}
                title={`Os últimos meses · ${days} ${days === 1 ? "dia" : "dias"} com leitura`}
                className="mt-4"
            >
                <Heatmap days={progress.days} day={day} goal={dailyGoal} />
            </Card>

            <Card title="Metas" className="mt-4">
                <View className="gap-4">
                    <Row
                        icon={Clock01Icon}
                        title="Todos os dias"
                        sub="Tempo a ler por dia"
                        value={`${dailyGoal} min`}
                        onPress={() => router.push("/metas")}
                    />
                    <Row
                        icon={Target02Icon}
                        title={`Em ${yearOf(day)}`}
                        sub={`${yearBooks} de ${yearGoal} livros`}
                        progress={yearBooks / yearGoal}
                        onPress={() => router.push("/metas")}
                    />
                </View>
            </Card>
        </Screen>
    );
}
