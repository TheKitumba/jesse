import React from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RoundButton } from "@/components/ui/button";
import { Txt } from "@/components/ui/txt";
import { ArrowLeft01Icon } from "@/components/icon/icons";
import { useBack } from "@/hooks/use-back";
import { useScreenTop } from "@/hooks/use-screen-top";

/** Widest a phone layout gets on a tablet or on the web. */
export const COLUMN = "w-full max-w-[560px] self-center";

type ScreenProps = {
    children: React.ReactNode;
    scroll?: boolean;
    /** Room for the floating tab bar. */
    tabs?: boolean;
    className?: string;
};

export function Screen({ children, scroll = true, tabs, className = "" }: ScreenProps) {
    const top = useScreenTop();
    const { bottom } = useSafeAreaInsets();
    const paddingBottom = bottom + (tabs ? 120 : 24);
    if (!scroll) {
        return (
            <View className="flex-1 bg-page" style={{ paddingTop: top, paddingBottom: bottom + 12 }}>
                <View className={`flex-1 px-5 ${COLUMN} ${className}`}>{children}</View>
            </View>
        );
    }
    return (
        <ScrollView
            className="flex-1 bg-page"
            contentContainerStyle={{ paddingTop: top, paddingBottom }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
        >
            <View className={`px-5 ${COLUMN} ${className}`}>{children}</View>
        </ScrollView>
    );
}

/** Back button, title and what sits on the right. */
export function Header({ title, right }: { title?: string; right?: React.ReactNode }) {
    const back = useBack();
    return (
        <View className="mb-5 flex-row items-center gap-3">
            <RoundButton icon={ArrowLeft01Icon} label="Voltar" onPress={back} size={44} />
            <Txt accessibilityRole="header" className="flex-1 font-bold text-xl" numberOfLines={1}>
                {title}
            </Txt>
            {right}
        </View>
    );
}
