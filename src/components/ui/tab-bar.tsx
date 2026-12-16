import { usePathname, useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ImportSheet } from "@/components/book/import-sheet";
import { Icon } from "@/components/icon/icon";
import { Bookshelf01Icon, Home07Icon, Medal01Icon, PlusSignIcon, UserIcon } from "@/components/icon/icons";
import { Tap } from "@/components/ui/tap";
import { useImport } from "@/hooks/use-import";
import { SHADOW_FLOAT, useColors } from "@/theme/scheme";

const LEFT = [
    { href: "/", label: "Início", icon: Home07Icon },
    { href: "/biblioteca", label: "Biblioteca", icon: Bookshelf01Icon },
] as const;
const RIGHT = [
    { href: "/conquistas", label: "Conquistas", icon: Medal01Icon },
    { href: "/eu", label: "Eu", icon: UserIcon },
] as const;

/** Floating pill; the black button brings in PDFs and EPUBs. */
export function TabBar() {
    const path = usePathname();
    const router = useRouter();
    const colors = useColors();
    const { bottom } = useSafeAreaInsets();
    const importer = useImport();

    const tab = ({ href, label, icon }: (typeof LEFT)[number] | (typeof RIGHT)[number]) => {
        const active = path === href;
        return (
            <Tap
                key={href}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{ selected: active }}
                onPress={() => router.navigate(href)}
                className={`h-[52px] w-[60px] items-center justify-center rounded-full ${active ? "bg-card" : ""}`}
            >
                <Icon icon={icon} size={24} color={active ? colors.ink : colors.mute} />
            </Tap>
        );
    };

    return (
        <View
            pointerEvents="box-none"
            className="absolute bottom-0 left-0 right-0 items-center"
            style={{ paddingBottom: Math.max(bottom, 14) }}
        >
            <View className="flex-row items-center gap-1 rounded-full bg-raised p-2" style={SHADOW_FLOAT}>
                {LEFT.map(tab)}
                <Tap
                    accessibilityLabel="Juntar livros"
                    onPress={() => void importer.pick()}
                    className="mx-1 h-[58px] w-[58px] items-center justify-center rounded-full bg-ink"
                >
                    <Icon icon={PlusSignIcon} size={26} color={colors.onInk} strokeWidth={2.4} />
                </Tap>
                {RIGHT.map(tab)}
            </View>
            <ImportSheet state={importer} onClose={importer.clear} />
        </View>
    );
}
