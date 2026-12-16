import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Txt } from "@/components/ui/txt";

export default function NotFoundScreen() {
    const router = useRouter();
    return (
        <Screen scroll={false}>
            <View className="flex-1 items-center justify-center gap-2">
                <Txt className="text-5xl">📭</Txt>
                <Txt className="font-bold text-2xl">Esta página não existe</Txt>
                <Txt className="text-mute">Talvez tenha sido arrancada do livro.</Txt>
            </View>
            <Button label="Voltar ao início" onPress={() => router.replace("/")} />
        </Screen>
    );
}
