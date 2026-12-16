import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { View } from "react-native";
import { FadeInUp, ZoomIn } from "react-native-reanimated";

import { Icon, type IconSource } from "@/components/icon/icon";
import { Clock01Icon, Fire02Icon, Leaf01Icon } from "@/components/icon/icons";
import { Button } from "@/components/ui/button";
import { Confetti } from "@/components/ui/confetti";
import { Motion } from "@/components/ui/motion";
import { Screen } from "@/components/ui/screen";
import { Txt } from "@/components/ui/txt";
import { BADGES } from "@/data/badges";
import { duration as minutesOf, plural } from "@/engine/format";
import { haptics } from "@/lib/haptics";
import { useLibraryStore } from "@/stores/library-store";
import { useMomentStore } from "@/stores/moment-store";
import { useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";
import { fadeScaleIn, staggerDelay } from "@/theme/motion";
import { useColors } from "@/theme/scheme";

function Tile({ icon, value, label, index }: { icon: IconSource; value: string; label: string; index: number }) {
    const colors = useColors();
    return (
        <Motion
            entering={FadeInUp.delay(300 + staggerDelay(index) * 2)}
            fill
            className="items-center gap-1 rounded-card bg-card px-2 py-5"
        >
            <Icon icon={icon} size={22} color={colors.accent} />
            <Txt className="font-black text-2xl">{value}</Txt>
            <Txt className="text-center text-xs text-mute">{label}</Txt>
        </Motion>
    );
}

/** What a reading session was worth. Ends with the easiest thing to say yes to: five more minutes. */
export default function SessionScreen() {
    const router = useRouter();
    const outcome = useMomentStore((state) => state.outcome);
    const book = useLibraryStore((state) => (outcome ? state.books[outcome.bookId] : undefined));
    const goal = useSettingsStore((state) => state.dailyGoal);
    const today = useReadingStore((state) => state.today);
    const see = useReadingStore((state) => state.see);

    useEffect(() => {
        if (!outcome) return;
        haptics.success();
        see(outcome.badges);
    }, [outcome, see]);

    if (!outcome) {
        return (
            <Screen scroll={false}>
                <View className="flex-1" />
                <Button label="Voltar" onPress={() => router.replace("/")} />
            </Screen>
        );
    }

    const party = outcome.goalReached || outcome.finishedBook || !!outcome.levelUp || outcome.badges.length > 0;
    const title = outcome.finishedBook
        ? "Livro acabado!"
        : outcome.goalReached
          ? "Meta cumprida!"
          : outcome.seconds >= 600
            ? "Que bela leitura"
            : "Cada página conta";
    const sub = outcome.finishedBook
        ? `${book?.title ?? "Mais um"} fica na tua estante dos lidos.`
        : outcome.goalReached
          ? outcome.streak > 1
              ? `${outcome.streak} dias seguidos. Não pares agora.`
              : "O primeiro dia de muitos."
          : outcome.goalDone
            ? "A meta de hoje já estava feita. Isto é extra."
            : `Faltam ${Math.max(1, goal - Math.floor(today.seconds / 60))} min para a meta de hoje.`;
    const emoji = outcome.finishedBook ? "🏁" : outcome.goalReached ? "🔥" : "📖";
    const badges = BADGES.filter((badge) => outcome.badges.includes(badge.id));

    return (
        <Screen>
            <View className="items-center pt-8">
                <Motion entering={fadeScaleIn({ from: 0.4, ms: 600 })} className="items-center">
                    <View className="h-32 w-32 items-center justify-center rounded-full bg-accent-soft">
                        <Txt className="text-6xl">{emoji}</Txt>
                    </View>
                </Motion>
                <Txt accessibilityRole="header" className="mt-5 text-center font-black text-3xl">
                    {title}
                </Txt>
                <Txt className="mt-1 text-center text-mute">{sub}</Txt>
            </View>

            <View className="mt-8 flex-row gap-3">
                <Tile
                    index={0}
                    icon={Clock01Icon}
                    value={minutesOf(outcome.seconds)}
                    label={outcome.pages ? plural(outcome.pages, "página", "páginas") : "a ler"}
                />
                <Tile index={1} icon={Leaf01Icon} value={`+${outcome.leaves}`} label="folhas" />
                <Tile
                    index={2}
                    icon={Fire02Icon}
                    value={String(outcome.streak)}
                    label={outcome.streak === 1 ? "dia seguido" : "dias seguidos"}
                />
            </View>

            {outcome.levelUp ? (
                <Motion
                    entering={ZoomIn.delay(600)}
                    className="mt-4 flex-row items-center gap-3 rounded-card bg-ink p-5"
                >
                    <Txt className="text-3xl">⬆️</Txt>
                    <View className="flex-1">
                        <Txt className="font-medium text-sm text-on-ink opacity-70">Subiste de nível</Txt>
                        <Txt className="font-bold text-lg text-on-ink">{outcome.levelUp}</Txt>
                    </View>
                </Motion>
            ) : null}

            {badges.map((badge, i) => (
                <Motion
                    key={badge.id}
                    entering={ZoomIn.delay(750 + i * 150)}
                    className="mt-3 flex-row items-center gap-4 rounded-card bg-accent-soft p-4"
                >
                    <View className="h-14 w-14 items-center justify-center rounded-full bg-raised">
                        <Txt className="text-3xl">{badge.emoji}</Txt>
                    </View>
                    <View className="flex-1">
                        <Txt className="font-medium text-sm text-accent-text">Medalha nova</Txt>
                        <Txt className="font-bold text-lg">{badge.title}</Txt>
                        <Txt className="text-sm text-sub">{badge.how}</Txt>
                    </View>
                </Motion>
            ))}

            <View className="mt-8 gap-3">
                {book && !outcome.finishedBook ? (
                    <Button
                        label="Só mais 5 minutos"
                        kind="accent"
                        onPress={() => {
                            useMomentStore.getState().setOpening(null);
                            router.replace({ pathname: "/ler/[id]", params: { id: book.id } });
                        }}
                    />
                ) : null}
                <Button
                    label="Continuar"
                    kind={book && !outcome.finishedBook ? "soft" : "ink"}
                    onPress={() => router.replace("/")}
                />
            </View>
            {party ? <Confetti /> : null}
        </Screen>
    );
}
