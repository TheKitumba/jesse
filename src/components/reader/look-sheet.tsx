import { useRouter } from "expo-router";
import React from "react";
import { Platform, ScrollView, Text, View } from "react-native";

import { Icon } from "@/components/icon/icon";
import { MinusSignIcon, PlusSignIcon, SquareLock02Icon } from "@/components/icon/icons";
import { Pill } from "@/components/ui/card";
import { Sheet } from "@/components/ui/sheet";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";
import { FONT_SIZES, LINE_HEIGHTS, MARGINS, PAGE_FONTS, PAGE_THEMES } from "@/theme/reader";
import { useColors } from "@/theme/scheme";

const SERIF = Platform.select({ ios: "Georgia", default: "serif" });

/** Text size, page colour, font and spacing, all applied while the page stays open. */
export function LookSheet({ open, kind, onClose }: { open: boolean; kind: "pdf" | "epub"; onClose: () => void }) {
    const router = useRouter();
    const colors = useColors();
    const { look, setLook, pdfPaged, update } = useSettingsStore();
    const owned = useReadingStore((state) => state.themes);
    const size = FONT_SIZES.indexOf(look.size) >= 0 ? FONT_SIZES.indexOf(look.size) : 3;

    return (
        <Sheet open={open} title="Aspeto" onClose={onClose} dim={false}>
            <View className="gap-5">
                {kind === "epub" ? (
                    <View className="flex-row items-center gap-3">
                        <Tap
                            outer="flex-1"
                            accessibilityLabel="Letra mais pequena"
                            disabled={size === 0}
                            onPress={() => setLook({ size: FONT_SIZES[Math.max(0, size - 1)] })}
                            className={`h-14 flex-row items-center justify-center gap-2 rounded-full bg-card ${size === 0 ? "opacity-40" : ""}`}
                        >
                            <Text style={{ fontFamily: SERIF, fontSize: 16, color: colors.ink }}>A</Text>
                            <Icon icon={MinusSignIcon} size={16} />
                        </Tap>
                        <Txt className="w-14 text-center font-bold text-lg">{look.size}</Txt>
                        <Tap
                            outer="flex-1"
                            accessibilityLabel="Letra maior"
                            disabled={size === FONT_SIZES.length - 1}
                            onPress={() => setLook({ size: FONT_SIZES[Math.min(FONT_SIZES.length - 1, size + 1)] })}
                            className={`h-14 flex-row items-center justify-center gap-2 rounded-full bg-card ${size === FONT_SIZES.length - 1 ? "opacity-40" : ""}`}
                        >
                            <Text style={{ fontFamily: SERIF, fontSize: 26, color: colors.ink }}>A</Text>
                            <Icon icon={PlusSignIcon} size={16} />
                        </Tap>
                    </View>
                ) : (
                    <View>
                        <Txt className="mb-3 font-medium text-sub">Páginas</Txt>
                        <View className="flex-row gap-2">
                            <Pill label="Lado a lado" active={pdfPaged} onPress={() => update({ pdfPaged: true })} />
                            <Pill label="Em rolo" active={!pdfPaged} onPress={() => update({ pdfPaged: false })} />
                        </View>
                        <Txt className="mt-3 text-sm text-mute">
                            Num PDF a letra cresce com dois dedos: afasta-os para aproximar.
                        </Txt>
                    </View>
                )}

                <View>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        className="-mx-5"
                        contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}
                    >
                        {PAGE_THEMES.map((theme) => {
                            const have = owned.includes(theme.id);
                            const active = look.theme === theme.id;
                            return (
                                <Tap
                                    key={theme.id}
                                    accessibilityLabel={have ? theme.name : `${theme.name}, por abrir`}
                                    accessibilityState={{ selected: active }}
                                    onPress={() => {
                                        if (have) return setLook({ theme: theme.id });
                                        onClose();
                                        router.push("/conquistas");
                                    }}
                                    className="items-center gap-1.5"
                                >
                                    <View
                                        className="h-[54px] w-[54px] items-center justify-center rounded-full"
                                        style={{
                                            backgroundColor: theme.bg,
                                            borderWidth: active ? 3 : 1,
                                            borderColor: active ? colors.accent : colors.line,
                                        }}
                                    >
                                        {have ? (
                                            <Text style={{ fontFamily: SERIF, fontSize: 20, color: theme.ink }}>
                                                Aa
                                            </Text>
                                        ) : (
                                            <Icon icon={SquareLock02Icon} size={18} color={theme.sub} />
                                        )}
                                    </View>
                                    <Txt className={`text-xs ${active ? "font-bold" : "text-mute"}`}>{theme.name}</Txt>
                                </Tap>
                            );
                        })}
                    </ScrollView>
                </View>

                {kind === "epub" ? (
                    <>
                        <View>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                className="-mx-5"
                                contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
                            >
                                {PAGE_FONTS.map((font) => (
                                    <Pill
                                        key={font.id}
                                        label={font.name}
                                        active={look.font === font.id}
                                        onPress={() => setLook({ font: font.id })}
                                    />
                                ))}
                            </ScrollView>
                        </View>
                        <View>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                className="-mx-5"
                                contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
                            >
                                {LINE_HEIGHTS.map((item) => (
                                    <Pill
                                        key={item.value}
                                        label={item.name}
                                        active={look.lineHeight === item.value}
                                        onPress={() => setLook({ lineHeight: item.value })}
                                    />
                                ))}
                            </ScrollView>
                        </View>
                        <View>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                className="-mx-5"
                                contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
                            >
                                {MARGINS.map((item) => (
                                    <Pill
                                        key={item.value}
                                        label={item.name}
                                        active={look.margin === item.value}
                                        onPress={() => setLook({ margin: item.value })}
                                    />
                                ))}
                                <Pill
                                    label={look.justify ? "Justificado" : "À esquerda"}
                                    active={look.justify}
                                    onPress={() => setLook({ justify: !look.justify })}
                                />
                            </ScrollView>
                        </View>
                    </>
                ) : null}
            </View>
        </Sheet>
    );
}
