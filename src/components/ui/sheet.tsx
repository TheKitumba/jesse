import React from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Cancel01Icon } from "@/components/icon/icons";
import { RoundButton } from "@/components/ui/button";
import { COLUMN } from "@/components/ui/screen";
import { Motion } from "@/components/ui/motion";
import { Txt } from "@/components/ui/txt";
import { duration, easing } from "@/theme/motion";

type SheetProps = {
    open: boolean;
    title: string;
    onClose: () => void;
    children: React.ReactNode;
    /** Darken what's behind. Off when the change should be seen happening behind the sheet. */
    dim?: boolean;
};

/** Panel that comes up from the bottom. */
export function Sheet({ open, title, onClose, children, dim = true }: SheetProps) {
    const { height } = useWindowDimensions();
    const { bottom } = useSafeAreaInsets();
    return (
        <Modal visible={open} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                className="flex-1 justify-end"
            >
                <Motion cover entering={FadeIn.duration(200)} className="flex-1">
                    <Pressable
                        accessibilityLabel="Fechar"
                        onPress={onClose}
                        className="flex-1"
                        style={{ backgroundColor: dim ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.06)" }}
                    />
                </Motion>
                <Motion
                    entering={SlideInDown.duration(duration.enter).easing(easing.enter)}
                    className={`rounded-t-[32px] bg-page px-5 pt-3 ${COLUMN}`}
                    style={{ paddingBottom: bottom + 20, maxHeight: height * 0.88 }}
                >
                    <View className="mb-4 h-1.5 w-10 self-center rounded-full bg-line" />
                    <View className="mb-4 flex-row items-center">
                        <Txt accessibilityRole="header" className="flex-1 font-bold text-xl">
                            {title}
                        </Txt>
                        <RoundButton icon={Cancel01Icon} label="Fechar" onPress={onClose} size={42} />
                    </View>
                    <ScrollView
                        style={{ flexGrow: 0, flexShrink: 1 }}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {children}
                    </ScrollView>
                </Motion>
            </KeyboardAvoidingView>
        </Modal>
    );
}
