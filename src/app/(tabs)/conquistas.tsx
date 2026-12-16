import React, { useState } from "react";
import { Platform, Text, View } from "react-native";

import { Icon } from "@/components/icon/icon";
import { Leaf01Icon, Medal01Icon, PaintBoardIcon, SquareLock02Icon, Tick02Icon } from "@/components/icon/icons";
import { Button } from "@/components/ui/button";
import { Bar, Card } from "@/components/ui/card";
import { Confetti } from "@/components/ui/confetti";
import { Screen } from "@/components/ui/screen";
import { Sheet } from "@/components/ui/sheet";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { BADGES } from "@/data/badges";
import { LEVELS, levelFor } from "@/engine/levels";
import { LEAVES } from "@/engine/rewards";
import { useFacts } from "@/hooks/use-facts";
import { haptics } from "@/lib/haptics";
import { useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";
import { PAGE_THEMES, type PageTheme } from "@/theme/reader";
import { useColors } from "@/theme/scheme";

const SERIF = Platform.select({ ios: "Georgia", default: "serif" });

export default function AchievementsScreen() {
    const colors = useColors();
    const facts = useFacts();
    const { leaves, spent, themes, buy } = useReadingStore();
    const { look, setLook } = useSettingsStore();
    const level = levelFor(leaves);
    const won = BADGES.filter((badge) => badge.value(facts) >= badge.target).length;
    const [buying, setBuying] = useState<PageTheme | null>(null);
    const [party, setParty] = useState(0);
    const wallet = leaves - spent;

    return (
        <Screen tabs>
            <Txt accessibilityRole="header" className="font-black text-3xl">
                Conquistas
            </Txt>

            <View className="mt-5 items-center rounded-card bg-card p-6">
                <View className="h-24 w-24 items-center justify-center rounded-full bg-raised">
                    <Txt className="text-5xl">{level.emoji}</Txt>
                </View>
                <Txt className="mt-3 font-medium text-mute">
                    Nível {level.number} de {LEVELS.length}
                </Txt>
                <Txt className="font-black text-2xl">{level.name}</Txt>
                <Bar value={level.progress} className="mt-4 h-[10px] w-full" />
                <Txt className="mt-2 text-sm text-mute">
                    {level.next
                        ? `Faltam ${level.next.xp - leaves} 🍃 para ${level.next.emoji} ${level.next.name}`
                        : "Chegaste ao topo das estantes."}
                </Txt>
            </View>

            <Card icon={Leaf01Icon} title="Como se ganham folhas" className="mt-4">
                <View className="gap-2">
                    {[
                        [`+${LEAVES.perMinute}`, "por cada minuto a ler"],
                        [`+${LEAVES.perPage}`, "por cada página lida"],
                        [`+${LEAVES.goal}`, "quando cumpres a meta do dia"],
                        [`+${LEAVES.mission}`, "por cada missão"],
                        [`+${LEAVES.book}`, "por cada livro que acabas"],
                    ].map(([value, how]) => (
                        <View key={how} className="flex-row items-center gap-3">
                            <View className="w-14 items-center rounded-full bg-raised py-1">
                                <Txt className="font-bold text-sm">{value}</Txt>
                            </View>
                            <Txt className="flex-1 text-sub">{how}</Txt>
                        </View>
                    ))}
                </View>
            </Card>

            <Card icon={PaintBoardIcon} title={`Temas para ler · ${wallet} 🍃`} className="mt-4">
                <View className="flex-row flex-wrap justify-between gap-y-4">
                    {PAGE_THEMES.map((theme) => {
                        const have = themes.includes(theme.id);
                        const active = look.theme === theme.id;
                        return (
                            <Tap
                                key={theme.id}
                                outer="w-[48%]"
                                accessibilityLabel={
                                    have ? `Tema ${theme.name}` : `Abrir o tema ${theme.name} por ${theme.cost} folhas`
                                }
                                onPress={() => (have ? setLook({ theme: theme.id }) : setBuying(theme))}
                                className="overflow-hidden rounded-[20px]"
                                style={{
                                    borderWidth: active ? 3 : 1,
                                    borderColor: active ? colors.accent : colors.line,
                                }}
                            >
                                <View style={{ backgroundColor: theme.bg }} className="h-24 justify-center px-4">
                                    <Text style={{ fontFamily: SERIF, fontSize: 22, color: theme.ink }}>Aa</Text>
                                    <Text
                                        numberOfLines={2}
                                        style={{ fontFamily: SERIF, fontSize: 11, color: theme.sub, marginTop: 4 }}
                                    >
                                        Era uma vez uma página que ninguém queria largar…
                                    </Text>
                                </View>
                                <View className="flex-row items-center justify-between bg-raised px-3 py-2.5">
                                    <Txt className="font-semibold text-sm">{theme.name}</Txt>
                                    {active ? (
                                        <Icon icon={Tick02Icon} size={16} color={colors.ok} />
                                    ) : have ? null : (
                                        <View className="flex-row items-center gap-1">
                                            <Icon icon={SquareLock02Icon} size={14} color={colors.mute} />
                                            <Txt className="font-semibold text-xs text-mute">{theme.cost}</Txt>
                                        </View>
                                    )}
                                </View>
                            </Tap>
                        );
                    })}
                </View>
            </Card>

            <Card icon={Medal01Icon} title={`Medalhas · ${won} de ${BADGES.length}`} className="mt-4">
                <View className="flex-row flex-wrap">
                    {BADGES.map((badge) => {
                        const value = Math.min(badge.target, badge.value(facts));
                        const got = value >= badge.target;
                        return (
                            <View
                                key={badge.id}
                                accessible
                                accessibilityLabel={`${badge.title}: ${badge.how}. ${got ? "Ganha" : `${value} de ${badge.target}`}`}
                                className="w-1/3 items-center px-1 py-3"
                            >
                                <View
                                    className={`h-[70px] w-[70px] items-center justify-center rounded-full ${got ? "bg-accent-soft" : "bg-raised"}`}
                                >
                                    <Txt className={`text-3xl ${got ? "" : "opacity-25"}`}>{badge.emoji}</Txt>
                                </View>
                                <Txt className="mt-2 text-center font-semibold text-xs">{badge.title}</Txt>
                                <Txt className="text-center text-xs text-mute">
                                    {got ? badge.how : `${value}/${badge.target}`}
                                </Txt>
                            </View>
                        );
                    })}
                </View>
            </Card>

            <Sheet open={!!buying} title={buying ? `Tema ${buying.name}` : ""} onClose={() => setBuying(null)}>
                {buying ? (
                    <View className="gap-4">
                        <View style={{ backgroundColor: buying.bg }} className="rounded-[22px] p-6">
                            <Text style={{ fontFamily: SERIF, fontSize: 19, lineHeight: 29, color: buying.ink }}>
                                Há livros que se leem e livros que nos leem a nós. Este tema é para os segundos.
                            </Text>
                        </View>
                        <Txt className="text-center text-mute">
                            {wallet >= buying.cost
                                ? `Custa ${buying.cost} 🍃. Tens ${wallet}.`
                                : `Custa ${buying.cost} 🍃. Faltam-te ${buying.cost - wallet}: uns ${Math.ceil((buying.cost - wallet) / LEAVES.perMinute)} minutos a ler.`}
                        </Txt>
                        <Button
                            label={wallet >= buying.cost ? "Abrir o tema" : "Ainda não chega"}
                            disabled={wallet < buying.cost}
                            onPress={() => {
                                if (!buy(buying.id)) return haptics.warning();
                                haptics.success();
                                setLook({ theme: buying.id });
                                setBuying(null);
                                setParty((n) => n + 1);
                            }}
                        />
                    </View>
                ) : null}
            </Sheet>
            {party ? <Confetti key={party} /> : null}
        </Screen>
    );
}
