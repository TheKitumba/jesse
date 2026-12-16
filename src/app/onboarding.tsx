import React, { useState } from "react";
import { View } from "react-native";
import { FadeInRight } from "react-native-reanimated";

import { BookOpen01Icon, Fire02Icon, Medal01Icon } from "@/components/icon/icons";
import { Button } from "@/components/ui/button";
import { Row } from "@/components/ui/card";
import { Motion } from "@/components/ui/motion";
import { Screen } from "@/components/ui/screen";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { importSample } from "@/books/sample";
import { clock, REMINDER_TIMES } from "@/engine/reminders";
import { askPermission } from "@/lib/reminders";
import { logger } from "@/lib/logger";
import { useLibraryStore } from "@/stores/library-store";
import { useSettingsStore } from "@/stores/settings-store";
import { fadeScaleIn } from "@/theme/motion";

type ChoiceProps = { emoji: string; title: string; sub: string; active: boolean; onPress: () => void };

function Choice({ emoji, title, sub, active, onPress }: ChoiceProps) {
    return (
        <Tap
            onPress={onPress}
            accessibilityState={{ selected: active }}
            className={`flex-row items-center gap-4 rounded-card border-2 bg-card p-5 ${active ? "border-ink" : "border-card"}`}
        >
            <Txt className="text-4xl">{emoji}</Txt>
            <View className="flex-1">
                <Txt className="font-bold text-lg">{title}</Txt>
                <Txt className="text-sm text-mute">{sub}</Txt>
            </View>
        </Tap>
    );
}

const DAILY = [
    { minutes: 5, emoji: "🌱", title: "5 minutos", sub: "Para criar o hábito sem esforço" },
    { minutes: 15, emoji: "📖", title: "15 minutos", sub: "Um capítulo por dia" },
    { minutes: 30, emoji: "🔥", title: "30 minutos", sub: "Leitor a sério" },
    { minutes: 60, emoji: "🚀", title: "1 hora", sub: "Uma estante por ano" },
];
const YEAR = [
    { books: 6, emoji: "🐢", title: "6 livros", sub: "Um a cada dois meses" },
    { books: 12, emoji: "📚", title: "12 livros", sub: "Um por mês" },
    { books: 24, emoji: "🦉", title: "24 livros", sub: "Dois por mês" },
    { books: 52, emoji: "👑", title: "52 livros", sub: "Um por semana" },
];

export default function OnboardingScreen() {
    const finish = useSettingsStore((state) => state.finishOnboarding);
    const [page, setPage] = useState(0);
    const [daily, setDaily] = useState(15);
    const [year, setYear] = useState(12);
    const [busy, setBusy] = useState(false);
    const [time, setTime] = useState(REMINDER_TIMES[3]);
    const setReminder = useSettingsStore((state) => state.setReminder);

    const next = async (remind = true) => {
        if (page < 3) return setPage(page + 1);
        setBusy(true);
        if (remind) {
            const status = await askPermission();
            setReminder({ on: status === "granted", hour: time.hour, minute: time.minute });
        }
        // The welcome book goes on the shelf, so there's something to open straight away.
        const library = useLibraryStore.getState();
        if (!library.sampleAdded) {
            try {
                const meta = await importSample();
                if (meta) library.add(meta);
            } catch (error) {
                logger.warn(error);
            }
            library.sampleDone();
        }
        // Leaving onboarding is the router's business: it guards the screens by `onboarded`.
        finish(daily, year);
    };

    return (
        <Screen scroll={false}>
            <Motion key={page} fill entering={FadeInRight.duration(260)} className="flex-1 justify-center">
                {page === 0 ? (
                    <>
                        <View className="items-center">
                            <Motion entering={fadeScaleIn({ from: 0.6, ms: 600 })} className="items-center">
                                <View className="h-28 w-28 items-center justify-center rounded-[34px] bg-ink">
                                    <Txt className="text-6xl">📖</Txt>
                                </View>
                            </Motion>
                            <Txt accessibilityRole="header" className="mt-5 font-black text-5xl">
                                Jesse
                            </Txt>
                            <Txt className="text-center text-lg text-mute">
                                Lê um bocadinho todos os dias. O resto vem sozinho.
                            </Txt>
                        </View>
                        <View className="mt-8 gap-5 rounded-card bg-card p-5">
                            <Row icon={BookOpen01Icon} title="PDF e EPUB" sub="Abrem num instante, à tua medida" />
                            <Row icon={Fire02Icon} title="Metas e sequência" sub="Minutos por dia, livros por ano" />
                            <Row icon={Medal01Icon} title="Prémios a sério" sub="Folhas, níveis, medalhas e temas" />
                        </View>
                    </>
                ) : null}
                {page === 1 ? (
                    <View>
                        <Txt accessibilityRole="header" className="mb-2 text-center font-black text-3xl">
                            Quanto tempo por dia?
                        </Txt>
                        <Txt className="mb-6 text-center text-mute">Podes mudar quando quiseres.</Txt>
                        <View className="gap-3">
                            {DAILY.map((item) => (
                                <Choice
                                    key={item.minutes}
                                    {...item}
                                    active={daily === item.minutes}
                                    onPress={() => setDaily(item.minutes)}
                                />
                            ))}
                        </View>
                    </View>
                ) : null}
                {page === 2 ? (
                    <View>
                        <Txt accessibilityRole="header" className="mb-2 text-center font-black text-3xl">
                            Quantos livros este ano?
                        </Txt>
                        <Txt className="mb-6 text-center text-mute">O teu desafio de {new Date().getFullYear()}.</Txt>
                        <View className="gap-3">
                            {YEAR.map((item) => (
                                <Choice
                                    key={item.books}
                                    {...item}
                                    active={year === item.books}
                                    onPress={() => setYear(item.books)}
                                />
                            ))}
                        </View>
                    </View>
                ) : null}
                {page === 3 ? (
                    <View>
                        <Txt accessibilityRole="header" className="mb-2 text-center font-black text-3xl">
                            Quando te lembro?
                        </Txt>
                        <Txt className="mb-6 text-center text-mute">
                            Um toque por dia. Nos dias em que já leste, fico calado.
                        </Txt>
                        <View className="gap-3">
                            {REMINDER_TIMES.slice(1).map((item, i) => (
                                <Choice
                                    key={clock(item.hour, item.minute)}
                                    emoji={["🥪", "🌇", "🌙", "🛏️"][i]}
                                    title={clock(item.hour, item.minute)}
                                    sub={
                                        ["Na pausa do almoço", "Ao fim do dia", "Depois do jantar", "Antes de dormir"][
                                            i
                                        ]
                                    }
                                    active={time === item}
                                    onPress={() => setTime(item)}
                                />
                            ))}
                        </View>
                    </View>
                ) : null}
            </Motion>
            <View className="my-5 flex-row justify-center gap-2" accessibilityLabel={`Passo ${page + 1} de 4`}>
                {[0, 1, 2, 3].map((i) => (
                    <View key={i} className={`h-2 rounded-full ${i === page ? "w-7 bg-ink" : "w-2 bg-line"}`} />
                ))}
            </View>
            <Button
                label={
                    busy
                        ? "A preparar a estante…"
                        : page === 3
                          ? `Lembrar-me às ${clock(time.hour, time.minute)}`
                          : "Continuar"
                }
                disabled={busy}
                onPress={() => void next()}
            />
            {page === 3 ? (
                <View className="mt-3">
                    <Button label="Agora não" kind="soft" disabled={busy} onPress={() => void next(false)} />
                </View>
            ) : null}
        </Screen>
    );
}
