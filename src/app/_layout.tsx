import "../../global.css";

import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_700Bold } from "@expo-google-fonts/geist/700Bold";
import { Geist_800ExtraBold } from "@expo-google-fonts/geist/800ExtraBold";
import { useFonts } from "expo-font";
import * as NavigationBar from "expo-navigation-bar";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import React, { useEffect } from "react";
import { Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useReminders } from "@/hooks/use-reminders";
import { useAppearanceStore } from "@/stores/appearance-store";
import { useHydrated } from "@/stores/hydration";
import { useLibraryStore } from "@/stores/library-store";
import { useReadingStore } from "@/stores/reading-store";
import { useSettingsStore } from "@/stores/settings-store";
import { useColors, useIsDark } from "@/theme/scheme";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        Geist_400Regular,
        Geist_500Medium,
        Geist_600SemiBold,
        Geist_700Bold,
        Geist_800ExtraBold,
    });

    // Reading the store restores the saved light / dark choice (it applies itself once rehydrated).
    useAppearanceStore((state) => state.appearance);
    const settings = useHydrated(useSettingsStore);
    const reading = useHydrated(useReadingStore);
    const library = useHydrated(useLibraryStore);
    const onboarded = useSettingsStore((state) => state.onboarded);
    const isDark = useIsDark();
    const { page } = useColors();

    useEffect(() => {
        SystemUI.setBackgroundColorAsync(page).catch(() => undefined);
        if (Platform.OS === "android") NavigationBar.setStyle(isDark ? "light" : "dark");
    }, [page, isDark]);

    const isReady = (fontsLoaded || !!fontError) && settings && reading && library;

    useEffect(() => {
        if (isReady) SplashScreen.hideAsync();
    }, [isReady]);

    if (!isReady) return null;

    return <App page={page} isDark={isDark} onboarded={onboarded} />;
}

/** The app once everything is read back; reminders need the router, so they start here. */
function App({ page, isDark, onboarded }: { page: string; isDark: boolean; onboarded: boolean }) {
    return (
        <GestureHandlerRootView style={{ flex: 1, backgroundColor: page }}>
            <SafeAreaProvider>
                <StatusBar style={isDark ? "light" : "dark"} />
                <Reminders />
                <Stack
                    screenOptions={{
                        headerShown: false,
                        animation: "slide_from_right",
                        contentStyle: { backgroundColor: page },
                    }}
                >
                    <Stack.Protected guard={!onboarded}>
                        <Stack.Screen name="onboarding" options={{ animation: "fade" }} />
                    </Stack.Protected>
                    <Stack.Protected guard={onboarded}>
                        <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
                        {/* The reader draws its own opening: the cover grows from the shelf. */}
                        <Stack.Screen name="ler/[id]" options={{ animation: "none", gestureEnabled: false }} />
                        <Stack.Screen name="sessao" options={{ animation: "fade", gestureEnabled: false }} />
                        <Stack.Screen name="livro/[id]" />
                        <Stack.Screen name="metas" options={{ animation: "slide_from_bottom" }} />
                        <Stack.Screen name="ajustes" />
                    </Stack.Protected>
                </Stack>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}

function Reminders() {
    useReminders();
    return null;
}
