import { useRouter } from "expo-router";
import React, { useRef } from "react";
import { ScrollView, View } from "react-native";
import { FadeInDown } from "react-native-reanimated";

import { BookTile } from "@/components/book/book-tile";
import { Cover } from "@/components/book/cover";
import { Icon } from "@/components/icon/icon";
import {
    Calendar03Icon,
    Fire02Icon,
    Leaf01Icon,
    Notification03Icon,
    Target02Icon,
    Tick02Icon,
} from "@/components/icon/icons";
import { WeekBars } from "@/components/stats/week-bars";
import { Button } from "@/components/ui/button";
import { Bar, Card, Chip, Row } from "@/components/ui/card";
import { Motion } from "@/components/ui/motion";
import { Ring } from "@/components/ui/ring";
import { Screen } from "@/components/ui/screen";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { nudge } from "@/data/nudges";
import { levelFor } from "@/engine/levels";
import { missionsOf } from "@/engine/missions";
import { LEAVES } from "@/engine/rewards";
import { yearOf } from "@/engine/stats";
import { liveCount } from "@/engine/streak";
import { percent, plural } from "@/engine/format";
import { useImport } from "@/hooks/use-import";
import { haptics } from "@/lib/haptics";
import { useOpenBook, type ViewRef } from "@/hooks/use-open-book";
import { useToday } from "@/hooks/use-today";
import { ImportSheet } from "@/components/book/import-sheet";
import { reading as readingNow, useLibraryStore } from "@/stores/library-store";
import { todayOf, useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";
import { staggerDelay } from "@/theme/motion";
import { useColors } from "@/theme/scheme";

export default function HomeScreen() {
    const router = useRouter();
    const colors = useColors();
    const day = useToday();
    const open = useOpenBook();
    const importer = useImport();
    const heroCover = useRef<ViewRef>(null);
    const { dailyGoal, yearGoal, reminder } = useSettingsStore();
    const progress = useReadingStore();
    const books = useLibraryStore((state) => state.books);

    const today = todayOf(progress.today, day);
    const streak = liveCount(progress.streak, day);
    const minutes = Math.floor(today.seconds / 60);
    const left = Math.max(1, dailyGoal - minutes);
    const level = levelFor(progress.leaves);
    const shelf = readingNow(books);
    const current = shelf[0] ?? Object.values(books).sort((a, b) => b.addedAt - a.addedAt)[0];
    const yearBooks = progress.finished.filter((item) => yearOf(item.day) === yearOf(day)).length;
    const missions = missionsOf(day);
    const says = nudge({
        hour: new Date().getHours(),
        streak,
        readToday: today.seconds > 0,
        goalDone: today.goalMet,
        left,
        hasBooks: !!current,
    });

    return (
        <Screen tabs>
            <View className="flex-row items-center justify-between">
                <Tap
                    accessibilityLabel={`${streak} dias seguidos`}
                    onPress={() => router.navigate("/eu")}
                    className="h-12 flex-row items-center gap-2 rounded-full bg-card py-1.5 pl-1.5 pr-4"
                >
                    <View
                        className={`h-9 w-9 items-center justify-center rounded-full ${today.goalMet ? "bg-accent" : "bg-raised"}`}
                    >
                        <Icon icon={Fire02Icon} size={18} color={today.goalMet ? colors.onInk : colors.ink} />
                    </View>
                    <Txt className="font-semibold">{streak === 1 ? "1 dia" : `${streak} dias`}</Txt>
                </Tap>
                <Tap
                    accessibilityLabel={`${progress.leaves - progress.spent} folhas. Abrir conquistas`}
                    onPress={() => router.navigate("/conquistas")}
                    className="h-12 flex-row items-center gap-2 rounded-full bg-card py-1.5 pl-4 pr-1.5"
                >
                    <Txt className="font-semibold">{progress.leaves - progress.spent}</Txt>
                    <View className="h-9 w-9 items-center justify-center rounded-full bg-raised">
                        <Icon icon={Leaf01Icon} size={18} />
                    </View>
                </Tap>
            </View>

            <Tap accessibilityLabel="Mudar a meta" onPress={() => router.push("/metas")} className="mt-6 items-center">
                <Txt className="mb-3 max-w-[300px] text-center font-medium text-sub">{says}</Txt>
                <Ring value={today.seconds / (dailyGoal * 60)}>
                    <View className="items-center">
                        <Txt className="font-medium text-sm text-mute">Hoje</Txt>
                        <Txt className="font-black text-5xl">{minutes}</Txt>
                        <Txt className="font-semibold text-mute">de {dailyGoal} min</Txt>
                    </View>
                </Ring>
                <Txt className="-mt-3 mb-3 text-mute">
                    {level.emoji} Nível {level.number} · {level.name}
                </Txt>
                <Chip
                    icon={today.goalMet ? Tick02Icon : Target02Icon}
                    tone={today.goalMet ? "ok" : "soft"}
                    label={today.goalMet ? "Meta cumprida" : `Faltam ${left} min · +${LEAVES.goal} 🍃`}
                />
            </Tap>

            {current ? (
                <Motion entering={FadeInDown.duration(340)} className="mt-7">
                    <Tap
                        accessibilityLabel={`Continuar ${current.title}`}
                        onPress={() => open(current.id, heroCover)}
                        className="flex-row items-center gap-4 rounded-card bg-card p-4"
                    >
                        <View ref={heroCover} collapsable={false}>
                            <Cover book={current} width={72} />
                        </View>
                        <View className="flex-1 gap-1">
                            <Txt className="font-medium text-sm text-mute">
                                {current.openedAt ? "A ler agora" : "Por começar"}
                            </Txt>
                            <Txt numberOfLines={2} className="font-bold text-lg">
                                {current.title}
                            </Txt>
                            {current.author ? (
                                <Txt numberOfLines={1} className="text-sm text-mute">
                                    {current.author}
                                </Txt>
                            ) : null}
                            <View className="mt-1 flex-row items-center gap-2">
                                <Bar value={current.progress} className="flex-1" />
                                <Txt className="font-semibold text-xs">{percent(current.progress)}</Txt>
                            </View>
                        </View>
                    </Tap>
                    <View className="mt-3">
                        <Button
                            label={current.openedAt ? "Continuar a ler" : "Começar a ler"}
                            onPress={() => open(current.id, heroCover)}
                        />
                    </View>
                </Motion>
            ) : (
                <View className="mt-7">
                    <Button label="Juntar o primeiro livro" onPress={() => void importer.pick()} />
                    <Txt className="mt-2.5 text-center text-sm text-mute">PDF ou EPUB, do telefone ou da nuvem</Txt>
                </View>
            )}

            {shelf.length > 1 ? (
                <View className="mt-8">
                    <View className="mb-3 flex-row items-center justify-between">
                        <Txt className="font-bold text-xl">Também a ler</Txt>
                        <Tap onPress={() => router.navigate("/biblioteca")} hitSlop={12}>
                            <Txt className="font-medium text-sm text-mute">Ver tudo</Txt>
                        </Tap>
                    </View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ gap: 14, paddingRight: 20 }}
                        className="-mx-5 px-5"
                    >
                        {shelf.slice(1, 10).map((book, i) => (
                            <Motion key={book.id} entering={FadeInDown.delay(staggerDelay(i)).duration(340)}>
                                <BookTile book={book} width={104} />
                            </Motion>
                        ))}
                    </ScrollView>
                </View>
            ) : null}

            <Card icon={Target02Icon} title="Missões de hoje" className="mt-8">
                <View className="gap-5">
                    {missions.map((mission) => {
                        const value = Math.min(mission.target, mission.value(today));
                        const claimed = today.claimed.includes(mission.id);
                        const ready = value >= mission.target && !claimed;
                        return (
                            <Row
                                key={mission.id}
                                emoji={mission.emoji}
                                title={mission.title}
                                value={claimed ? "Feita" : `${value}/${mission.target}`}
                                progress={value / mission.target}
                                onPress={
                                    claimed
                                        ? undefined
                                        : ready
                                          ? () => {
                                                haptics.success();
                                                progress.claim(mission.id);
                                            }
                                          : current
                                            ? () => open(current.id)
                                            : undefined
                                }
                                right={
                                    ready ? (
                                        <View className="rounded-full bg-accent px-3.5 py-2">
                                            <Txt className="font-bold text-sm text-on-ink">+{LEAVES.mission} 🍃</Txt>
                                        </View>
                                    ) : claimed ? (
                                        <Icon icon={Tick02Icon} size={20} color={colors.ok} />
                                    ) : undefined
                                }
                            />
                        );
                    })}
                </View>
            </Card>

            {reminder.on ? null : (
                <Card className="mt-4">
                    <Row
                        icon={Notification03Icon}
                        accent
                        title="Liga o lembrete diário"
                        sub="Um toque por dia para não perderes a sequência"
                        onPress={() => router.push("/ajustes")}
                    />
                </Card>
            )}

            <Card icon={Fire02Icon} title="A semana" className="mt-4">
                <WeekBars days={progress.days} met={progress.met} day={day} goal={dailyGoal} />
                <Txt className="mt-4 text-sm text-mute">
                    🔖 {progress.streak.marks}{" "}
                    {progress.streak.marks === 1 ? "marcador guardado" : "marcadores guardados"}. Se falhares um dia, um
                    marcador segura a sequência. Ganhas outro a cada 5 dias.
                </Txt>
            </Card>

            <Card
                icon={Calendar03Icon}
                title={`Desafio de ${yearOf(day)}`}
                action="Mudar"
                onAction={() => router.push("/metas")}
                className="mt-4"
            >
                <View className="flex-row items-end gap-1">
                    <Txt className="font-black text-4xl">{yearBooks}</Txt>
                    <Txt className="mb-1.5 font-bold text-xl text-mute">/ {yearGoal} livros</Txt>
                </View>
                <Bar value={yearBooks / yearGoal} className="mt-3 h-[8px]" />
                <Txt className="mt-3 text-sm text-mute">{yearPace(day, yearBooks, yearGoal)}</Txt>
            </Card>
            <ImportSheet state={importer} onClose={importer.clear} />
        </Screen>
    );
}

/** How the year's challenge is going, in words. */
function yearPace(day: string, done: number, goal: number) {
    if (done >= goal) return "Desafio cumprido! O que vem a seguir é só prazer.";
    const date = new Date(`${day}T12:00:00`);
    const daysLeft = Math.round((new Date(date.getFullYear(), 11, 31, 12).getTime() - date.getTime()) / 86_400_000) + 1;
    const left = goal - done;
    const every = Math.floor(daysLeft / left);
    if (every >= 2) return `Ao teu passo, um livro a cada ${every} dias chega.`;
    return `${plural(left, "livro", "livros")} em ${plural(daysLeft, "dia", "dias")}. Livros curtos também contam!`;
}
